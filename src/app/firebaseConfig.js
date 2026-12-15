import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyD7NRg1wbGlhQ9LoIvWqgq460VCZDmtI1E",
    authDomain: "what-country-c3c35.firebaseapp.com",
    projectId: "what-country-c3c35",
    storageBucket: "what-country-c3c35.firebasestorage.app",
    messagingSenderId: "923939377916",
    appId: "1:923939377916:web:444c908d53384733b3bd79"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);