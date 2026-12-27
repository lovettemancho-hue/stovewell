import { test, before, after } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails as no, assertSucceeds as yes } from '@firebase/rules-unit-testing';
import { doc, collection, getDoc, getDocs, setDoc, updateDoc, addDoc, serverTimestamp as now } from 'firebase/firestore';
let env, A, B, S, X; // customer A, customer B, shop owner, signed out
before(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-store', firestore: { rules: readFileSync('firestore.rules', 'utf8') } });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async c => { const d = c.firestore(); await setDoc(doc(d, 'admins/shop'), {}); await setDoc(doc(d, 'chats/bad'), { name: 'x', phone: '1', blocked: true }); });
  A = env.authenticatedContext('a').firestore(); B = env.authenticatedContext('b').firestore(); S = env.authenticatedContext('shop').firestore(); X = env.unauthenticatedContext().firestore();
});
after(() => env.cleanup());
const msg = (from, o = {}) => ({ from, text: 'hi', at: now(), ...o });
test('products: public read, owner-only write', async () => {
  const p = { name: 'Stove', price: 5, stock: 1 };
  await yes(setDoc(doc(S, 'products/p'), p)); await yes(getDoc(doc(X, 'products/p')));
  await no(setDoc(doc(A, 'products/q'), p)); await no(setDoc(doc(X, 'products/q'), p)); await no(setDoc(doc(S, 'products/q'), { ...p, price: -1 }));
});
test('nobody can make themselves an admin', async () => { await no(setDoc(doc(A, 'admins/a'), {})); await no(setDoc(doc(S, 'admins/a'), {})); await no(setDoc(doc(A, 'admins/a/devices/t'), {})); await yes(setDoc(doc(S, 'admins/shop/devices/t'), {})); });
test('chats: server fields closed to customers', async () => {
  const c = { name: 'Ann', phone: '555', createdAt: now() };
  await no(setDoc(doc(A, 'chats/a'), { ...c, unreadShop: 9 })); await no(setDoc(doc(B, 'chats/a'), c)); await no(setDoc(doc(X, 'chats/a'), c)); await yes(setDoc(doc(A, 'chats/a'), c));
  await no(updateDoc(doc(A, 'chats/a'), { blocked: false })); await no(updateDoc(doc(A, 'chats/a'), { last: 'x' })); await yes(updateDoc(doc(A, 'chats/a'), { unreadCustomer: 0 }));
  await no(getDoc(doc(B, 'chats/a'))); await no(getDocs(collection(A, 'chats'))); await yes(getDocs(collection(S, 'chats'))); await yes(updateDoc(doc(S, 'chats/a'), { unreadShop: 0 })); await yes(updateDoc(doc(S, 'chats/a'), { blocked: false }));
});
test('messages: private, no impersonation, no forged totals', async () => {
  const m = (d, id = 'a') => collection(d, 'chats', id, 'messages');
  await yes(addDoc(m(A), msg('customer', { items: [{ id: 'p', qty: 1 }] }))); await yes(addDoc(m(S), msg('shop')));
  await no(addDoc(m(A), msg('shop'))); await no(addDoc(m(B), msg('customer'))); await no(addDoc(m(A), msg('customer', { order: { total: 1 } }))); await no(addDoc(m(A), msg('customer', { text: 'x'.repeat(1001) })));
  await no(getDocs(m(B))); await no(getDocs(m(X))); await yes(getDocs(m(A))); await yes(getDocs(m(S)));
  await no(addDoc(collection(env.authenticatedContext('bad').firestore(), 'chats/bad/messages'), msg('customer')));
});
