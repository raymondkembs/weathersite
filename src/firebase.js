// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore"; 

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
   apiKey: "AIzaSyDDQZGhH-iq2QfUI7xsMS_lxLzKf7M_NNE",
  authDomain: "weatherapp-fa157.firebaseapp.com",
  projectId: "weatherapp-fa157",
  storageBucket: "weatherapp-fa157.firebasestorage.app",
  messagingSenderId: "104085474638",
  appId: "1:104085474638:web:8da7eca140e5ca51ff621f",
  measurementId: "G-1YNZ21BJ65"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth = getAuth(app);
export const db = getFirestore(app);
