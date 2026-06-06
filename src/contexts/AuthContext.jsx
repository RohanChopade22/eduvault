import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "../config/firebase.js";

const AuthContext = createContext(null);

const fallbackProfile = (firebaseUser, claims = {}) => ({
  userId: firebaseUser.uid,
  name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "EduVault Student",
  email: firebaseUser.email?.toLowerCase() || "",
  photoURL: firebaseUser.photoURL || "",
  role: claims.admin ? "admin" : "student",
  premiumStatus: claims.premium || claims.admin ? "active" : "free",
  claims,
  firestoreAvailable: false
});

export function getAuthErrorMessage(error) {
  const code = error?.code || "";

  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "Invalid email or password. Check the password for this Firebase Auth account, or use Forgot Password to reset it.";
  }

  if (code === "auth/email-already-in-use") {
    return "An account already exists with this email. Use Login or reset the password.";
  }

  if (code === "auth/popup-closed-by-user") {
    return "Google sign-in was closed before completion.";
  }

  if (code === "auth/unauthorized-domain") {
    return "This domain is not authorized in Firebase Authentication settings.";
  }

  if (code === "auth/operation-not-allowed") {
    return "This sign-in provider is not enabled in Firebase Authentication.";
  }

  if (code === "permission-denied") {
    return "Firebase signed you in, but Firestore denied the profile read/write. Create Firestore and deploy the project rules.";
  }

  if (code === "unavailable" || /offline|client is offline/i.test(error?.message || "")) {
    return "Firebase signed you in, but Firestore is unreachable. Check Firestore creation, network access, and browser shields/extensions.";
  }

  return error?.message || "Firebase authentication failed.";
}

async function syncUserDocument(firebaseUser) {
  const token = await firebaseUser.getIdTokenResult(true);
  const userRef = doc(db, "users", firebaseUser.uid);
  const base = {
    userId: firebaseUser.uid,
    name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "EduVault Student",
    email: firebaseUser.email?.toLowerCase() || "",
    photoURL: firebaseUser.photoURL || "",
    lastLoginAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  try {
    const existing = await getDoc(userRef);
    await setDoc(
      userRef,
      existing.exists()
        ? base
        : {
            ...base,
            role: token.claims.admin ? "admin" : "student",
            premiumStatus: token.claims.premium || token.claims.admin ? "active" : "free",
            joinedDate: serverTimestamp()
          },
      { merge: true }
    );

    const snap = await getDoc(userRef);
    return { ...fallbackProfile(firebaseUser, token.claims), ...snap.data(), claims: token.claims, firestoreAvailable: true };
  } catch (error) {
    console.warn("Firestore profile sync failed. Continuing with Firebase Auth session.", error);
    return { ...fallbackProfile(firebaseUser, token.claims), firestoreError: getAuthErrorMessage(error) };
  }
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      try {
        if (!firebaseUser) {
          setCurrentUser(null);
          setProfile(null);
          return;
        }

        const userProfile = await syncUserDocument(firebaseUser);
        setCurrentUser(firebaseUser);
        setProfile(userProfile);
      } catch (error) {
        console.error("Auth state handling failed.", error);
        setCurrentUser(firebaseUser || null);
        setProfile(firebaseUser ? fallbackProfile(firebaseUser) : null);
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  async function signup({ name, email, password }) {
    await setPersistence(auth, browserLocalPersistence);
    const cleanEmail = email.trim().toLowerCase();
    const result = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    await updateProfile(result.user, { displayName: name });
    const userProfile = await syncUserDocument(result.user);
    setCurrentUser(result.user);
    setProfile(userProfile);
    return result.user;
  }

  async function login(email, password) {
    await setPersistence(auth, browserLocalPersistence);
    const result = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
    const userProfile = await syncUserDocument(result.user);
    setCurrentUser(result.user);
    setProfile(userProfile);
    return result.user;
  }

  async function loginWithGoogle() {
    await setPersistence(auth, browserLocalPersistence);
    const result = await signInWithPopup(auth, googleProvider);
    const userProfile = await syncUserDocument(result.user);
    setCurrentUser(result.user);
    setProfile(userProfile);
    return result.user;
  }

  const value = useMemo(
    () => ({
      currentUser,
      profile,
      loading,
      isAdmin: profile?.claims?.admin === true,
      isPremium: profile?.claims?.premium === true || profile?.claims?.admin === true,
      signup,
      login,
      loginWithGoogle,
      authErrorMessage: getAuthErrorMessage,
      resetPassword: (email) => sendPasswordResetEmail(auth, email.trim().toLowerCase()),
      logout: () => signOut(auth),
      refreshProfile: async () => {
        if (!auth.currentUser) return null;
        const userProfile = await syncUserDocument(auth.currentUser);
        setProfile(userProfile);
        return userProfile;
      }
    }),
    [currentUser, profile, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
