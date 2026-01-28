
// FIX: Switched to namespace imports to resolve "no exported member" errors.
import * as firebaseApp from "firebase/app";
import * as firestore from "firebase/firestore";
import * as firebaseAuth from "firebase/auth";
import { INITIAL_MEMBERS } from '../initialData';

// --- Firebase Configuration ---
// The configuration is now sourced from environment variables for security.
// These variables must be set in the deployment environment.
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID
};

// --- Initialize Firebase ---
// A check is added to ensure Firebase doesn't initialize with undefined values.
let app: any; 
if (firebaseConfig.apiKey && firebaseConfig.projectId) {
  try {
    // FIX: Use namespaced function call.
    app = firebaseApp.initializeApp(firebaseConfig);
  } catch (e) {
    console.error("Firebase initialization failed:", e);
    app = {}; // Assign dummy object on error
  }
} else {
  console.warn("Firebase configuration is missing. The app will run in offline mode. Please set up your environment variables for online functionality.");
  // Provide a dummy app object to prevent downstream errors, though Firebase will not work.
  app = {}; 
}

// FIX: Use namespaced function calls.
export const db: any = app.options ? firestore.getFirestore(app) : {};
export const auth: any = app.options ? firebaseAuth.getAuth(app) : {};

// --- Export original Firebase functions for direct use ---
// FIX: Re-export functions from their respective namespaces.
export const collection = firestore.collection;
export const onSnapshot = firestore.onSnapshot;
export const doc = firestore.doc;
export const getDoc = firestore.getDoc;
export const setDoc = firestore.setDoc;
export const addDoc = firestore.addDoc;
export const updateDoc = firestore.updateDoc;
export const deleteDoc = firestore.deleteDoc;
export const writeBatch = firestore.writeBatch;
export const getAuth = firebaseAuth.getAuth;
export const onAuthStateChanged = firebaseAuth.onAuthStateChanged;
export const signInAnonymously = firebaseAuth.signInAnonymously;
export const signOut = firebaseAuth.signOut;


// --- Seeding function (run once to populate the database) ---
export const seedInitialData = async () => {
    // Do not run if firebase is not configured
    if (!app.options || !db.collection) return;

    try {
        const membersCollection = collection(db, "members");
        // FIX: Use namespaced function call.
        const snapshot = await firestore.getCountFromServer(membersCollection);
        
        if (snapshot.data().count > 0) {
            console.log("Data already exists in Firestore. Seeding skipped.");
            return;
        }

        console.log("Seeding initial member and config data to Firestore...");
        // FIX: Use namespaced function call.
        const batch = writeBatch(db);
        
        // Seed members
        INITIAL_MEMBERS.forEach((member) => {
            // FIX: Use namespaced function call.
            const memberRef = doc(db, "members", member.id);
            batch.set(memberRef, member);
        });
        
        // Seed initial config
        // FIX: Use namespaced function call.
        const configRef = doc(db, "config", "main");
        batch.set(configRef, {
            backupEmail: 'njgroupbangladesh@gmail.com',
            adminPassword: '825646',
            homeIconUrl: '',
            welcomeAudioUrl: 'https://image2url.com/r2/default/audio/1769316418293-46bb57b7-03a1-496a-b671-75064aaf36f1.wav',
            loginAudioUrl: 'https://image2url.com/r2/default/audio/1769316517283-1b4c0f43-ad17-468a-985d-8c835e7eab14.wav',
            adminProfileImageUrl: '',
            lastBackup: ''
        });

        await batch.commit();
        console.log("Seeding complete.");
    } catch (error) {
        console.error("Error seeding data:", error);
        if (error.message.includes("Missing or insufficient permissions")) {
            alert("Firestore ডাটাবেসের পারমিশন চেক করুন। ডাটাবেজ এখনও সেটআপ করা হয়নি।");
        }
    }
};