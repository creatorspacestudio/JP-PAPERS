import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAsc0AiGkk7cRuJUVKpkophEDivEwF5pmQ',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'jp-papers.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'jp-papers',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'jp-papers.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '342264790992',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:342264790992:web:6e06ff5b109ec287f0c3d5',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-WXN3DPV623'
}

export const firebaseApp = initializeApp(firebaseConfig)
export const auth = getAuth(firebaseApp)
export const db = getFirestore(firebaseApp)
export const storage = getStorage(firebaseApp)
