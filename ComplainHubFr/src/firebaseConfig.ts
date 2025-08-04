// src/firebaseConfig.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDk_9OayqC1OYFXsqaq2PN161U25FEL3oM",
  authDomain: "complaint-tracker-a720f.firebaseapp.com",
  databaseURL: "https://complaint-tracker-a720f-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "complaint-tracker-a720f",
  storageBucket: "complaint-tracker-a720f.firebasestorage.app",
  messagingSenderId: "160138753052",
  appId: "1:160138753052:web:804e67f30d6fb736cedbd9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export initialized services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app);
