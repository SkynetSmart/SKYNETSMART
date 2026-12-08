import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDawRJ_UEd60LCwxD3Lk-eZsmMffpjWXlg",
    authDomain: "skynetsmart-a9521.firebaseapp.com",
    projectId: "skynetsmart-a9521",
    storageBucket: "skynetsmart-a9521.firebasestorage.app",
    messagingSenderId: "601143108776",
    appId: "1:601143108776:web:de56547394c4293e8e0e9d",
    measurementId: "G-WRF55Q2CB5",
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
