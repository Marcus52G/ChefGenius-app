// Import the functions you need from the SDKs you need
import { initializeApp, getApps } from "firebase/app";
import {
  initializeAuth,
  getReactNativePersistence,
  browserLocalPersistence
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { Platform } from "react-native";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDz3po1z-rJeKQgihq92jSDcBjT-AGm__4",
  authDomain: "chefgenius-5604c.firebaseapp.com",
  projectId: "chefgenius-5604c",
  storageBucket: "chefgenius-5604c.appspot.com", // ✅ corrected suffix
  messagingSenderId: "779648788426",
  appId: "1:779648788426:web:558cd455c2a19b660b1133",
  measurementId: "G-KVLFLK8WV8"
};

// Prevent multiple initializations
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// ✅ Platform-aware Auth initialization
let auth;
if (Platform.OS === 'web') {
  // For web, use browser persistence
  auth = initializeAuth(app, {
    persistence: browserLocalPersistence
  });
} else {
  // For React Native, use AsyncStorage persistence
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage),
  });
}
auth.languageCode = "en";

// Firestore
const db = getFirestore(app);

// Storage
const storage = getStorage(app);

// Analytics (unsupported in React Native, so skip safely)
let analytics = null;
try {
  // Only works in web environments
  // import { getAnalytics, isSupported } from "firebase/analytics";
  // if (await isSupported()) analytics = getAnalytics(app);
  console.log("ℹ️ Analytics skipped in React Native");
} catch (e) {
  console.warn("Analytics initialization skipped:", e.message);
}

console.log("✅ Firebase initialized successfully");

export { auth, db, storage };
export default app;
