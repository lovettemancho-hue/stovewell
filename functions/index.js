const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { setGlobalOptions } = require('firebase-functions/v2');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue, Timestamp } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');
initializeApp();
setGlobalOptions({ region: 'us-central1', maxInstances: 3 }); // caps the cost of a spam burst
const db = getFirestore();
const PER_MINUTE = 20; // a customer who sends more than this is blocked; the owner can unblock

// Every new chat message: price the order, update the inbox, notify the owner's phones.
exports.onMessage = onDocumentCreated('chats/{chat}/messages/{msg}', async event => {
  const m = event.data.data(), ref = db.doc('chats/' + event.params.chat), now = m.at || Timestamp.now();
  const base = { last: m.text.slice(0, 120), lastAt: now };
  if (m.from === 'shop') return ref.update({ ...base, unreadCustomer: FieldValue.increment(1) });

  if (Array.isArray(m.items) && m.items.length) {
    const lines = [];
    for (const i of m.items.slice(0, 30)) {
      const qty = Math.floor(Number(i?.qty));
      if (typeof i?.id !== 'string' || !/^[\w-]{1,60}$/.test(i.id) || !(qty > 0 && qty < 1000)) continue;
      const p = (await db.doc('products/' + i.id).get()).data();
      if (p) lines.push({ name: p.name, price: p.price, qty });
    }
    if (lines.length) { await event.data.ref.update({ order: { lines, total: lines.reduce((a, l) => a + l.price * l.qty, 0) } }); base.last = 'New order'; }
  }
  const recent = await ref.collection('messages').where('at', '>', Timestamp.fromMillis(Date.now() - 60000)).count().get();
  if (recent.data().count > PER_MINUTE) return ref.update({ ...base, unreadShop: FieldValue.increment(1), blocked: true });
  await ref.update({ ...base, unreadShop: FieldValue.increment(1) });

  const devices = (await db.collectionGroup('devices').get()).docs;
  if (!devices.length) return;
  const name = (await ref.get()).data().name;
  const res = await getMessaging().sendEachForMulticast({ tokens: devices.map(d => d.id), data: { title: name, body: base.last, chat: event.params.chat }, webpush: { headers: { Urgency: 'high', TTL: '86400' } } });
  await Promise.all(res.responses.map((r, i) => ['messaging/registration-token-not-registered', 'messaging/invalid-registration-token'].includes(r.error?.code) ? devices[i].ref.delete() : null));
});
