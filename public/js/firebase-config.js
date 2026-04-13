// 💠 Firebase Configuration - DUYDOODEE Master Edition
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
    getFirestore, collection, getDocs, doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc, query, where, orderBy, limit, writeBatch, serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { 
    getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut,
    createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { 
    getStorage, ref, getDownloadURL, uploadBytes, deleteObject 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";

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

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);
const googleProvider = new GoogleAuthProvider();

export { 
    db, auth, storage, googleProvider,
    signInWithPopup, onAuthStateChanged, signOut,
    createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile,
    collection, getDocs, doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc,
    query, where, orderBy, limit, writeBatch, serverTimestamp,
    ref, getDownloadURL, uploadBytes, deleteObject
};
