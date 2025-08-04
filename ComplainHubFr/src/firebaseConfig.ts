// src/firebaseConfig.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDk_9OayqC1OYFXsqaq2PN161U25FEL3oM",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "complaint-tracker-a720f.firebaseapp.com",
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://complaint-tracker-a720f-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "complaint-tracker-a720f",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "complaint-tracker-a720f.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "160138753052",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:160138753052:web:804e67f30d6fb736cedbd9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export initialized services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app);
