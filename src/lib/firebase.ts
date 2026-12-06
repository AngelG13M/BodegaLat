/**
 * Inicialización perezosa de Firebase (solo en el navegador).
 * Se usa autenticación anónima para que las reglas de Firestore exijan
 * una sesión: el usuario no la ve, solo ingresa su PIN.
 */
import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, onAuthStateChanged, signInAnonymously, type User } from "firebase/auth";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export function firebaseConfigurado(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
}

let app: FirebaseApp | undefined;
let firestore: Firestore | undefined;
let authPromise: Promise<User> | undefined;

function getFirebaseApp(): FirebaseApp {
  if (!app) app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return app;
}

/** Instancia de Firestore con caché local (funciona con mala señal). */
export function db(): Firestore {
  if (!firestore) {
    firestore = initializeFirestore(getFirebaseApp(), {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
  }
  return firestore;
}

/** Garantiza una sesión anónima de Firebase Auth. */
export function asegurarAuth(): Promise<User> {
  if (!authPromise) {
    const auth = getAuth(getFirebaseApp());
    authPromise = new Promise<User>((resolve, reject) => {
      const unsub = onAuthStateChanged(
        auth,
        (user) => {
          if (user) {
            unsub();
            resolve(user);
          } else {
            signInAnonymously(auth).catch((err) => {
              unsub();
              reject(err);
            });
          }
        },
        (err) => {
          unsub();
          reject(err);
        },
      );
    }).catch((err) => {
      authPromise = undefined; // permitir reintentar
      throw err;
    });
  }
  return authPromise;
}
