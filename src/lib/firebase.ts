/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  type Auth,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let redirectResultPromise: Promise<string | null> | null = null;

export function getFirebaseAuth(): Auth {
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    throw new Error('Firebase is not configured. Add VITE_FIREBASE_* keys to .env.local');
  }
  if (!app) {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  }
  if (!auth) {
    auth = getAuth(app);
  }
  return auth;
}

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

/** Full-page Google redirect — avoids popup COOP / window.closed issues. */
export async function startGoogleSignIn(): Promise<void> {
  console.log('[AUTH] Redirecting to Google sign-in');
  const firebaseAuth = getFirebaseAuth();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  await signInWithRedirect(firebaseAuth, provider);
}

/**
 * Call once on app/login load after returning from Google.
 * Resolves to an ID token or null when this is a normal visit (no redirect).
 */
export async function completeGoogleRedirectSignIn(): Promise<string | null> {
  if (!isFirebaseConfigured()) {
    return null;
  }

  if (!redirectResultPromise) {
    redirectResultPromise = (async () => {
      const firebaseAuth = getFirebaseAuth();
      const result = await getRedirectResult(firebaseAuth);
      if (!result?.user) {
        return null;
      }

      const token = await result.user.getIdToken();
      console.log('[AUTH] Firebase token received:', `${token.substring(0, 20)}...`);
      console.log('[AUTH] Sending to Laravel...');
      return token;
    })();
  }

  return redirectResultPromise;
}

export async function firebaseSignOut(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}
