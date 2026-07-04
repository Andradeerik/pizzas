import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyC5NgmMpcwSMlgj7ACMEKu7D4PKGlbz7Uc",
  authDomain: "gen-lang-client-0347083729.firebaseapp.com",
  projectId: "gen-lang-client-0347083729",
  storageBucket: "gen-lang-client-0347083729.firebasestorage.app",
  messagingSenderId: "1079151821598",
  appId: "1:1079151821598:web:f47c0d742adea5d8e63f0f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with the custom database ID provided in the configuration
export const db = getFirestore(app, "ai-studio-pizzaslanueva-841e694d-5885-452a-b18d-9a3eb30329eb");

// Initialize Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});
