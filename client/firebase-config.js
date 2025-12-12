// firebase-config.js - ИСПРАВЛЕННЫЙ
const firebaseConfig = {
  apiKey: "ВАШ_API_KEY",
  authDomain: "mobile-store-14431.firebaseapp.com",
  projectId: "mobile-store-14431", // ← УБРАТЬ "firebase deploy --only hosting"
  storageBucket: "mobile-store-14431.appspot.com",
  messagingSenderId: "ВАШ_SENDER_ID",
  appId: "ВАШ_APP_ID"
};

// Инициализация Firebase
firebase.initializeApp(firebaseConfig);

// Экспорт для использования
const db = firebase.firestore();
const auth = firebase.auth();

export { db, auth };