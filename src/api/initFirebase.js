/*
// src/api/initFirebase.js
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp, getApps } from 'firebase/app';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';

const firebaseConfig = {
    apiKey: "AIzaSyBdddPAXX6TMVnsnfT2DRiAJYSTP8gmgc8",
    authDomain: "whatsapp-9243b.firebaseapp.com",
    projectId: "whatsapp-9243b",
    storageBucket: "whatsapp-9243b.firebasestorage.app",
    messagingSenderId: "928242319690",
    appId: "1:928242319690:web:12e9d5f55bba2431c601b3"
};

// This will only run once
if (getApps().length === 0) {
    const app = initializeApp(firebaseConfig);
    initializeAuth(app, {
        persistence: getReactNativePersistence(ReactNativeAsyncStorage),
    });
}*/
