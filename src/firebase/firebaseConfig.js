
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDRDwwSKBqUfWaq0ktcl5auGFhU-Gu0VSE",
  authDomain: "smartexpensetracker-b47b5.firebaseapp.com",
  projectId: "smartexpensetracker-b47b5",
  storageBucket: "smartexpensetracker-b47b5.firebasestorage.app",
  messagingSenderId: "230383854149",
  appId: "1:230383854149:web:b1d183310316aa9561792c",
  measurementId: "G-62YYPE9MJ9"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
