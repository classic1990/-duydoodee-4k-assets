// 💠 DUYDOODEE SPORT - Ultimate Firebase Infrastructure Configuration
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, collection, getDocs, getDoc, setDoc, doc, query, where, orderBy, limit, addDoc, serverTimestamp, updateDoc, increment, writeBatch, deleteDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject, uploadBytesResumable } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-analytics.js";

// 🚀 Official DUYDOODEE Config (classic-e8ab7)
const firebaseConfig = {
  apiKey: "AIzaSyCyUIc4T3YKAJOCodvINhlqzVouxBHnbx8",
  authDomain: "classic-e8ab7.firebaseapp.com",
  databaseURL: "https://classic-e8ab7-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "classic-e8ab7",
  storageBucket: "classic-e8ab7.firebasestorage.app",
  messagingSenderId: "596308927760",
  appId: "1:596308927760:web:a12be9b2dffb5bc72cb195",
  measurementId: "G-PC2891EP7Z"
};

// Initialize Firebase Services
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const analytics = getAnalytics(app);
const googleProvider = new GoogleAuthProvider();

export {
  app, auth, db, storage, analytics, googleProvider,
  signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut, updateProfile,
  collection, getDocs, getDoc, setDoc, doc, query, where, orderBy, limit, addDoc, serverTimestamp, updateDoc, increment, writeBatch, deleteDoc, onSnapshot,
  ref, uploadBytes, getDownloadURL, deleteObject, uploadBytesResumable
};
