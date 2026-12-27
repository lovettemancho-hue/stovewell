export const live = !!window.STORE_CONFIG?.firebase?.projectId;
export const D = await import(live ? './live.js' : './demo.js');
export const SHOP0 = { name: 'Stovewell', currency: 'USD', whatsapp: '' };
export const $ = id => document.getElementById(id);
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const cash = (n, currency) => {
  try { return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n || 0); }
  catch { return (n || 0) + ' ' + currency; }
};
export const when = ms => { const d = new Date(ms); return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString([], { day: 'numeric', month: 'short' }); };
// One chat message as DOM. Text is always set as text, never as HTML.
export function bubble(m, mine, currency) {
  const out = [];
  if (m.text) { const p = document.createElement('p'); p.textContent = m.text; if (m.from === mine) p.className = 'me'; out.push(p); }
  if (m.order) {
    const d = document.createElement('div'); d.className = 'ord';
    d.innerHTML = m.order.lines.map(l => `<div><span>${esc(l.qty)} × ${esc(l.name)}</span><b>${esc(cash(l.price * l.qty, currency))}</b></div>`).join('') + `<div><b>Total</b><b>${esc(cash(m.order.total, currency))}</b></div>`;
    out.push(d);
  }
  return out;
}
