import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";

// Firebase credentials from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyDXLJ-W6wXcyRx9nVSDBIOe5YQeki0jhjo",
  authDomain: "poised-alcove-5vdqx.firebaseapp.com",
  projectId: "poised-alcove-5vdqx",
  storageBucket: "poised-alcove-5vdqx.firebasestorage.app",
  messagingSenderId: "951063108123",
  appId: "1:951063108123:web:0ccf1e1ce7337ecba576be",
};

// Initialize Firebase once
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore with local cache enabled for fast/offline capabilities
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager(),
  }),
});

const auth = getAuth(app);

export { app, db, auth };
export default app;
