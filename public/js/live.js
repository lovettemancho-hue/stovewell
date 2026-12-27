// Firebase backend. Prices in orders, unread counts and notifications are written by functions/index.js.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAuth, connectAuthEmulator, signInAnonymously, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { getFirestore, connectFirestoreEmulator, collection, doc, onSnapshot, getDoc, setDoc, addDoc, updateDoc, deleteDoc, query, orderBy, limitToLast, limit, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
const cfg = window.STORE_CONFIG;
// The admin page signs in separately, so the owner can also browse the store as a customer.
const app = document.documentElement.dataset.admin ? initializeApp(cfg.firebase, 'admin') : initializeApp(cfg.firebase);
const auth = getAuth(app), db = getFirestore(app);
if (cfg.emulators) { connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); connectFirestoreEmulator(db, '127.0.0.1', 8080); }
const row = d => { const v = d.data({ serverTimestamps: 'estimate' }); for (const k of ['at', 'lastAt', 'createdAt']) if (v[k]?.toMillis) v[k] = v[k].toMillis(); return { ...v, id: d.id }; };
const list = (q, cb) => onSnapshot(q, s => cb(s.docs.map(row)), e => console.error(e.code));
export const products = cb => list(query(collection(db, 'products'), orderBy('createdAt', 'desc')), cb);
export const settings = cb => onSnapshot(doc(db, 'settings/shop'), d => cb(d.data() || {}), e => console.error(e.code));
export const chats = cb => list(query(collection(db, 'chats'), orderBy('lastAt', 'desc'), limit(200)), cb);
export const messages = (id, cb) => list(query(collection(db, 'chats', id, 'messages'), orderBy('at'), limitToLast(200)), cb);
export function myChat(cb) {
  let off = () => {};
  return onAuthStateChanged(auth, u => { off(); off = u ? onSnapshot(doc(db, 'chats', u.uid), d => cb(d.exists() ? row(d) : null), () => cb(null)) : () => {}; if (!u) cb(null); });
}
export async function startChat({ name, phone }) {
  await auth.authStateReady();
  const u = auth.currentUser || (await signInAnonymously(auth)).user, r = doc(db, 'chats', u.uid);
  if (!(await getDoc(r)).exists()) await setDoc(r, { name, phone, createdAt: serverTimestamp() });
  return u.uid;
}
export const send = (id, from, text, items) => addDoc(collection(db, 'chats', id, 'messages'), { from, text, at: serverTimestamp(), ...(items && { items }) });
export const markRead = (id, who) => updateDoc(doc(db, 'chats', id), { [who === 'shop' ? 'unreadShop' : 'unreadCustomer']: 0 });
export const setBlocked = (id, blocked) => updateDoc(doc(db, 'chats', id), { blocked });
export async function saveProduct(id, data, blob) {
  const r = id ? doc(db, 'products', id) : doc(collection(db, 'products')), v = { ...data };
  if (blob) {
    const S = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-storage.js'), st = S.getStorage(app);
    if (cfg.emulators) S.connectStorageEmulator(st, '127.0.0.1', 9199);
    const f = S.ref(st, `products/${r.id}/${Date.now()}.jpg`);
    await S.uploadBytes(f, blob, { contentType: 'image/jpeg', cacheControl: 'public,max-age=31536000' });
    v.photo = await S.getDownloadURL(f);
  }
  if (id) await updateDoc(r, v); else await setDoc(r, { ...v, createdAt: serverTimestamp() });
}
export const deleteProduct = id => deleteDoc(doc(db, 'products', id));
export const saveSettings = v => setDoc(doc(db, 'settings/shop'), v, { merge: true });
// cb gets the user when they are an admin, false when signed in without admin rights, null when signed out.
export const onAdmin = cb => onAuthStateChanged(auth, async u => { if (!u) return cb(null); try { cb((await getDoc(doc(db, 'admins', u.uid))).exists() ? u : false); } catch { cb(false); } });
export const login = (e, p) => signInWithEmailAndPassword(auth, e, p);
export const logout = () => signOut(auth);
export const photoSize = 1200;
export async function enablePush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) throw new Error('On iPhone, first use Share, then Add to Home Screen, and open the admin app from there.');
  if (await Notification.requestPermission() !== 'granted') throw new Error('Notifications are blocked. Allow them for this site in your phone settings.');
  await navigator.serviceWorker.register('admin-sw.js');
  const reg = await navigator.serviceWorker.ready;
  const M = await import('https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging.js');
  const token = await M.getToken(M.getMessaging(app), { vapidKey: cfg.vapidKey, serviceWorkerRegistration: reg });
  await setDoc(doc(db, 'admins', auth.currentUser.uid, 'devices', token), { at: serverTimestamp(), device: navigator.userAgent.slice(0, 200) });
}
