// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAzC9HZ8-PnCGD9lVKAh7J0uYqVnVWtsvg",
  authDomain: "dermaglow-app.firebaseapp.com",
  projectId: "dermaglow-app",
  storageBucket: "dermaglow-app.firebasestorage.app",
  messagingSenderId: "136129799473",
  appId: "1:136129799473:web:ff027805ff8958d7677c10",
  measurementId: "G-Z76W6CJX3P"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
