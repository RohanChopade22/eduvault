const crypto = require("node:crypto");
const admin = require("firebase-admin");
const Razorpay = require("razorpay");
const { HttpsError, onCall, onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { onSchedule } = require("firebase-functions/v2/scheduler");

admin.initializeApp();

const RAZORPAY_KEY_ID = defineSecret("RAZORPAY_KEY_ID");
const RAZORPAY_KEY_SECRET = defineSecret("RAZORPAY_KEY_SECRET");
const RAZORPAY_WEBHOOK_SECRET = defineSecret("RAZORPAY_WEBHOOK_SECRET");

const db = admin.firestore();

const plans = {
  semester: {
    id: "semester",
    name: "Semester Premium",
    amount: 29900,
    days: 180
  },
  annual: {
    id: "annual",
    name: "Annual Premium",
    amount: 49900,
    days: 365
  }
};

function requireAuth(request) {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Sign in to continue.");
  }
  return request.auth.uid;
}

function razorpayClient() {
  return new Razorpay({
    key_id: RAZORPAY_KEY_ID.value(),
    key_secret: RAZORPAY_KEY_SECRET.value()
  });
}

function verifySignature(orderId, paymentId, signature) {
  const expected = crypto
    .createHmac("sha256", RAZORPAY_KEY_SECRET.value())
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  if (expected.length !== signature.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

async function grantPremium(userId, plan) {
  const expiresAt = admin.firestore.Timestamp.fromDate(
    new Date(Date.now() + plan.days * 24 * 60 * 60 * 1000)
  );
  const userRef = db.collection("users").doc(userId);
  const user = await admin.auth().getUser(userId);
  await userRef.set(
    {
      userId,
      premiumStatus: "active",
      premiumPlan: plan.id,
      premiumExpiresAt: expiresAt,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    },
    { merge: true }
  );
  await admin.auth().setCustomUserClaims(userId, {
    ...(user.customClaims || {}),
    premium: true
  });
}

exports.createRazorpayOrder = onCall(
  { region: "asia-south1", secrets: [RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET] },
  async (request) => {
    const userId = requireAuth(request);
    const plan = plans[request.data?.planId];
    if (!plan) {
      throw new HttpsError("invalid-argument", "Invalid premium plan.");
    }

    const order = await razorpayClient().orders.create({
      amount: plan.amount,
      currency: "INR",
      receipt: `eduvault_${userId}_${Date.now()}`,
      notes: {
        userId,
        planId: plan.id,
        product: "EduVault Premium"
      }
    });

    await db.collection("payments").doc(order.id).set({
      orderId: order.id,
      userId,
      planId: plan.id,
      amount: plan.amount,
      currency: "INR",
      status: "created",
      transactionDate: admin.firestore.FieldValue.serverTimestamp()
    });

    return {
      orderId: order.id,
      amount: plan.amount,
      currency: "INR",
      planName: plan.name
    };
  }
);

exports.verifyRazorpayPayment = onCall(
  { region: "asia-south1", secrets: [RAZORPAY_KEY_SECRET] },
  async (request) => {
    const userId = requireAuth(request);
    const { orderId, paymentId, signature } = request.data || {};

    if (!orderId || !paymentId || !signature) {
      throw new HttpsError("invalid-argument", "Missing payment verification data.");
    }

    const paymentRef = db.collection("payments").doc(orderId);
    const paymentSnap = await paymentRef.get();
    if (!paymentSnap.exists || paymentSnap.data().userId !== userId) {
      throw new HttpsError("permission-denied", "Payment order does not belong to this user.");
    }

    if (!verifySignature(orderId, paymentId, signature)) {
      await paymentRef.set({ status: "failed" }, { merge: true });
      throw new HttpsError("permission-denied", "Payment signature verification failed.");
    }

    const plan = plans[paymentSnap.data().planId];
    await grantPremium(userId, plan);
    await paymentRef.set(
      {
        paymentId,
        razorpaySignature: signature,
        status: "paid",
        transactionDate: admin.firestore.FieldValue.serverTimestamp()
      },
      { merge: true }
    );

    return { success: true };
  }
);

exports.razorpayWebhook = onRequest(
  { region: "asia-south1", secrets: [RAZORPAY_WEBHOOK_SECRET] },
  async (request, response) => {
    const signature = request.get("x-razorpay-signature");
    const body = request.rawBody;
    const expected = crypto
      .createHmac("sha256", RAZORPAY_WEBHOOK_SECRET.value())
      .update(body)
      .digest("hex");

    if (!signature || expected !== signature) {
      response.status(401).send("Invalid signature");
      return;
    }

    await db.collection("analytics").doc("razorpayWebhook").set(
      {
        lastEvent: request.body.event,
        receivedAt: admin.firestore.FieldValue.serverTimestamp()
      },
      { merge: true }
    );

    response.status(200).send("ok");
  }
);

exports.expirePremiumUsers = onSchedule(
  { schedule: "every 24 hours", timeZone: "Asia/Kolkata", region: "asia-south1" },
  async () => {
    const expired = await db
      .collection("users")
      .where("premiumStatus", "==", "active")
      .where("premiumExpiresAt", "<=", admin.firestore.Timestamp.now())
      .get();

    await Promise.all(
      expired.docs.map(async (doc) => {
        const uid = doc.id;
        const user = await admin.auth().getUser(uid);
        await doc.ref.set({ premiumStatus: "expired" }, { merge: true });
        await admin.auth().setCustomUserClaims(uid, {
          ...(user.customClaims || {}),
          premium: false
        });
      })
    );
  }
);
