import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCxkZbovo-Yabijg_yeFmusKQFjPOFpurk",
  authDomain: "school-84cc6.firebaseapp.com",
  projectId: "school-84cc6",
  storageBucket: "school-84cc6.firebasestorage.app",
  messagingSenderId: "28471094720",
  appId: "1:28471094720:web:60d0c74f09fd49107d2c25",
  measurementId: "G-9X3WQRELR5"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

const withGoogle = async (): Promise<User | null> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Error signing in with Google:", error);
    throw error;
  }
};

const signOutUser = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error signing out:", error);
    throw error;
  }
};

export { db, auth, withGoogle, signOutUser, onAuthStateChanged };
export type { User };
