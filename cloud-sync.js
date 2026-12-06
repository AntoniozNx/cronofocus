import { initializeApp } from "https://www.gstatic.com/firebasejs/11.3.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.3.1/firebase-auth.js";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  collection,
  setDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
  getDocs,
  getDoc
} from "https://www.gstatic.com/firebasejs/11.3.1/firebase-firestore.js";
import { FIREBASE_CONFIG, isFirebaseConfigured } from "./firebase-config.js";

/**
 * Permanent Google Firebase Cloud Sync + Offline Cache + IndexedDB Wallpaper Store
 * Security model: /users/{uid}/sessions/{sessionId} & /users/{uid}/meta/profile
 * Production Firestore rules ensure data NEVER expires and is private to each signed-in user.
 */
class CloudSyncManager {
  constructor() {
    this.app = null;
    this.auth = null;
    this.db = null;
    this.user = null;
    this.unsubSessions = null;
    this.unsubMeta = null;
    this.configured = isFirebaseConfigured();

    this.callbacks = {
      onAuthChange: null,
      onSessionsSync: null,
      onMetaSync: null,
      onSyncStatus: null
    };
  }

  init(callbacks = {}) {
    this.callbacks = { ...this.callbacks, ...callbacks };

    if (!this.configured) {
      this._emitStatus("local", "Mod local (fără Firebase configurat)");
      return false;
    }

    try {
      this.app = initializeApp(FIREBASE_CONFIG);
      this.auth = getAuth(this.app);

      // Persistent offline Firestore cache across tabs & devices
      this.db = initializeFirestore(this.app, {
        localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
      });

      // Handle mobile redirect sign-in results silently
      getRedirectResult(this.auth).catch(() => {});

      onAuthStateChanged(this.auth, async (user) => {
        this.user = user;
        this._detachListeners();

        if (user) {
          this._emitStatus("syncing", "Sincronizare Firebase...");
          await this._migrateLocalToCloudIfEmpty(user.uid);
          this._attachListeners(user.uid);
        } else {
          this._emitStatus("local", "Neconectat · Salvare locală");
        }

        if (this.callbacks.onAuthChange) {
          this.callbacks.onAuthChange(user);
        }
      });

      return true;
    } catch (err) {
      console.error("Firebase init error:", err);
      this._emitStatus("error", "Eroare conectare Firebase");
      return false;
    }
  }

  _emitStatus(state, label) {
    if (this.callbacks.onSyncStatus) this.callbacks.onSyncStatus(state, label);
  }

  _detachListeners() {
    if (this.unsubSessions) { this.unsubSessions(); this.unsubSessions = null; }
    if (this.unsubMeta) { this.unsubMeta(); this.unsubMeta = null; }
  }

  _attachListeners(uid) {
    const sessionsRef = collection(this.db, "users", uid, "sessions");
    this.unsubSessions = onSnapshot(
      sessionsRef,
      (snap) => {
        const list = [];
        snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
        list.sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
        this._emitStatus("synced", "Sincronizat în Google Cloud");
        if (this.callbacks.onSessionsSync) this.callbacks.onSessionsSync(list);
      },
      (err) => {
        console.error("Firestore sessions listener error:", err);
        this._emitStatus("error", "Eroare sincronizare Firestore");
      }
    );

    const metaRef = doc(this.db, "users", uid, "meta", "profile");
    this.unsubMeta = onSnapshot(
      metaRef,
      (snap) => {
        if (snap.exists() && this.callbacks.onMetaSync) {
          this.callbacks.onMetaSync(snap.data());
        }
      },
      (err) => console.error("Firestore meta listener error:", err)
    );
  }

  async _migrateLocalToCloudIfEmpty(uid) {
    try {
      const localSessions = JSON.parse(localStorage.getItem("cf_sessions") || "[]");
      const localMeta = JSON.parse(localStorage.getItem("cf_meta") || "null");

      const cloudSessionsSnap = await getDocs(collection(this.db, "users", uid, "sessions"));
      const cloudMetaSnap = await getDoc(doc(this.db, "users", uid, "meta", "profile"));

      const batch = writeBatch(this.db);
      let ops = 0;

      if (localSessions.length > 0 && cloudSessionsSnap.empty) {
        for (const s of localSessions) {
          const ref = doc(this.db, "users", uid, "sessions", s.id);
          batch.set(ref, s);
          ops++;
        }
      }

      if (localMeta && !cloudMetaSnap.exists()) {
        batch.set(doc(this.db, "users", uid, "meta", "profile"), localMeta, { merge: true });
        ops++;
      }

      if (ops > 0) await batch.commit();
    } catch (err) {
      console.warn("Local-to-cloud migration skipped:", err);
    }
  }

  async signInGoogle() {
    if (!this.auth) throw new Error("Firebase nu este configurat încă.");
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      return await signInWithPopup(this.auth, provider);
    } catch (err) {
      if (err && (err.code === "auth/popup-blocked" || err.code === "auth/operation-not-supported-in-this-environment")) {
        return await signInWithRedirect(this.auth, provider);
      }
      throw err;
    }
  }

  async signInEmail(email, password) {
    if (!this.auth) throw new Error("Firebase nu este configurat încă.");
    return await signInWithEmailAndPassword(this.auth, email, password);
  }

  async registerEmail(email, password, displayName) {
    if (!this.auth) throw new Error("Firebase nu este configurat încă.");
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);
    if (displayName && cred.user) {
      await updateProfile(cred.user, { displayName });
    }
    return cred;
  }

  async logout() {
    if (!this.auth) return;
    await signOut(this.auth);
  }

  async saveSession(session) {
    if (!this.user || !this.db) return;
    this._emitStatus("syncing", "Se salvează în cloud...");
    const ref = doc(this.db, "users", this.user.uid, "sessions", session.id);
    await setDoc(ref, session);
    this._emitStatus("synced", "Sincronizat în Google Cloud");
  }

  async deleteSession(sessionId) {
    if (!this.user || !this.db) return;
    const ref = doc(this.db, "users", this.user.uid, "sessions", sessionId);
    await deleteDoc(ref);
  }

  async saveMeta(meta) {
    if (!this.user || !this.db) return;
    // Strip any huge local base64 wallpaper (kept in IndexedDB per-device)
    const cleanMeta = { ...meta };
    if (cleanMeta.settings) {
      cleanMeta.settings = { ...cleanMeta.settings };
      if (typeof cleanMeta.settings.customWallpaperData === "string" && cleanMeta.settings.customWallpaperData.length > 50000) {
        delete cleanMeta.settings.customWallpaperData;
      }
    }
    const ref = doc(this.db, "users", this.user.uid, "meta", "profile");
    await setDoc(ref, cleanMeta, { merge: true });
  }
}

// =========================================================================
// INDEXEDDB HELPER FOR HIGH-RES UPLOADED CUSTOM WALLPAPERS
// =========================================================================
const WallpaperDB = {
  _open() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open("CronoFocusWallpapers", 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains("wallpapers")) {
          req.result.createObjectStore("wallpapers");
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  },
  async save(dataUrl) {
    const db = await this._open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("wallpapers", "readwrite");
      tx.objectStore("wallpapers").put(dataUrl, "custom_bg");
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  },
  async load() {
    try {
      const db = await this._open();
      return await new Promise((resolve) => {
        const tx = db.transaction("wallpapers", "readonly");
        const req = tx.objectStore("wallpapers").get("custom_bg");
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch (_) {
      return null;
    }
  },
  async clear() {
    try {
      const db = await this._open();
      const tx = db.transaction("wallpapers", "readwrite");
      tx.objectStore("wallpapers").delete("custom_bg");
    } catch (_) {}
  }
};

window.CloudSync = new CloudSyncManager();
window.WallpaperDB = WallpaperDB;
window.dispatchEvent(new CustomEvent("cloudsync-ready"));
