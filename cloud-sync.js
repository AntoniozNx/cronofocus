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
  onSnapshot
} from "https://www.gstatic.com/firebasejs/11.3.1/firebase-firestore.js";
import { FIREBASE_CONFIG, isFirebaseConfigured } from "./firebase-config.js";

/**
 * Strict Per-User Isolated Cloud Sync (Google Firebase Production Mode)
 * Every user has completely isolated subcollections:
 *   /users/{uid}/profile/main
 *   /users/{uid}/tags/{tagId}
 *   /users/{uid}/sessions/{sessionId}
 *   /users/{uid}/tasks/{taskId}
 *   /users/{uid}/notes/{noteId}
 * Zero global tags, zero shared state between users.
 */
class CloudSyncManager {
  constructor() {
    this.app = null;
    this.auth = null;
    this.db = null;
    this.user = null;
    this.unsubs = [];
    this.configured = isFirebaseConfigured();

    this.callbacks = {
      onAuthReady: null,
      onProfileSync: null,
      onTagsSync: null,
      onSessionsSync: null,
      onTasksSync: null,
      onNotesSync: null,
      onSyncStatus: null
    };
  }

  init(callbacks = {}) {
    this.callbacks = { ...this.callbacks, ...callbacks };

    if (!this.configured) {
      this._emitStatus("local", "Mod local izolat");
      if (this.callbacks.onAuthReady) this.callbacks.onAuthReady(null);
      return false;
    }

    try {
      this.app = initializeApp(FIREBASE_CONFIG);
      this.auth = getAuth(this.app);
      this.db = initializeFirestore(this.app, {
        localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
      });

      getRedirectResult(this.auth).catch(() => {});

      onAuthStateChanged(this.auth, (user) => {
        this.user = user;
        this._detachAll();

        if (user) {
          this._emitStatus("syncing", "Sincronizare cont individual...");
          this._attachUserCollections(user.uid);
        } else {
          this._emitStatus("signed-out", "Neautentificat");
        }

        if (this.callbacks.onAuthReady) {
          this.callbacks.onAuthReady(user);
        }
      });

      return true;
    } catch (err) {
      console.error("Firebase init error:", err);
      this._emitStatus("error", "Eroare inițializare Firebase");
      if (this.callbacks.onAuthReady) this.callbacks.onAuthReady(null);
      return false;
    }
  }

  _emitStatus(state, label) {
    if (this.callbacks.onSyncStatus) this.callbacks.onSyncStatus(state, label);
  }

  _detachAll() {
    while (this.unsubs.length) {
      const fn = this.unsubs.pop();
      try { fn(); } catch (_) {}
    }
  }

  _attachUserCollections(uid) {
    // 1. Individual Profile & Settings
    this.unsubs.push(
      onSnapshot(doc(this.db, "users", uid, "profile", "main"), (snap) => {
        this._emitStatus("synced", "Salvat individual în Cloud");
        if (this.callbacks.onProfileSync) {
          this.callbacks.onProfileSync(snap.exists() ? snap.data() : null);
        }
      }, (err) => {
        console.error("Profile sync error:", err);
        this._emitStatus("error", "Eroare sincronizare profil");
      })
    );

    // 2. Individual User Tags (/users/{uid}/tags/{tagId})
    this.unsubs.push(
      onSnapshot(collection(this.db, "users", uid, "tags"), (snap) => {
        const list = [];
        snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
        list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        if (this.callbacks.onTagsSync) this.callbacks.onTagsSync(list);
      })
    );

    // 3. Individual Study Sessions (/users/{uid}/sessions/{sessionId})
    this.unsubs.push(
      onSnapshot(collection(this.db, "users", uid, "sessions"), (snap) => {
        const list = [];
        snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
        list.sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
        this._emitStatus("synced", "Salvat individual în Cloud");
        if (this.callbacks.onSessionsSync) this.callbacks.onSessionsSync(list);
      })
    );

    // 4. Individual Kanban Tasks (/users/{uid}/tasks/{taskId})
    this.unsubs.push(
      onSnapshot(collection(this.db, "users", uid, "tasks"), (snap) => {
        const list = [];
        snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        if (this.callbacks.onTasksSync) this.callbacks.onTasksSync(list);
      })
    );

    // 5. Individual Study Notes (/users/{uid}/notes/{noteId})
    this.unsubs.push(
      onSnapshot(collection(this.db, "users", uid, "notes"), (snap) => {
        const list = [];
        snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        if (this.callbacks.onNotesSync) this.callbacks.onNotesSync(list);
      })
    );
  }

  // Auth methods
  async signInGoogle() {
    if (!this.auth) throw new Error("Firebase nu este disponibil.");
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
    if (!this.auth) throw new Error("Firebase nu este disponibil.");
    return await signInWithEmailAndPassword(this.auth, email, password);
  }

  async registerEmail(email, password, displayName) {
    if (!this.auth) throw new Error("Firebase nu este disponibil.");
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);
    if (displayName && cred.user) {
      await updateProfile(cred.user, { displayName });
    }
    return cred;
  }

  async logout() {
    if (!this.auth) return;
    this._detachAll();
    await signOut(this.auth);
  }

  // Individual Document CRUD
  async saveProfile(profileData) {
    if (!this.user || !this.db) return;
    this._emitStatus("syncing", "Se salvează...");
    await setDoc(doc(this.db, "users", this.user.uid, "profile", "main"), {
      ...profileData,
      updatedAt: Date.now()
    }, { merge: true });
    this._emitStatus("synced", "Salvat individual în Cloud");
  }

  async saveItem(collectionName, item) {
    if (!this.user || !this.db || !item || !item.id) return;
    this._emitStatus("syncing", "Se salvează...");
    await setDoc(doc(this.db, "users", this.user.uid, collectionName, item.id), item);
    this._emitStatus("synced", "Salvat individual în Cloud");
  }

  async deleteItem(collectionName, itemId) {
    if (!this.user || !this.db || !itemId) return;
    await deleteDoc(doc(this.db, "users", this.user.uid, collectionName, itemId));
  }
}

// Per-user IndexedDB Wallpaper Store (keyed by uid so wallpapers are ALSO individual per user!)
const WallpaperDB = {
  _open() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open("ChronoOSWallpapers", 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains("wallpapers")) {
          req.result.createObjectStore("wallpapers");
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  },
  async save(uid, dataUrl) {
    const db = await this._open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("wallpapers", "readwrite");
      tx.objectStore("wallpapers").put(dataUrl, `wp_${uid || "guest"}`);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  },
  async load(uid) {
    try {
      const db = await this._open();
      return await new Promise((resolve) => {
        const tx = db.transaction("wallpapers", "readonly");
        const req = tx.objectStore("wallpapers").get(`wp_${uid || "guest"}`);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch (_) {
      return null;
    }
  },
  async clear(uid) {
    try {
      const db = await this._open();
      const tx = db.transaction("wallpapers", "readwrite");
      tx.objectStore("wallpapers").delete(`wp_${uid || "guest"}`);
    } catch (_) {}
  }
};

window.CloudSync = new CloudSyncManager();
window.WallpaperDB = WallpaperDB;
window.dispatchEvent(new CustomEvent("cloudsync-ready"));
