import { D, live, SHOP0, $, esc, cash as money, when, bubble } from './data.js';
import { ART } from './samples.js';
let P = [], C = [], SHOP = { ...SHOP0 }, tab = 'chats', open = null, offMsgs = null, edit = null, blob = null, del = null, ready = false, known = {}, tm;
const pic = p => p?.photo ? `<img class="th" src="${esc(p.photo)}" alt="">` : `<svg class="th" viewBox="0 0 200 180" aria-hidden="true">${p ? (Object.hasOwn(ART, p.art) ? ART[p.art] : ART.box) : ''}</svg>`;
const toast = t => { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(tm); tm = setTimeout(() => $('toast').hidden = true, 5000); };
const guard = async (b, f, fail) => { b.disabled = true; try { await f(); } catch (e) { fail(e); } b.disabled = false; };
function show(t) { tab = t; for (const s of ['chats', 'products', 'settings']) $(s).hidden = s !== t; document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === t)); if (t === 'chats') seen(); }
document.querySelector('nav').onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.tab); };

/* Chats */
const cur = () => C.find(c => c.id === open);
function seen() { if (cur()?.unreadShop && tab === 'chats' && !document.hidden) D.markRead(open, 'shop').catch(() => {}); }
addEventListener('visibilitychange', seen);
function drawChats() {
  $('list').innerHTML = C.map(c => `<button data-chat="${esc(c.id)}" aria-current="${c.id === open}"><strong>${esc(c.name)}</strong><span class="note">${esc(when(c.lastAt))}</span><span class="note">${esc(c.last)}</span>${c.unreadShop ? `<span class="dot">${esc(c.unreadShop)}</span>` : '<span></span>'}</button>`).join('') || '<p id="none" style="padding:24px 16px">No chats yet. Messages from customers appear here.</p>';
  const n = C.reduce((a, c) => a + (c.unreadShop || 0), 0); $('unread').hidden = !n; $('unread').textContent = n; document.title = (n ? `(${n}) ` : '') + 'Store admin';
  const c = cur(); $('room').hidden = !c; $('empty').hidden = !!c; $('chats').classList.toggle('open', !!c);
  if (c) { $('cName').textContent = c.name; $('cPhone').textContent = c.phone; $('cPhone').href = 'tel:' + String(c.phone).replace(/[^\d+]/g, ''); $('block').textContent = c.blocked ? 'Unblock' : 'Block'; }
}
function go(id) { open = id; offMsgs?.(); offMsgs = id && D.messages(id, ms => { $('log').replaceChildren(...ms.flatMap(m => bubble(m, 'shop', SHOP.currency))); $('log').scrollTop = 1e9; }); drawChats(); seen(); }
$('list').onclick = e => { const b = e.target.closest('button'); if (b) { $('toast').hidden = true; go(b.dataset.chat); $('reply').focus(); } };
$('back').onclick = () => go(null);
$('block').onclick = () => D.setBlocked(open, !cur().blocked).catch(() => toast('That did not save. Try again.'));
$('rf').onsubmit = async e => { e.preventDefault(); const t = $('reply').value.trim(); if (!t) return; $('reply').value = ''; try { await D.send(open, 'shop', t); } catch { $('reply').value = t; toast('The reply was not sent. Try again.'); } };
function onChats(cs) {
  C = cs; for (const c of C) { if (ready && (c.unreadShop || 0) > (known[c.id] || 0) && (c.id !== open || tab !== 'chats')) toast(`${c.name}: ${c.last}`); known[c.id] = c.unreadShop || 0; } ready = true;
  drawChats(); seen();
}

/* Products */
function drawProducts() { $('rows').innerHTML = P.map(p => `<div class="row">${pic(p)}<div><strong>${esc(p.name)}</strong><br>${esc(money(p.price, SHOP.currency))}, ${p.stock > 0 ? esc(p.stock) + ' in stock' : '<span style="color:var(--bad)">out of stock</span>'}</div><div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:end"><button class="plain" data-edit="${esc(p.id)}">Edit</button><button class="plain bad" data-del="${esc(p.id)}">Delete</button></div></div>`).join('') || '<p>No products yet. Add the first one with its photo.</p>'; }
const F = { fName: 'name', fPrice: 'price', fStock: 'stock', fCat: 'cat', fFuel: 'fuel', fArea: 'area', fText: 'text' };
function form(p) { edit = p?.id || null; blob = null; $('pf').reset(); $('pTitle').textContent = p ? 'Edit product' : 'Add product'; $('fNote').textContent = ''; if (p) for (const k in F) $(k).value = p[F[k]] ?? ''; $('prev').innerHTML = pic(p); $('pd').showModal(); }
$('add').onclick = () => form(null); $('cancel').onclick = () => $('pd').close();
$('rows').onclick = e => { const d = e.target.closest('button')?.dataset; if (d?.edit) form(P.find(p => p.id === d.edit)); if (d?.del) { del = d.del; $('dTitle').textContent = `Delete ${P.find(p => p.id === del).name}?`; $('dd').showModal(); } };
$('dNo').onclick = () => $('dd').close();
$('dYes').onclick = () => guard($('dYes'), async () => { await D.deleteProduct(del); $('dd').close(); toast('Product deleted.'); }, () => toast('That did not delete. Try again.'));
// Phone photos are large, so shrink them before upload.
$('fPhoto').onchange = async () => {
  const f = $('fPhoto').files[0]; blob = null; $('fNote').textContent = ''; if (!f) return;
  try {
    const b = await createImageBitmap(f), k = Math.min(1, D.photoSize / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
    blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .82)); $('prev').innerHTML = `<img class="th" alt="" src="${c.toDataURL('image/jpeg', .6)}">`;
  } catch { $('fPhoto').value = ''; $('fNote').textContent = 'This photo cannot be read. Use a JPG or PNG.'; }
};
$('pf').onsubmit = e => {
  e.preventDefault(); const v = {}; for (const k in F) v[F[k]] = ['fPrice', 'fStock', 'fArea'].includes(k) ? +$(k).value || 0 : $(k).value.trim();
  guard($('pf').querySelector('.buy'), async () => { await D.saveProduct(edit, v, blob); $('pd').close(); toast('Product saved.'); }, e => $('fNote').textContent = live ? 'The product was not saved. Check your connection and try again.' : e.message);
};

/* Settings and sign-in */
$('sf').onsubmit = e => { e.preventDefault(); guard($('sf').querySelector('.buy'), async () => { await D.saveSettings({ name: $('sName').value.trim(), currency: $('sCur').value, whatsapp: $('sWa').value.replace(/\D/g, '') }); toast('Settings saved.'); }, () => toast('That did not save. Try again.')); };
$('push').onclick = () => guard($('push'), async () => { await D.enablePush(); $('pNote').textContent = 'Notifications are on for this phone.'; }, e => $('pNote').textContent = e.message);
$('out').hidden = !live; $('out').onclick = async () => { await D.logout(); location.reload(); };
$('lf').onsubmit = e => { e.preventDefault(); guard($('lf').querySelector('.buy'), () => D.login($('le').value, $('lp').value), () => $('lNote').textContent = 'That email or password is not right.'); };
const ids = ['reply', 'sName', 'sCur', 'sWa'], hot = window.claude?.hot; let kept = null, on = false;
hot?.snapshot?.(() => ({ tab, open, v: ids.map(i => $(i).value) }));
const start = d => {
  kept = d?.v ? d : null;
  D.onAdmin(u => {
    $('gate').hidden = !!u; $('bar').hidden = !u;
    if (u === false) $('lNote').textContent = 'This account is not a store admin yet.';
    if (!u || on) return; on = true; show(kept?.tab || 'chats');
    D.settings(s => { SHOP = { ...SHOP0, ...s }; $('shopName').textContent = SHOP.name + ' admin' + (live ? '' : ' (demo)'); if (!$('sf').contains(document.activeElement)) { $('sName').value = SHOP.name; $('sCur').value = SHOP.currency; $('sWa').value = SHOP.whatsapp; } drawProducts(); });
    D.products(ps => { P = ps; drawProducts(); }); D.chats(onChats);
    const h = location.hash.match(/^#chat-([\w-]+)$/)?.[1]; if (h || kept?.open) go(h || kept.open); if (kept) $('reply').value = kept.v[0] || '';
  });
};
addEventListener('hashchange', () => { const h = location.hash.match(/^#chat-([\w-]+)$/)?.[1]; if (h && on) { show('chats'); go(h); } });
hot?.ready ? hot.ready(start) : start(hot?.data);
