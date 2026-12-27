import { D, live, SHOP0, $, esc, cash as money, bubble } from './data.js';
import { ART } from './samples.js';
let P = [], SHOP = { ...SHOP0 }, cat = 'All products', cart = {}, chat = null, chatId = null, offMsgs = null, top = 2500;
const cash = n => money(n, SHOP.currency), by = id => P.find(p => p.id === id);
const pic = p => p.photo ? `<img src="${esc(p.photo)}" alt="" loading="lazy">` : `<svg viewBox="0 0 200 180" aria-hidden="true">${Object.hasOwn(ART, p.art) ? ART[p.art] : ART.box}</svg>`;
try { cart = JSON.parse(localStorage.getItem('stovewell-cart')) || {}; } catch {}
const btn = p => `<button class="buy" data-add="${esc(p.id)}" ${p.stock > 0 ? '' : 'disabled'}>${p.stock > 0 ? 'Add to cart' : 'Out of stock'}</button>`;
$('demo').hidden = live;

function choices() {
  const on = [...$('fuels').querySelectorAll(':checked')].map(x => x.value);
  $('catRow').innerHTML = ['All products', ...new Set(P.map(p => p.cat))].map(c => `<button data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  $('fuels').innerHTML = '<legend>Fuel</legend>' + [...new Set(P.map(p => p.fuel).filter(Boolean))].map(f => `<label class="ck"><input type="checkbox" id="fuel-${esc(f)}" value="${esc(f)}" ${on.includes(f) ? 'checked' : ''}>${esc(f)}</label>`).join('');
  const m = Math.max(100, Math.ceil(Math.max(0, ...P.map(p => p.price)) / 50) * 50), all = +$('max').value >= top;
  $('max').max = m; if (all) $('max').value = m; top = m;
}
function list() {
  const q = $('q').value.toLowerCase().trim().split(/\s+/), fu = [...$('fuels').querySelectorAll(':checked')].map(x => x.value), s = $('sort').value;
  const r = P.filter(p => (cat === 'All products' || p.cat === cat) && q.every(w => [p.name, p.cat, p.fuel, p.text].join(' ').toLowerCase().includes(w)) && (!fu.length || fu.includes(p.fuel)) && (p.area || 0) >= +$('area').value && p.price <= +$('max').value && (!$('stock').checked || p.stock > 0));
  if (s !== 'f') r.sort((a, b) => s === 'lo' ? a.price - b.price : s === 'hi' ? b.price - a.price : (b.area || 0) - (a.area || 0));
  $('title').textContent = cat; $('n').textContent = r.length + (r.length === 1 ? ' result.' : ' results.'); $('maxT').textContent = cash(+$('max').value);
  const act = fu.length + (+$('area').value > 0) + (+$('max').value < top) + $('stock').checked; $('fBtn').textContent = act ? `Filters (${act})` : 'Filters';
  $('on').innerHTML = act ? fu.map(f => `<button class="plain" data-off="${esc(f)}" aria-label="Remove ${esc(f)} filter">Fuel: <strong>${esc(f)}</strong> ×</button>`).join('') + '<button class="plain all" data-all>Clear all</button>' : '';
  document.querySelectorAll('[data-cat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat));
  $('grid').innerHTML = r.map(p => `<article class="card"><button class="pic" data-open="${esc(p.id)}" aria-label="View ${esc(p.name)}">${pic(p)}${p.media?.some(m => m.type === 'video') ? '<span class="vid">Video</span>' : ''}</button><div><h3>${esc(p.name)}</h3><small>${p.area ? `${esc(p.fuel)}, heats up to ${esc(p.area)} m²` : esc(p.cat)}</small><span class="price">${esc(cash(p.price))}</span>${btn(p)}</div></article>`).join('') || `<p>${P.length ? 'Nothing matches. Clear a filter or try another word.' : 'No products yet.'}</p>`;
}
const inCart = () => Object.keys(cart).filter(i => by(i) && cart[i] > 0);
function drawCart() {
  const k = inCart(), n = k.reduce((a, i) => a + cart[i], 0);
  $('count').textContent = n; $('pay').hidden = !n; $('total').textContent = cash(k.reduce((a, i) => a + cart[i] * by(i).price, 0));
  $('lines').innerHTML = k.map(i => { const p = by(i); return `<div class="line">${pic(p).replace('<img', '<img width="70" height="70"')}<div><strong>${esc(p.name)}</strong><div class="qty"><button class="plain" data-q="${esc(i)}" data-d="-1" aria-label="One fewer ${esc(p.name)}">−</button><span>${cart[i]}</span><button class="plain" data-q="${esc(i)}" data-d="1" aria-label="One more ${esc(p.name)}" ${cart[i] >= p.stock ? 'disabled' : ''}>+</button></div></div><strong>${esc(cash(p.price * cart[i]))}</strong></div>`; }).join('') || '<p>Your cart is empty.</p>';
  try { localStorage.setItem('stovewell-cart', JSON.stringify(cart)); } catch {}
}
function change(i, d) { cart[i] = Math.max(0, Math.min((cart[i] || 0) + d, by(i).stock)); if (!cart[i]) delete cart[i]; drawCart(); }
/* Photos and videos in the product window */
let shown = null;
const thumbs = p => p.media?.length > 1 ? `<div id="thumbs">${p.media.map((m, i) => `<button data-view="${i}" aria-label="${m.type === 'video' ? 'Video' : 'Photo'} ${i + 1}">${m.type === 'image' || m.poster ? `<img src="${esc(m.poster || m.url)}" alt="">` : ''}${m.type === 'video' ? '<span class="vid">Video</span>' : ''}</button>`).join('')}</div>` : '';
async function view(i) {
  const p = shown, m = p.media[i], el = document.createElement(m.type === 'video' ? 'video' : 'img');
  document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === String(i)));
  if (m.type === 'video') { el.controls = el.playsInline = true; el.preload = 'none'; if (m.poster) el.poster = m.poster; else el.preload = 'metadata'; } else el.alt = p.name;
  try { el.src = await D.mediaUrl(m); } catch { return; }
  if (shown === p && $('pd').open) $('big').replaceChildren(el);
}
const toShop = () => $('shop').scrollIntoView();
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.cat) { cat = d.cat; list(); toShop(); }
  if (d.off) { $('fuel-' + d.off).checked = false; list(); }
  if ('all' in d) $('clear').click();
  if (d.add) { change(d.add, 1); $('pd').close(); if (!$('cd').open) $('cd').showModal(); }
  if (d.q) change(d.q, +d.d);
  if ('close' in d) b.closest('dialog').close();
  if (d.open) { const p = by(d.open); $('pt').textContent = p.name; $('pb').innerHTML = `<div><div class="pic" id="big">${pic(p)}</div>${thumbs(p)}</div><div><p class="price">${esc(cash(p.price))}</p><p>${esc(p.text)}</p><dl>${p.area ? `<dt>Fuel</dt><dd>${esc(p.fuel)}</dd><dt>Heats up to</dt><dd>${esc(p.area)} m²</dd>` : ''}<dt>In stock</dt><dd>${esc(p.stock)}</dd></dl>${btn(p)}</div>`; $('pd').showModal(); shown = p; if (p.media?.length) view(0); }
  if (d.view) view(+d.view);
});
$('pd').addEventListener('close', () => { $('big')?.replaceChildren(); });
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
$('cartBtn').onclick = () => $('cd').showModal();
$('fBtn').onclick = () => $('fBtn').setAttribute('aria-expanded', $('filters').classList.toggle('open'));
$('sf').onsubmit = e => { e.preventDefault(); toShop(); };
$('q').oninput = () => { cat = 'All products'; list(); };
$('filters').oninput = list; $('sort').onchange = list;
$('clear').onclick = () => { $('filters').querySelectorAll('[type=checkbox]').forEach(x => x.checked = false); $('area').value = 0; $('max').value = top; $('q').value = ''; list(); };

/* Orders: sent into the chat, or to WhatsApp. The server works out the prices. */
const waLink = t => 'https://wa.me/' + SHOP.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent(t);
$('co').onsubmit = async e => {
  e.preventDefault(); const k = inCart(), name = $('nm').value.trim(), phone = $('ph').value.trim(), ad = $('ad').value.trim();
  if (e.submitter?.id === 'wa') {
    const a = document.createElement('a'); a.target = '_blank'; a.rel = 'noopener';
    a.href = waLink(['New order', ...k.map(i => `${cart[i]} × ${by(i).name}: ${cash(cart[i] * by(i).price)}`), 'Total: ' + $('total').textContent, '', 'Name: ' + name, 'Phone: ' + phone, 'Address: ' + ad].join('\n')); a.click(); return;
  }
  const b = $('co').querySelector('.buy'); b.disabled = true;
  try {
    const id = await D.startChat({ name, phone });
    await D.send(id, 'customer', `Name: ${name}\nPhone: ${phone}\nDeliver to: ${ad}`.slice(0, 1000), k.map(i => ({ id: i, qty: cart[i] })));
    cart = {}; drawCart(); $('cd').close(); $('ad').value = ''; openChat(true);
  } catch { $('coNote').textContent = 'The order was not sent. Check your connection and try again.'; }
  b.disabled = false;
};

/* Chat with the shop */
function openChat(o) { $('chat').hidden = !o; $('chatBtn').setAttribute('aria-expanded', o); if (o) { seen(); $('log').scrollTop = 1e9; (chat ? $('cm') : $('hn')).focus(); } else $('chatBtn').focus(); }
function seen() { if (chat?.unreadCustomer && !$('chat').hidden && !document.hidden) D.markRead(chat.id, 'customer').catch(() => {}); }
addEventListener('visibilitychange', seen);
$('chatBtn').onclick = () => openChat($('chat').hidden); $('chatX').onclick = () => openChat(false);
$('chat').onkeydown = e => { if (e.key === 'Escape') openChat(false); };
$('hi').onsubmit = async e => {
  e.preventDefault(); const b = $('hi').querySelector('button'); b.disabled = true;
  try { const id = await D.startChat({ name: $('hn').value.trim(), phone: $('hp').value.trim() }); await D.send(id, 'customer', $('hm').value.trim()); $('hm').value = ''; }
  catch { $('hiNote').textContent = 'The message was not sent. Check your connection and try again.'; }
  b.disabled = false;
};
$('cf').onsubmit = async e => {
  e.preventDefault(); const t = $('cm').value.trim(); if (!t) return; $('cm').value = '';
  try { await D.send(chat.id, 'customer', t); } catch { $('cm').value = t; $('cNote').textContent = 'The message was not sent. Check your connection and try again.'; }
};
function onChat(c) {
  chat = c; $('hi').hidden = !!c; $('room').hidden = !c;
  const n = c?.unreadCustomer || 0; $('dot').hidden = !n; $('dot').textContent = n; seen();
  if (c?.id !== chatId) { offMsgs?.(); chatId = c?.id; offMsgs = c && D.messages(c.id, ms => { $('log').replaceChildren(...ms.flatMap(m => bubble(m, 'customer', SHOP.currency))); $('log').scrollTop = 1e9; }); }
}
const ids = ['q', 'nm', 'ph', 'ad', 'cm', 'hn', 'hp', 'hm'], hot = window.claude?.hot;
hot?.snapshot?.(() => ({ cat, v: ids.map(i => $(i).value) }));
const start = d => {
  if (d?.v) { ids.forEach((x, i) => $(x).value = d.v[i] || ''); cat = d.cat || cat; }
  D.settings(s => { SHOP = { ...SHOP0, ...s }; $('logo').textContent = $('fname').textContent = SHOP.name; if (live) document.title = SHOP.name; $('wa').hidden = $('waChat').hidden = !SHOP.whatsapp; $('waChat').href = SHOP.whatsapp ? waLink('Hello, I have a question.') : '#'; list(); drawCart(); });
  D.products(ps => { P = ps; if (cat !== 'All products' && !P.some(p => p.cat === cat)) cat = 'All products'; for (const i in cart) if (by(i)) cart[i] = Math.min(cart[i], by(i).stock); choices(); list(); drawCart(); });
  D.myChat(onChat);
};
hot?.ready ? hot.ready(start) : start(hot?.data);
