// src/api/firebase.js
import 'react-native-url-polyfill/auto'; // required for Firebase JS SDK in React Native
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
    initializeAuth,
    getReactNativePersistence,
    getAuth,
} from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
    //your code

};

// ---- App ----
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// ---- Auth (React Native with AsyncStorage) ----
let auth;
try {
    // First initialization – provide AsyncStorage persistence
    auth = initializeAuth(app, {
        persistence: getReactNativePersistence(ReactNativeAsyncStorage),
    });
} catch (e) {
    // If auth was already initialized (fast refresh), reuse it
    auth = getAuth(app);
}

// ---- Firestore (React Native networking safe) ----
const db = initializeFirestore(app, {
    // force long-polling; avoids WebSocket issues that often cause "client is offline"
    experimentalForceLongPolling: true,
    useFetchStreams: false,
});

// ---- Storage ----
const storage = getStorage(app);

export { app, auth, db, storage };
