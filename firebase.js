// Shared Firebase setup. These web config values are meant to be public;
// your data is protected by the rules in database.rules.json.
import { initializeApp, deleteApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut,
  onAuthStateChanged, updatePassword, reauthenticateWithCredential, EmailAuthProvider,
  setPersistence, inMemoryPersistence, browserSessionPersistence }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, get, set, update }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyA1hpbuXfHMtFZTW37e-lVpSQ67WXqvi4s",
  authDomain: "students-backup.firebaseapp.com",
  databaseURL: "https://students-backup-default-rtdb.firebaseio.com",
  projectId: "students-backup",
  storageBucket: "students-backup.firebasestorage.app",
  messagingSenderId: "554582938367",
  appId: "1:554582938367:web:186ab6dbb3a1198795b2ca"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
const db = getDatabase(app);
// Signed in only until the tab is closed (safer on shared college computers).
const ready = setPersistence(auth, browserSessionPersistence);

// Faculty type a code or email; if a code is entered, build an email behind the scenes.
const isEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
export const codeToEmail = value => {
  const trimmed = value.trim().toLowerCase();
  return trimmed.includes("@") ? trimmed : trimmed + "@faculty.example.com";
};
export const validCode = value => /^[a-z0-9_-]{3,30}$/i.test(value.trim()) || isEmail(value);
// Database keys cannot contain . # $ [ ] /
export const safeKey = text => String(text).trim().replace(/[.#$\[\]\/]/g, "-");

export const read = async path => (await get(ref(db, "portal/" + path))).val();
export const write = (path, value) => set(ref(db, "portal/" + path), value);
export const patch = values => update(ref(db, "portal"), values);

export async function login(code, password) {
  await ready;
  return signInWithEmailAndPassword(auth, codeToEmail(code), password);
}
export async function logout(to) {
  await signOut(auth);
  location.replace(typeof to === "string" ? to : "index.html");
}
export const watchUser = callback => onAuthStateChanged(auth, callback);

export async function roleOf(uid) {
  if (await read("admins/" + uid)) return { role: "admin" };
  const profile = await read("faculty/" + uid);
  if (profile && profile.active) return { role: "faculty", profile };
  return { role: "none" };
}

// Creates a login without signing the admin out, by using a second app instance.
export async function createLogin(code, password) {
  const helper = initializeApp(firebaseConfig, "creator-" + Date.now());
  const helperAuth = getAuth(helper);
  try {
    await setPersistence(helperAuth, inMemoryPersistence);
    const result = await createUserWithEmailAndPassword(helperAuth, codeToEmail(code), password);
    await signOut(helperAuth);
    return result.user.uid;
  } finally {
    await deleteApp(helper);
  }
}

export async function changePassword(oldPassword, newPassword) {
  const user = auth.currentUser;
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, oldPassword));
  await updatePassword(user, newPassword);
}
