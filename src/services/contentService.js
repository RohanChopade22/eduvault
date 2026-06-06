import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where
} from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "../config/firebase.js";
import { toSlug } from "../utils/format.js";

const collections = {
  note: "notes",
  paper: "questionPapers"
};

export async function fetchContent({ type, filters = {}, canAccessPremium = false, take = 48 }) {
  const constraints = [];
  const collectionName = collections[type];

  if (!canAccessPremium) constraints.push(where("premiumOnly", "==", false));
  if (filters.branch) constraints.push(where("branch", "==", filters.branch));
  if (filters.semester) constraints.push(where("semester", "==", Number(filters.semester)));
  if (filters.subject) constraints.push(where("subject", "==", filters.subject));
  if (filters.university) constraints.push(where("university", "==", filters.university));
  if (type === "paper" && filters.examYear) constraints.push(where("examYear", "==", Number(filters.examYear)));

  constraints.push(orderBy(type === "paper" ? "examYear" : "uploadedDate", "desc"));
  constraints.push(limit(take));

  const snap = await getDocs(query(collection(db, collectionName), ...constraints));
  const text = (filters.search || "").trim().toLowerCase();
  const rows = snap.docs.map((item) => ({ id: item.id, ...item.data(), contentType: type }));

  if (!text) return rows;
  return rows.filter((item) =>
    [item.title, item.subject, item.branch, item.university, ...(item.tags || [])]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(text)
  );
}

export async function resolvePdfUrl(storagePath) {
  return getDownloadURL(ref(storage, storagePath));
}

export async function recordDownload({ userId, content, type }) {
  await addDoc(collection(db, "downloads"), {
    userId,
    contentId: content.id,
    contentType: type,
    title: content.title,
    downloadedAt: serverTimestamp()
  });
  try {
    await updateDoc(doc(db, collections[type], content.id), {
      downloads: increment(1)
    });
  } catch (error) {
    console.warn("Download counter update skipped.", error);
  }
}

export async function recordView({ content, type }) {
  try {
    await updateDoc(doc(db, collections[type], content.id), {
      views: increment(1)
    });
  } catch (error) {
    console.warn("View counter update skipped.", error);
  }
}

export async function saveNote({ userId, note }) {
  return addDoc(collection(db, "savedNotes"), {
    userId,
    noteId: note.id,
    title: note.title,
    subject: note.subject,
    savedAt: serverTimestamp()
  });
}

export async function fetchDashboard(userId) {
  const [downloadsSnap, savedSnap, paymentsSnap] = await Promise.all([
    getDocs(query(collection(db, "downloads"), where("userId", "==", userId), orderBy("downloadedAt", "desc"), limit(8))),
    getDocs(query(collection(db, "savedNotes"), where("userId", "==", userId), orderBy("savedAt", "desc"), limit(8))),
    getDocs(query(collection(db, "payments"), where("userId", "==", userId), orderBy("transactionDate", "desc"), limit(5)))
  ]);

  return {
    downloads: downloadsSnap.docs.map((item) => ({ id: item.id, ...item.data() })),
    saved: savedSnap.docs.map((item) => ({ id: item.id, ...item.data() })),
    payments: paymentsSnap.docs.map((item) => ({ id: item.id, ...item.data() }))
  };
}

export async function fetchAdminStats() {
  const [users, notes, papers, payments, downloads] = await Promise.all([
    getCountFromServer(collection(db, "users")),
    getCountFromServer(collection(db, "notes")),
    getCountFromServer(collection(db, "questionPapers")),
    getCountFromServer(collection(db, "payments")),
    getCountFromServer(collection(db, "downloads"))
  ]);

  return {
    users: users.data().count,
    notes: notes.data().count,
    papers: papers.data().count,
    payments: payments.data().count,
    downloads: downloads.data().count
  };
}

export async function fetchAdminRows(collectionName, sortField = "uploadedDate", take = 50) {
  const snap = await getDocs(query(collection(db, collectionName), orderBy(sortField, "desc"), limit(take)));
  return snap.docs.map((item) => ({ id: item.id, ...item.data() }));
}

export async function uploadContent({ file, contentType, metadata, adminUserId }) {
  const type = contentType === "paper" ? "paper" : "note";
  const collectionName = collections[type];
  const slug = toSlug(`${metadata.title}-${metadata.subject}-${Date.now()}`);
  const storagePath = `${type === "paper" ? "papers" : "notes"}/${metadata.branch}/${metadata.semester}/${slug}.pdf`;
  const storageRef = ref(storage, storagePath);

  await uploadBytes(storageRef, file, {
    contentType: "application/pdf",
    customMetadata: {
      premiumOnly: String(Boolean(metadata.premiumOnly))
    }
  });

  const pdfUrl = await getDownloadURL(storageRef);
  const payload = {
    ...metadata,
    semester: Number(metadata.semester),
    premiumOnly: Boolean(metadata.premiumOnly),
    tags: metadata.tags,
    slug,
    pdfUrl,
    storagePath,
    downloads: 0,
    views: 0,
    createdBy: adminUserId,
    uploadedDate: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  if (type === "paper") {
    payload.examYear = Number(metadata.examYear);
  }

  return addDoc(collection(db, collectionName), payload);
}

export async function deleteContent({ type, id, storagePath }) {
  await deleteDoc(doc(db, collections[type], id));
  if (storagePath) {
    await deleteObject(ref(storage, storagePath));
  }
}

export async function updateContent({ type, id, metadata }) {
  const payload = {
    ...metadata,
    semester: Number(metadata.semester),
    premiumOnly: Boolean(metadata.premiumOnly),
    tags: Array.isArray(metadata.tags) ? metadata.tags : String(metadata.tags || "").split(",").map((tag) => tag.trim()).filter(Boolean),
    updatedAt: serverTimestamp()
  };

  if (type === "paper") payload.examYear = Number(metadata.examYear);
  return updateDoc(doc(db, collections[type], id), payload);
}
