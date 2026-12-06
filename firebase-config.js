/**
 * Configurația Google Firebase (Production Mode — NU expiră!)
 * Proiect: cronofocus-app (Firestore eur3, reguli permanente per utilizator)
 */
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAp-iX6Ss1jw1X1T-VtNmQQq1eIDDnoFj0",
  authDomain: "cronofocus-app.firebaseapp.com",
  projectId: "cronofocus-app",
  storageBucket: "cronofocus-app.firebasestorage.app",
  messagingSenderId: "671153728148",
  appId: "1:671153728148:web:fac7b91943df8f9ad96281"
};

export function isFirebaseConfigured() {
  return Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId && FIREBASE_CONFIG.appId);
}
