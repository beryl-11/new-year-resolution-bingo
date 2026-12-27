// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, connectAuthEmulator, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore, connectFirestoreEmulator } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDpgYYpznzKVAkP2cXcXT196G7I90ltygU",
    authDomain: "new-year-resolution-bingo.firebaseapp.com",
    projectId: "new-year-resolution-bingo",
    storageBucket: "new-year-resolution-bingo.firebasestorage.app",
    messagingSenderId: "484851819656",
    appId: "1:484851819656:web:4e3cfe39bb1454b6326b3d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth();
const db = getFirestore();
const provider = new GoogleAuthProvider();

// Emulators
connectAuthEmulator(auth, "http://127.0.0.1:9099");
connectFirestoreEmulator(db, '127.0.0.1', 8080);
export { auth, db, provider };