// Demo backend: same functions as live.js, saved in this browser only.
import { SAMPLES } from './samples.js';
const KEY = 'stovewell-demo-1', subs = new Set();
let mem = null;
const seed = () => ({
  products: SAMPLES.map(p => ({ ...p })), settings: {},
  chats: [{ id: 'sample', name: 'Sample customer', phone: '555 0142', last: 'Do you deliver the pot-belly stove?', lastAt: Date.now() - 36e5, unreadShop: 1 }],
  msgs: { sample: [{ id: 'm1', from: 'customer', text: 'Do you deliver the pot-belly stove?', at: Date.now() - 36e5 }] }
});
const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v?.products) return v; } catch {} return mem ||= seed(); };
const save = s => { mem = s; let ok = true; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { ok = false; } subs.forEach(f => f()); return ok; };
addEventListener('storage', e => { if (e.key === KEY) subs.forEach(f => f()); });
const watch = (get, cb) => { const f = () => cb(get(load())); subs.add(f); queueMicrotask(f); return () => subs.delete(f); };
export const products = cb => watch(s => s.products, cb);
export const settings = cb => watch(s => s.settings, cb);
export const chats = cb => watch(s => [...s.chats].sort((a, b) => b.lastAt - a.lastAt), cb);
export const messages = (id, cb) => watch(s => s.msgs[id] || [], cb);
export const myChat = cb => watch(s => s.chats.find(c => c.id === 'me') || null, cb);
export async function startChat({ name, phone }) { const s = load(); if (!s.chats.some(c => c.id === 'me')) { s.chats.push({ id: 'me', name, phone, last: '', lastAt: Date.now(), unreadShop: 0 }); s.msgs.me = []; save(s); } return 'me'; }
export async function send(id, from, text, items) {
  const s = load(), c = s.chats.find(c => c.id === id), m = { id: 'm' + Date.now() + Math.random(), from, text, at: Date.now() };
  if (from === 'customer' && c.blocked) throw new Error('blocked');
  if (items) { const lines = items.map(i => { const p = s.products.find(p => p.id === i.id); return p && { name: p.name, price: p.price, qty: i.qty }; }).filter(Boolean); m.order = { lines, total: lines.reduce((a, l) => a + l.price * l.qty, 0) }; }
  s.msgs[id].push(m); c.last = items ? 'New order' : text; c.lastAt = m.at;
  const k = from === 'customer' ? 'unreadShop' : 'unreadCustomer'; c[k] = (c[k] || 0) + 1; save(s);
}
export async function markRead(id, who) { const s = load(), c = s.chats.find(c => c.id === id), k = who === 'shop' ? 'unreadShop' : 'unreadCustomer'; if (c?.[k]) { c[k] = 0; save(s); } }
export async function setBlocked(id, v) { const s = load(); s.chats.find(c => c.id === id).blocked = v; save(s); }
const idb = (mode, f) => new Promise((ok, no) => { const o = indexedDB.open('stovewell-demo', 1); o.onupgradeneeded = () => o.result.createObjectStore('v'); o.onerror = () => no(o.error); o.onsuccess = () => { const q = f(o.result.transaction('v', mode).objectStore('v')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }; });
const dataUrl = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
export async function saveProduct(id, data, media, progress) {
  const out = []; let n = 0;
  for (const m of media) {
    if (!m.blob) out.push({ type: m.type, url: m.url, poster: m.poster || '' });
    else if (m.type === 'image') out.push({ type: 'image', url: await dataUrl(m.blob), poster: '' });
    else { const k = 'v' + Date.now() + n; await idb('readwrite', s => s.put(m.blob, k)); out.push({ type: 'video', url: k, poster: m.posterBlob ? await dataUrl(m.posterBlob) : '' }); }
    progress(++n / media.length);
  }
  const s = load(), old = s.products.find(p => p.id === id), p = { ...old, ...data, id: id || 'p' + Date.now(), media: out, photo: out.find(m => m.type === 'image')?.url || out.find(m => m.poster)?.poster || '' }, before = JSON.stringify(s);
  if (old) s.products[s.products.indexOf(old)] = p; else s.products.unshift(p);
  if (!save(s)) { save(JSON.parse(before)); throw new Error('This browser has no room left for demo photos. Remove a few and try again.'); }
}
export async function deleteProduct(id) { const s = load(), p = s.products.find(p => p.id === id); s.products = s.products.filter(p => p.id !== id); save(s); for (const m of p?.media || []) if (m.type === 'video') idb('readwrite', s => s.delete(m.url)).catch(() => {}); }
export const mediaUrl = async m => m.type === 'video' ? URL.createObjectURL(await idb('readonly', s => s.get(m.url))) : m.url;
export async function saveSettings(v) { const s = load(); s.settings = { ...s.settings, ...v }; save(s); }
export const onAdmin = cb => { cb({ email: 'demo' }); };
export const login = async () => {}, logout = async () => {};
export const photoSize = 600;
export async function enablePush() { throw new Error('Phone notifications start working once the site is hosted with Firebase.'); }
