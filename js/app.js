/* =====================================================================
   LILA RIDGE SHOP — app.js (plain JS, no build step, no paid services)
   ===================================================================== */

/* ---------- CONFIG: edit these ---------- */
// Paste your Paystack PUBLIC key (starts with pk_live_...). It is safe to expose; never paste the SECRET key here.
const PAYSTACK_PUBLIC_KEY = 'pk_live_ac43a76e999b4f184de0de39979ba791a3ec7b11';
// Used while the key above is still the placeholder: checkout button links to the existing Paystack storefront.
const FALLBACK_STORE_URL = 'https://paystack.shop/lilaridge';
// First-order discount codes (percent off the PRODUCT subtotal, not shipping). Applied in the browser only, so it is not tamper-proof.
const DISCOUNTS = { FIRST10: { pct: 10, label: '10% off' } };
const OWNER_EMAIL = 'praiseamos389@gmail.com';
// Rate used to turn USD shipping surcharges into the NGN amount actually charged.
// Same rate used for the NGN product prices in catalog-plan.csv (CBN official, 22 Oct 2026).
const NGN_PER_USD_CHARGE = 1343.40;
// Free, no-key live rates. Falls back to the table below if offline / blocked.
const RATE_API = 'https://open.er-api.com/v6/latest/USD';
// Fallback USD->X rates. Source: open.er-api.com/v6/latest/USD, "time_last_update_utc": Thu, 22 Oct 2026 00:02:31 +0000
const FALLBACK_RATES = { USD: 1, NGN: 1334.42, EUR: 0.8903, GBP: 0.7467, JPY: 158.10 };
/* ---------------------------------------- */

const P = window.LR_PRODUCTS || [];
const CATS = [
  { id: 'tops', name: 'Tops', img: 'p30-lilac' },
  { id: 'bottoms', name: 'Pants & Skirts', img: 'p08-blue' },
  { id: 'dresses', name: 'Dresses', img: 'p09-pink' },
  { id: 'bags', name: 'Bags', img: 'p11-natural' },
  { id: 'accessories', name: 'Accessories', img: 'p18-pink' },
  { id: 'home', name: 'Home & Living', img: 'p19-blush' },
  { id: 'stickers', name: 'Stickers', img: 'p25-sticker' },
];
const CHIPS = [['women', 'Women'], ['men', 'Men'], ['kids', 'Kids'], ['student', 'Student'], ['travel', 'Travel'], ['home', 'Home'], ['accessories', 'Accessories'], ['unique', 'Something different']];
const SECTIONS = [
  { id: 'new', name: 'New in', img: 'p54-sky', f: p => !!p.isNew },
  { id: 'women', name: 'Women', img: 'p09-red', f: p => (p.aud || []).includes('women') },
  { id: 'men', name: 'Men', img: 'p26-sand', f: p => (p.aud || []).includes('men') },
  { id: 'kids', name: 'Kids', img: 'p28-pink', f: p => (p.aud || []).includes('kids') },
  { id: 'student', name: 'Student', img: 'p44-cream', f: p => (p.sec || []).includes('student') },
  { id: 'travel', name: 'Travel', img: 'p41-cream', f: p => (p.sec || []).includes('travel') },
  { id: 'unisex', name: 'Unisex', img: 'p27-sand', f: p => (p.aud || []).includes('unisex') && p.category !== 'home' },
  { id: 'home', name: 'Home & Living', img: 'p19-blush', f: p => p.category === 'home' },
  { id: 'accessories', name: 'Accessories', img: 'p18-pink', f: p => ['bags', 'accessories', 'stickers'].includes(p.category) },
  { id: 'unique', name: 'Something Different', img: 'p31-lilac', f: p => !!p.unique },
];
const CREAM_DARK = ['p01', 'p05', 'p09', 'p11']; // these black items use the cream print
const V5 = ['p01','p09','p13','p18','p18-pink','p18-stone','p21-clear','p27-grey','p27-pink','p27-sand'];
const V7 = ['p05','p11','p11-natural','p12-pink','p13','p14-cream','p14-lilac','p14-pink','p14-white','p15-silver','p16-cream','p16-pink','p16-sage','p17-white','p18','p18-pink','p18-stone','p19-blush','p19-sage','p19-white','p20-pink','p21-clear','p22-cream','p23-blue','p24-pink','p25-sticker','p29-carolina','p29-pink','p31-lilac','p32-badge','p33-holo','p34-cream','p35-clear','p36-gold','p37-silver','p38-pink','p39-silver'];
const V9 = ['p40-blush','p41-cream','p42-cream','p43-white','p44-cream','p45-cream','p46-blush','p47-white','p48-rust','p49-black'];
const V10 = ['p01-white','p01-pink','p01-blue','p01-black','p02-white','p02-cream','p02-rose','p03-lilac','p03-mint','p03-white','p04-pink','p05-pink','p05-sage','p05-black','p06-grey','p07-beige','p08-blue','p09-red','p09-pink','p09-black','p10-lilac','p26-sand','p26-blue','p26-navy','p27-pink','p27-sand','p27-grey','p28-pink','p28-blue','p28-white','p29-pink','p29-carolina','p30-lilac','p30-cream','p30-sage'];
const V12 = ['p50-sky','p51-sky','p52-sky','p53-sky','p54-sky','p55-sky','p05-black','p05-pink','p05-sage'];
const B13 = ['p01-black','p01-blue','p01-pink','p01-white','p02-cream','p02-rose','p02-white','p03-lilac','p03-mint','p03-white','p04-pink','p06-grey','p07-beige','p08-blue','p09-black','p09-pink','p09-red','p10-lilac','p12-pink','p14-cream','p14-lilac','p14-pink','p14-white','p19-blush','p19-sage','p19-white','p20-pink','p26-blue','p26-navy','p26-sand','p27-grey','p27-pink','p27-sand','p28-blue','p28-pink','p28-white','p29-carolina','p29-pink','p30-cream','p30-lilac','p30-sage','p36-gold','p37-silver','p40-blush','p41-cream','p42-cream','p43-white','p46-blush','p48-rust','p50-sky','p52-sky','p53-sky','p54-sky','p55-sky'];
const C14 = ['p01-black','p01-blue','p01-pink','p01-white','p02-cream','p02-rose','p02-white','p03-lilac','p03-mint','p03-white','p04-pink','p05-black','p05-pink','p05-sage','p06-grey','p07-beige','p08-blue','p09-black','p09-pink','p09-red','p10-lilac','p11','p11-natural','p12-pink','p13','p14-cream','p14-lilac','p14-pink','p14-white','p15-silver','p16-cream','p16-pink','p16-sage','p17-white','p18','p18-pink','p18-stone','p19-blush','p19-sage','p19-white','p20-pink','p21-clear','p22-cream','p23-blue','p24-pink','p25-sticker','p26-blue','p26-navy','p26-sand','p27-grey','p27-pink','p27-sand','p28-blue','p28-pink','p28-white','p29-carolina','p29-pink','p30-cream','p30-lilac','p30-sage','p31-lilac','p32-badge','p33-holo','p34-cream','p35-clear','p36-gold','p37-silver','p38-pink','p39-silver','p40-blush','p41-cream','p42-cream','p43-white','p44-cream','p45-cream','p46-blush','p47-white','p48-rust','p49-black','p50-sky','p51-sky','p52-sky','p53-sky','p54-sky','p55-sky'];
const HS = ['p01-black','p01-blue','p01-pink','p01-white','p02-cream','p02-rose','p02-white','p03-lilac','p03-mint','p03-white','p04-pink','p05-black','p05-pink','p05-sage','p06-grey','p07-beige','p08-blue','p09-black','p09-pink','p09-red','p10-lilac','p26-blue','p26-navy','p26-sand','p27-grey','p27-pink','p27-sand','p28-blue','p28-pink','p28-white','p29-carolina','p29-pink','p30-cream','p30-lilac','p30-sage','p50-sky','p52-sky','p54-sky','p11','p11-natural','p13','p15-silver','p16-cream','p16-pink','p16-sage','p18','p18-pink','p18-stone','p36-gold','p37-silver','p41-cream','p44-cream','p46-blush','p48-rust','p49-black','p51-sky','p53-sky','p55-sky'];
const C15 = ['p14-cream','p14-lilac','p14-pink','p14-white','p19-blush','p19-sage','p19-white','p20-pink','p21-clear','p24-pink','p31-lilac','p33-holo','p38-pink']; // 2026-11-27 re-shot logo composites
const msm = st => `images/products/${st}-m-sm-${V12.includes(st) ? 'v12' : V10.includes(st) ? 'v10' : V9.includes(st) ? 'v9' : V7.includes(st) ? 'v7' : V5.includes(st) ? 'v5' : 'v4'}${HS.includes(st) ? '-hs' : C15.includes(st) ? '-c15' : C14.includes(st) ? '-c14' : B13.includes(st) ? '-b13' : ''}.webp`;
const LOGO_FOR = { main: ['p01','p02','p09','p10','p13','p20','p26','p28','p31','p33','p36','p38'], stacked: ['p03','p04','p11','p21','p27','p30','p35'], badge: ['p18','p19','p24','p25','p29','p32'] };
const wish = { get: () => { try { return JSON.parse(localStorage.getItem('lr_wish') || '[]'); } catch (e) { return []; } }, set: a => { try { localStorage.setItem('lr_wish', JSON.stringify(a)); } catch (e) {} } };
const HEART = '<svg class="lucide" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/></svg>';
const logoOf = id => Object.keys(LOGO_FOR).find(k => LOGO_FOR[k].includes(id)) || 'monogram';
const CUR = {
  USD: { sym: '$', dp: 2, step: 0 }, EUR: { sym: '€', dp: 2, step: 0 }, GBP: { sym: '£', dp: 2, step: 0 },
  JPY: { sym: '¥', dp: 0, step: 10 }, NGN: { sym: '₦', dp: 0, step: 100 },
};
const REGIONS = {
  US: { name: 'United States', col: 'US', eta: '2–8 business days' },
  UK: { name: 'United Kingdom', col: 'UK', eta: '5–15 business days' },
  EU: { name: 'European Union', col: 'ROW', eta: '7–20 business days' },
  NG: { name: 'Nigeria', col: 'ROW', eta: '10–30 business days' },
  ROW: { name: 'Rest of world', col: 'ROW', eta: '10–30 business days' },
};
const EU_CC = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' ');
const EURO_CC = 'AT BE HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES'.split(' ');
const COUNTRIES = ('US GB NG AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE ' +
  'AE AG AR AU BB BR BS BW CA CH CI CL CM CN CO CR DO DZ EC EG ET GH GM GT HK ID IL IN IS JM JP KE KR KW LB LK LR MA MU MW MX MY MZ NA NO NZ OM PE PH PK PR QA RS RW SA SG SL SN TH TN TR TT TW TZ UA UG UY VN ZA ZM ZW').split(' ');
const regionOfCountry = cc => cc === 'US' ? 'US' : cc === 'GB' ? 'UK' : cc === 'NG' ? 'NG' : EU_CC.includes(cc) ? 'EU' : 'ROW';

/* ---------- state ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
let cart = store.get('lr_cart', []);
let promo = store.get('lr_promo', ''); if (!DISCOUNTS[promo]) promo = '';
let promoMsg = '';
let rates = { ...FALLBACK_RATES };
let rateSource = 'fallback table (22 Oct 2026)';
let currency = store.get('lr_currency', null) || 'NGN';
let region = store.get('lr_region', null) || ({ NGN: 'NG', GBP: 'UK', EUR: 'EU', USD: 'US' }[currency] || 'NG');

function detectCurrency() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Africa/Lagos') return 'NGN';
    if (tz === 'Europe/London' || tz === 'Europe/Belfast') return 'GBP';
    if (tz === 'Asia/Tokyo') return 'JPY';
    const euroTZ = ['Europe/Paris','Europe/Berlin','Europe/Madrid','Europe/Rome','Europe/Amsterdam','Europe/Brussels','Europe/Vienna','Europe/Dublin','Europe/Lisbon','Europe/Helsinki','Europe/Athens','Europe/Luxembourg','Europe/Malta','Europe/Bratislava','Europe/Ljubljana','Europe/Tallinn','Europe/Riga','Europe/Vilnius','Europe/Zagreb','Asia/Nicosia','Asia/Famagusta','Europe/Monaco','Europe/San_Marino','Europe/Vatican','Europe/Andorra','Europe/Busingen','Atlantic/Canary','Atlantic/Madeira','Atlantic/Azores','Africa/Ceuta'];
    if (euroTZ.includes(tz)) return 'EUR';
  } catch {}
  const langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en-US']);
  for (const l of langs) {
    const m = String(l).match(/[-_]([A-Za-z]{2})\b/); if (!m) continue;
    const cc = m[1].toUpperCase();
    if (cc === 'NG') return 'NGN'; if (cc === 'GB') return 'GBP'; if (cc === 'JP') return 'JPY'; if (EURO_CC.includes(cc)) return 'EUR';
    return 'USD';
  }
  if (langs.some(l => /^ja/i.test(l))) return 'JPY';
  return 'USD';
}

async function loadRates() {
  const cached = store.get('lr_rates', null);
  if (cached && Date.now() - cached.t < 6 * 3600e3) { applyRates(cached.r, cached.src); return; }
  try {
    const res = await fetch(RATE_API, { cache: 'no-store' });
    const d = await res.json();
    if (d && d.result === 'success' && d.rates && d.rates.NGN && d.rates.EUR && d.rates.GBP && d.rates.JPY) {
      const r = { USD: 1, NGN: d.rates.NGN, EUR: d.rates.EUR, GBP: d.rates.GBP, JPY: d.rates.JPY };
      const src = 'open.er-api.com · ' + (d.time_last_update_utc || '').replace(/ \+0000$/, ' UTC');
      store.set('lr_rates', { t: Date.now(), r, src }); applyRates(r, src);
    }
  } catch (e) { /* keep fallback */ }
}
function applyRates(r, src) { rates = { ...FALLBACK_RATES, ...r }; rateSource = src; render(); }

/* ---------- money ---------- */
function roundTo(v, c) { const s = CUR[c].step; if (s) return Math.round(v / s) * s; const f = 10 ** CUR[c].dp; return Math.round(v * f) / f; }
function fmt(v, c = currency) {
  const n = Number(v).toLocaleString('en-US', { minimumFractionDigits: CUR[c].dp, maximumFractionDigits: CUR[c].dp });
  return CUR[c].sym + n;
}
// Product price in the selected currency. NGN uses the exact NGN price that will be charged.
function priceIn(p, c = currency) { return c === 'NGN' ? p.priceNGN : c === 'USD' ? p.priceUSD : roundTo(p.priceUSD * rates[c], c); }
// Per-unit shipping surcharge on top of the price (US first-item shipping is already included in the price).
function surchargeUSD(p, reg) {
  const col = REGIONS[reg].col; const v = p.ship[col];
  if (col === 'US') return 0; if (v == null) return null;
  return Math.max(0, Math.round((v - p.ship.US) * 100) / 100);
}
function surchargeNGN(p, reg) { const u = surchargeUSD(p, reg); return u == null ? null : Math.round(u * NGN_PER_USD_CHARGE / 100) * 100; }
// UK print partner (Printify UK provider, see products.js ukFulfilment) for this item, if it covers the chosen colour/size.
function ukFul(p, o = {}) {
  const u = p.ukFulfilment; if (!u || !u.active) return null;
  const nc = u.notCovered || [];
  if (o.Colour && (nc.includes(o.Colour) || (o.Size && nc.includes(o.Colour + '/' + o.Size)))) return null;
  return u;
}
// Real per-item shipping estimate for the region (UK items printed by a UK partner use that printer's promise).
const itemEta = (p, o, reg) => { const u = reg === 'UK' ? ukFul(p, o) : null; return u ? u.eta : REGIONS[reg].eta; };
function ukEtaText(p, o) {
  const u = ukFul(p, o);
  if (u) return u.providerCountry === 'GB' ? `Printed in the UK for UK orders. Estimated delivery ${u.eta} after printing.` : `Estimated UK delivery ${u.eta} after printing.`;
  return `${o.Size ? 'This colour and size ships' : 'This colour ships'} to the UK from our US print partner: estimated ${REGIONS.UK.eta}.`;
}
function surchargeIn(p, reg, c = currency) {
  const u = surchargeUSD(p, reg); if (u == null) return null;
  return c === 'NGN' ? surchargeNGN(p, reg) : c === 'USD' ? u : roundTo(u * rates[c], c);
}
const showPrice = p => fmt(priceIn(p)) + (currency !== 'NGN' ? '' : '');

/* ---------- cart ---------- */
const byId = id => P.find(p => p.id === id);
const keyOf = (id, opts) => id + '|' + JSON.stringify(opts || {});
function saveCart() { store.set('lr_cart', cart); updateCount(); }
function addToCart(id, opts, qty = 1) {
  const k = keyOf(id, opts); const ex = cart.find(i => i.k === k);
  if (ex) ex.qty = Math.min(20, ex.qty + qty); else cart.push({ k, id, opts: opts || {}, qty });
  saveCart(); toast('Added to cart'); renderDrawer();
}
function setQty(k, q) { const i = cart.find(x => x.k === k); if (!i) return; i.qty = Math.max(0, Math.min(20, q)); cart = cart.filter(x => x.qty > 0); saveCart(); render(); renderDrawer(); }
function totals(reg = region) {
  let subNGN = 0, shipNGN = 0, sub = 0, ship = 0, blocked = [];
  for (const i of cart) {
    const p = byId(i.id); if (!p) continue;
    subNGN += p.priceNGN * i.qty; sub += priceIn(p) * i.qty;
    const sN = surchargeNGN(p, reg);
    if (sN == null) { blocked.push(p); continue; }
    shipNGN += sN * i.qty; ship += surchargeIn(p, reg) * i.qty;
  }
  const pct = promo && DISCOUNTS[promo] ? DISCOUNTS[promo].pct : 0;
  const discNGN = Math.round(subNGN * pct / 100);               // whole naira, on products only
  const disc = !pct ? 0 : currency === 'NGN' ? discNGN : Math.min(roundTo(sub * pct / 100, currency), roundTo(sub, currency));
  return { subNGN, shipNGN, discNGN, disc, promo: pct ? promo : '', totalNGN: subNGN + shipNGN - discNGN, sub: roundTo(sub, currency), ship: roundTo(ship, currency), total: currency === 'NGN' ? subNGN + shipNGN - discNGN : roundTo(sub + ship - disc, currency), blocked, count: cart.reduce((a, i) => a + i.qty, 0) };
}
function updateCount() { const n = cart.reduce((a, i) => a + i.qty, 0); for (const id of ['cartCount', 'cartCount2']) { const el = document.getElementById(id); if (el) { el.textContent = n; el.style.display = n ? '' : 'none'; } } }
const optStr = o => Object.entries(o || {}).map(([k, v]) => `${k}: ${v}`).join(', ');

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let toastT; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800); }
const ngnNote = () => `<p class="pay-note">Prices are shown in your chosen currency. You pay in Nigerian Naira (NGN) through Paystack, and your bank converts the amount.</p>`;
function placeName(r) {
  return ({ US: 'the United States', UK: 'the United Kingdom', EU: 'the European Union', NG: 'Nigeria', ROW: 'the rest of the world' })[r];
}
function shipDestinations(p) {
  return Object.keys(REGIONS).filter(r => surchargeIn(p, r) != null);
}
function shipWarn(p, reg = region) {
  if (surchargeIn(p, reg) != null) return '';
  const dest = shipDestinations(p).map(placeName);
  const where = dest.length === 1 ? dest[0] : dest.slice(0, -1).join(', ') + ' and ' + dest.slice(-1);
  return `<div class="ship-warn" role="status">This item isn't available for shipping to ${placeName(reg)}. It ships to ${where} only. You can choose another country at checkout.</div>`;
}
// Grey tags, only where true: notes for China-made / US-only items.
function tags(p) {
  const t = [];
  if (p.ship.UK == null && p.ship.ROW == null) t.push('US delivery only');
  else if (p.ship.ROW == null) t.push('US & UK only');
  else if (p.shipsFrom === 'China') t.push('Ships from China');
  return t.length ? `<span class="tags">${t.map(x => `<span class="tag">${x}</span>`).join('')}</span>` : '';
}
const TRASH = '<svg class="lucide" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
function card(p, cn, extra = '') {
  const c = cn ? (colorsOf(p).find(x => x.name === cn) || null) : null;
  const multi = (p.colors || []).length > 1; const on = wish.get().includes(p.id);
  return `<div class="card"><div class="tile"><a class="im" href="#/p/${p.slug}"><img src="${c ? c.thumb : p.thumb}" alt="${esc(p.name)}${c ? ' in ' + esc(c.name) : ''}" loading="lazy" width="384" height="512">${p.isNew ? '<span class="cbadge">New</span>' : ''}${tags(p)}${matchBadge(p)}</a><button type="button" class="cwish${on ? ' on' : ''}" data-wish="${p.id}" aria-label="Save ${esc(p.name)}" aria-pressed="${on}">${HEART}</button></div>
  <div class="b"><div class="pr-row"><span class="price">${fmt(priceIn(p))}</span><button type="button" class="cadd" data-qadd="${p.id}" aria-label="Add ${esc(p.name)} to bag" title="Add to bag"><svg class="lucide" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg></button></div><a class="n" href="#/p/${p.slug}">${esc(p.name)}</a>${multi ? `<div class="dots" aria-label="${p.colors.length} colours">${p.colors.map(c => `<i style="background:${c.hex}" title="${esc(c.name)}"></i>`).join('')}</div>` : ''}${extra}</div></div>`;
}
const row = (items, cols) => `<div class="hrow">${items.map((p, i) => card(p, cols && cols[i])).join('')}</div>`;

function startHere() {
  const picks = ['keychain-charm', 'kiss-cut-stickers'].map(s => P.find(p => p.slug === s)).filter(Boolean);
  if (!picks.length) return '';
  return `<section class="hsec start-here" aria-label="Start here">
    <div class="sec-h"><h2>Start here</h2></div>
    <p class="start-lead">Two of our smallest pieces, with standard US shipping included in the price.</p>
    <div class="start-grid">${picks.map(p => card(p, '', `<div class="start-ship">Free US shipping included</div>`)).join('')}</div>
  </section>`;
}

/* ---------- views ---------- */
function vHome() {
  return `
  <section class="camp" aria-label="Featured looks"><div class="camp-track" id="campTrack"><div class="camp-slide"><picture><source srcset="images/hero-women-hs.webp" type="image/webp"><img src="images/hero-women-hs.jpg" alt="Three women in a white Wildflower Line tee, a lilac Her Profile tank and a white Wildflower Line tee in a light-grey studio" width="864" height="1152" fetchpriority="high"></picture><div class="camp-txt"><a class="camp-btn" href="#/s/women">Shop women</a></div></div><div class="camp-slide"><picture><source srcset="images/hero-men-hs.webp" type="image/webp"><img src="images/hero-men-hs.jpg" alt="Two men in a navy Sun Over the Ridge tee and a sand Slow Mornings hoodie in a light-grey studio" width="864" height="1152" loading="lazy"></picture><div class="camp-txt"><a class="camp-btn" href="#/s/men">Shop men</a></div></div><div class="camp-slide"><picture><source srcset="images/hero-kids-hs.webp" type="image/webp"><img src="images/hero-kids-hs.jpg" alt="A girl in a light pink Wildflower Line kids hoodie in a light-grey studio" width="864" height="1152" loading="lazy"></picture><div class="camp-txt"><a class="camp-btn" href="#/s/kids">Shop kids</a></div></div><div class="camp-slide"><picture><source srcset="images/hero-everyone-hs.webp" type="image/webp"><img src="images/hero-everyone-hs.jpg" alt="Two women in a lilac Sun Over the Ridge tee and a pink Slow Mornings hoodie in a light-grey studio" width="864" height="1152" loading="lazy"></picture><div class="camp-txt"><a class="camp-btn" href="#/s/unisex">Shop unisex</a></div></div></div><div class="camp-head"><h1>Everyday items made for you</h1><p>Clothes and accessories for women, men and kids, printed to order.</p></div><div class="camp-dots" id="campDots"><button type="button" aria-label="Show Women slide" data-camp="0" class=on></button><button type="button" aria-label="Show Men slide" data-camp="1"></button><button type="button" aria-label="Show Kids slide" data-camp="2"></button><button type="button" aria-label="Show Unisex slide" data-camp="3"></button></div></section>
  ${startHere()}
  ${HOME_ROWS.map(r => { const items = P.filter(r.f); return items.length ? `<section class="hsec"><div class="sec-h"><h2>${r.name}</h2><a href="${r.href}" aria-label="See all ${r.name}">See all</a></div><div class="grid">${items.slice(0, 10).map(p => card(p)).join('')}</div></section>` : ''; }).join('')}
  ${(() => { const rv = store.get('lr_recent', []).map(byId).filter(Boolean).slice(0, 10); return rv.length ? `<section class="hsec"><div class="sec-h"><h2>Recently viewed</h2></div>${row(rv)}</section>` : ''; })()}
  <section class="hsec"><div class="sec-h"><h2>More to explore</h2></div>
  <div class="explore">
    <a href="#/outfit"><b>Build an outfit</b><span>Mix a top, bottom, bag and accessory</span></a>
    <a href="#/quiz"><b>Colour season quiz</b><span>5 quick questions, just for fun</span></a>
    <a href="#/saved"><b>Saved</b><span>Your hearted items and collections</span></a>
    <a href="#/orders"><b>Track an order</b><span>Use your Paystack reference</span></a>
  </div></section>
  <div class="trust"><div><b>Printed to order</b>Made after you order, usually in 2–7 business days, then shipped.</div><div><b>Pay in Naira with Paystack</b>Prices show in your chosen currency. You're charged in NGN; Paystack takes Visa and Mastercard.</div><div><b>Shipping</b>Standard US shipping is included in every price. For the UK, Nigeria and other countries, a shipping fee per item is added at checkout.</div></div>
  <p class="home-links"><a href="#/about">About Lila Ridge</a> · <a href="#/faq">Questions &amp; answers</a> · <a href="#/shipping">Shipping &amp; returns</a></p>`;
}
const HOME_ROWS = [
  { name: 'New in', href: '#/s/new', f: p => !!p.isNew },
  { name: 'Women', href: '#/s/women', f: p => (p.aud || []).includes('women') && !['home'].includes(p.category) },
  { name: 'Men', href: '#/s/men', f: p => (p.aud || []).includes('men') },
  { name: 'Kids', href: '#/s/kids', f: p => (p.aud || []).includes('kids') },
  { name: 'Student', href: '#/s/student', f: p => (p.sec || []).includes('student') },
  { name: 'Travel', href: '#/s/travel', f: p => (p.sec || []).includes('travel') },
  { name: 'Home', href: '#/s/home', f: p => p.category === 'home' },
  { name: 'Accessories', href: '#/s/accessories', f: p => ['bags', 'accessories', 'stickers'].includes(p.category) && !p.unique },
  { name: 'Something different', href: '#/s/unique', f: p => !!p.unique },
];
function vCategories() {
  return `<div class="list-hd"><h1>Shop by section</h1></div>
  <div class="sec-grid">${SECTIONS.map(s => `<a class="sec-tile" href="#/s/${s.id}"><img src="${msm(s.img)}" alt="" loading="lazy" width="384" height="512"><span>${s.name} <small>${P.filter(s.f).length}</small></span></a>`).join('')}</div>
  <div class="list-hd"><h1>Categories</h1></div>
  <div class="grid">${CATS.map(c => `<a class="card" href="#/c/${c.id}"><div class="im"><img src="${msm(c.img)}" alt="" loading="lazy" width="384" height="512"></div><div class="b"><div class="n"><b>${c.name}</b></div><div class="small">${P.filter(p => p.category === c.id).length} items</div></div></a>`).join('')}</div>`;
}
let sortMode = 'rec';
function vList(title, items) {
  if (season() && paletteOnly) items = items.filter(p => colourMatches(p).length);
  const s = [...items];
  if (sortMode === 'lo') s.sort((a, b) => a.priceUSD - b.priceUSD);
  if (sortMode === 'hi') s.sort((a, b) => b.priceUSD - a.priceUSD);
  return `<div class="list-hd"><h1>${esc(title)} <span class="small">(${items.length})</span></h1>
  ${season() ? `<button type="button" class="chip${paletteOnly ? ' on' : ''}" id="palToggle">${SEASONS[season()].name} palette</button>` : ''}<select id="sort" aria-label="Sort"><option value="rec">Recommended</option><option value="lo"${sortMode === 'lo' ? ' selected' : ''}>Price: low to high</option><option value="hi"${sortMode === 'hi' ? ' selected' : ''}>Price: high to low</option></select></div>
  ${items.length ? `<div class="grid">${s.map(p => card(p)).join('')}</div>` : `<div class="empty">No products found. <a href="#/all">Browse everything</a></div>`}`;
}
function vProduct(slug) {
  const p = P.find(x => x.slug === slug); if (!p) return vNotFound();
  const cat = CATS.find(c => c.id === p.category); const logo = logoOf(p.id);
  const opts = Object.entries(p.options || {});
  const rows = Object.keys(REGIONS).map(r => { const s = surchargeIn(p, r); return `<tr><td>${REGIONS[r].name}</td><td>${s == null ? '<b style="color:var(--err)">Not available</b>' : s === 0 ? 'Included' : '+' + fmt(s) + ' per item'}</td></tr>`; }).join('');
  return `<div class="crumbs"><a href="#/">Home</a> › <a href="#/c/${cat.id}">${cat.name}</a> › ${esc(p.name)}</div>
  <div class="pdp">
    <div><div class="gal" id="gal">${galHTML(p, colorsOf(p)[0], logo)}</div>
      <p class="small">Model and product photos are digital previews. Colours and print placement may vary slightly.</p></div>
    <div>
      <h1>${esc(p.name)}</h1>
      <div class="price">${fmt(priceIn(p))}</div>
      ${currency !== 'NGN' ? `<div class="approx">Charged as ${fmt(p.priceNGN, 'NGN')} at checkout</div>` : ''}
      <div class="opt"><label>Colour: <span id="colName" style="font-weight:400">${esc(colorsOf(p)[0].name)}</span></label><div class="swatches" role="radiogroup" aria-label="Colour">${colorsOf(p).map((c, i) => `<button type="button" class="sw${i ? '' : ' on'}" role="radio" aria-checked="${i ? 'false' : 'true'}" data-c="${i}" title="${esc(c.name)}" aria-label="${esc(c.name)}"><span style="background:${c.hex}"></span>${esc(c.name)}</button>`).join('')}</div></div>
      ${opts.map(([k, vals]) => `<div class="opt"><label>${esc(k)}</label><div class="sizes" data-opt="${esc(k)}">${vals.map(v => `<button type="button" class="sz" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div></div>`).join('')}
      <div class="opt"><label>Quantity</label><div class="qty"><button type="button" id="qm" aria-label="Decrease">−</button><span id="qv">1</span><button type="button" id="qp" aria-label="Increase">+</button></div></div>
      <div id="optErr" class="err"></div>
      ${shipWarn(p)}
      <div class="actbar"><div class="ab-price"><span class="small">Price</span><b>${fmt(priceIn(p))}</b></div><button type="button" class="wish${wish.get().includes(p.id) ? ' on' : ''}" id="wishBtn" aria-label="Save to wishlist" aria-pressed="${wish.get().includes(p.id)}">${HEART}</button><button type="button" class="add" id="addBtn">Add to Cart</button></div>
      ${whyHTML(p)}
      <dl class="dl">
        <dt>Description</dt><dd>${esc(p.description)}</dd>
        ${sizeGuideHTML(p)}
        <dt>Made to order</dt><dd>Printed after you order: 2–7 business days production, then shipping. Ships from ${p.shipsFrom}${region === 'UK' && p.ukFulfilment && p.ukFulfilment.active ? ' (UK orders: see UK delivery below)' : ''}.</dd>
        ${region === 'UK' && p.ukFulfilment && p.ukFulfilment.active ? `<dt>UK delivery</dt><dd id="ukEta">${ukEtaText(p, { Colour: colorsOf(p)[0].name })}</dd>` : ''}
        <dt>Shipping by region</dt><dd><table class="ship-table">${rows}</table><span class="small">Standard US shipping is included in the price. Elsewhere, the amount shown is added per item at checkout.</span></dd>
      </dl>
      ${ngnNote()}
    </div>
  </div>
  ${completeLookHTML(p)}
  <div class="sec-h"><h2>You may also like</h2></div>
  <div class="grid">${P.filter(x => x.category === p.category && x.id !== p.id).concat(P.filter(x => x.category !== p.category)).slice(0, 4).map(p => card(p)).join('')}</div>`;
}
const colorsOf = p => (p.colors && p.colors.length) ? p.colors : [{ name: p.color, hex: '#eee', image: p.image, thumb: p.thumb, pimg: p.pimg, pthumb: p.pthumb }];
const colorThumb = (p, name) => { const c = colorsOf(p).find(c => c.name === name) || colorsOf(p)[0]; return c.pthumb || c.thumb; };
function galHTML(p, c, logo) {
  const dark = /black/i.test(c.name);
  const lg = `images/brand/v14/logo-${logo === 'monogram' ? 'emblem' : 'A'}-${dark ? 'cream' : 'ink'}.webp`;
  const sl = [`<img id="mainImg" src="${c.image}" alt="${esc(p.name)} in ${esc(c.name)}${c.studio ? ', studio photo' : ', worn'}" width="768" height="1024" fetchpriority="high" decoding="async">`];
  if (c.pimg) sl.push(`<img class="prod" src="${c.pimg}" alt="${esc(p.name)} in ${esc(c.name)}, product only" width="900" height="900" loading="lazy">`);
  (c.extra || []).forEach(x => sl.push(`<img src="${x.image}" alt="${esc(x.alt || p.name)}" width="768" height="1024" loading="lazy">`));
  const dz = c.design || p.design;
  sl.push(dz ? `<img class="design light" src="${dz}" alt="Print design" loading="lazy">` : `<img class="design ${dark ? 'dark' : 'light'}" src="${lg}" alt="Print design" loading="lazy">`);
  if (c.neckLabel) sl.push(`<img class="design light" src="${c.neckLabel}" alt="Printed Lila Ridge neck label with size and care symbols" loading="lazy">`);
  return `<div class="gtrack" id="gtrack">${sl.map(x => `<div class="gslide">${x}</div>`).join('')}</div><div class="gdots" id="gdots">${sl.map((_, i) => `<button type="button" class="${i ? '' : 'on'}" data-g="${i}" aria-label="Show image ${i + 1} of ${sl.length}"></button>`).join('')}</div>`;
}
function bindGal() {
  const t = $('#gtrack'), d = $('#gdots'); if (!t || !d) return;
  const dots = [...d.querySelectorAll('button')];
  dots.forEach(b => b.onclick = () => t.scrollTo({ left: +b.dataset.g * t.clientWidth, behavior: 'smooth' }));
  t.addEventListener('scroll', () => { const i = Math.round(t.scrollLeft / Math.max(1, t.clientWidth)); dots.forEach((b, j) => b.classList.toggle('on', j === i)); }, { passive: true });
}
function thumbsHTML(p, c, logo) {
  const dark = /black/i.test(c.name);
  const lg = `images/brand/v14/logo-${logo === 'monogram' ? 'emblem' : 'A'}-${dark ? 'cream' : 'ink'}.webp`;
  return `<img class="on" data-src="${c.image}" src="${c.thumb}" alt="${esc(c.name)}${c.studio ? ' studio photo' : ' worn'}">${c.pimg ? `<img data-src="${c.pimg}" data-design="prod" src="${c.pthumb}" alt="${esc(c.name)} product only">` : ''}${(c.extra || []).map(x => `<img data-src="${x.image}" src="${x.thumb}" alt="${esc(x.alt || c.name)}">`).join('')}${(c.design || p.design) ? `<img data-src="${c.design || p.design}" data-design="light" src="${c.design || p.design}" alt="Print design" style="background:#fbefe9;object-fit:contain;padding:6px">` : `<img data-src="${lg}" data-design="${dark ? 'dark' : 'light'}" src="${lg}" alt="Print design" style="background:${dark ? '#111' : '#fbefe9'};object-fit:contain;padding:6px">`}${c.neckLabel ? `<img data-src="${c.neckLabel}" data-design="light" src="${c.neckLabel}" alt="Printed neck label" style="background:#fbefe9;object-fit:contain;padding:6px">` : ''}`;
}
function bindProduct(slug) {
  const p = P.find(x => x.slug === slug); if (!p) return;
  const sel = {}; let q = 1; let col = colorsOf(p)[0];
  const bindThumbs = bindGal;
  const rv = store.get('lr_recent', []).filter(x => x !== p.id); rv.unshift(p.id); store.set('lr_recent', rv.slice(0, 12));
  document.querySelectorAll('.sw').forEach(b => b.addEventListener('click', () => {
    col = colorsOf(p)[+b.dataset.c];
    document.querySelectorAll('.sw').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); }); b.classList.add('on'); b.setAttribute('aria-checked', 'true');
    $('#colName').textContent = col.name;
    if ($('#ukEta')) $('#ukEta').textContent = ukEtaText(p, { Colour: col.name, ...sel });
    $('#gal').innerHTML = galHTML(p, col, logoOf(p.id)); bindThumbs();
  }));
  document.querySelectorAll('.sizes').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('.sz'); if (!b) return;
    g.querySelectorAll('.sz').forEach(x => x.classList.remove('on')); b.classList.add('on'); sel[g.dataset.opt] = b.dataset.v; $('#optErr').textContent = ''; if ($('#ukEta')) $('#ukEta').textContent = ukEtaText(p, { Colour: col.name, ...sel });
  }));
  bindThumbs();
  $('#qm').onclick = () => { q = Math.max(1, q - 1); $('#qv').textContent = q; };
  $('#qp').onclick = () => { q = Math.min(20, q + 1); $('#qv').textContent = q; };
  const go = (buy) => {
    const missing = Object.keys(p.options || {}).filter(k => !sel[k]);
    if (missing.length) { $('#optErr').textContent = 'Please choose: ' + missing.join(', '); return; }
    const opts = { Colour: col.name, ...sel };
    addToCart(p.id, opts, q); if (buy) location.hash = '#/cart'; else openDrawer();
  };
  $('#addBtn').onclick = () => go(false);
  $('#wishBtn').onclick = () => {
    const w = wish.get(); const i = w.indexOf(p.id); if (i >= 0) w.splice(i, 1); else w.push(p.id); wish.set(w);
    const on = i < 0; const b = $('#wishBtn'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); toast(on ? 'Saved' : 'Removed from Saved');
  };
}
function lineHTML(i, reg) {
  const p = byId(i.id); if (!p) return '';
  const s = surchargeIn(p, reg);
  const o = i.opts || {}; const rest = Object.entries(o).filter(([k]) => k !== 'Colour' && k !== 'Size');
  return `<div class="line"><a href="#/p/${p.slug}"><img src="${colorThumb(p, o.Colour)}" alt="${esc(p.name)}"></a><div class="l-b"><a class="t" href="#/p/${p.slug}">${esc(p.name)}</a>
    <div class="l-opts">${o.Colour ? `<span class="pill">Colour: ${esc(o.Colour)}</span>` : ''}${o.Size ? `<span class="pill">Size: ${esc(o.Size)}</span>` : ''}${rest.map(([k, v]) => `<span class="pill">${esc(k)}: ${esc(v)}</span>`).join('')}</div>
    ${s == null ? `<div class="warn">Not available for delivery to ${REGIONS[reg].name}. Remove it or choose another country.</div>` : s > 0 ? `<div class="s">+${fmt(s)} shipping each to ${REGIONS[reg].name}</div>` : ''}
    ${reg === 'UK' && s != null && p.ukFulfilment && p.ukFulfilment.active ? `<div class="s eta">UK delivery: ${itemEta(p, o, reg)}${ukFul(p, o) && ukFul(p, o).providerCountry === 'GB' ? ' (printed in the UK)' : ''}</div>` : ''}
    <div class="l-row"><div class="qty"><button data-k="${esc(i.k)}" data-d="-1" aria-label="Decrease">−</button><span>${i.qty}</span><button data-k="${esc(i.k)}" data-d="1" aria-label="Increase">+</button></div><b class="l-price">${fmt(priceIn(p) * i.qty)}</b><button class="rm trash" data-rm="${esc(i.k)}" aria-label="Remove ${esc(p.name)}" title="Remove">${TRASH}</button></div>
    </div></div>`;
}
function vCart() {
  if (!cart.length) return `<div class="page empty"><h1>Your cart is empty</h1><p>Find something you love.</p><a class="btn" href="#/">Start shopping</a></div>`;
  const ord = store.get('lr_form', {});
  const cc = ord.country || ({ NG: 'NG', UK: 'GB', US: 'US', EU: 'DE' }[region] || '');
  let dn; try { dn = new Intl.DisplayNames(['en'], { type: 'region' }); } catch { dn = { of: c => c }; }
  const list = COUNTRIES.map(c => [c, dn.of(c)]).sort((a, b) => a[1].localeCompare(b[1]));
  const v = k => esc(ord[k] || '');
  const t = totals();
  const recent = store.get('lr_recent', []).map(byId).filter(Boolean).filter(p => !cart.some(i => i.id === p.id)).slice(0, 8);
  return `<div class="list-hd"><h1>Your cart <span class="small">(${t.count} item${t.count === 1 ? '' : 's'})</span></h1></div>
  <div class="box bag" id="bagRows">${cart.map(i => lineHTML(i, region)).join('')}</div>
  ${recent.length ? `<div class="sec-h"><h2>Recently viewed</h2></div>${row(recent)}` : ''}
  <div class="list-hd"><h1>Checkout</h1></div>
  <div class="co">
    <form class="box" id="coForm" novalidate>
      <h2>Delivery details</h2>
      <div class="f2"><div class="f"><label for="fn">First name</label><input id="fn" name="fn" required autocomplete="given-name" value="${v('fn')}"></div>
      <div class="f"><label for="ln">Last name</label><input id="ln" name="ln" required autocomplete="family-name" value="${v('ln')}"></div></div>
      <div class="f"><label for="em">Email</label><input id="em" name="em" type="email" required autocomplete="email" value="${v('em')}"></div>
      <div class="f"><label for="ph">Phone (with country code)</label><input id="ph" name="ph" type="tel" required autocomplete="tel" placeholder="+234…" value="${v('ph')}"></div>
      <div class="f"><label for="country">Country</label><select id="country" name="country" required autocomplete="country"><option value="">Choose country…</option>${list.map(([c, n]) => `<option value="${c}"${c === cc ? ' selected' : ''}>${esc(n)}</option>`).join('')}<option value="OTHER"${cc === 'OTHER' ? ' selected' : ''}>Other (rest of world)</option></select></div>
      <div class="f"><label for="a1">Street address</label><input id="a1" name="a1" required autocomplete="address-line1" value="${v('a1')}"></div>
      <div class="f"><label for="a2">Apartment, suite, landmark (optional)</label><input id="a2" name="a2" autocomplete="address-line2" value="${v('a2')}"></div>
      <div class="f2"><div class="f"><label for="city">City</label><input id="city" name="city" required autocomplete="address-level2" value="${v('city')}"></div>
      <div class="f"><label for="state">State / County / Province</label><input id="state" name="state" required autocomplete="address-level1" value="${v('state')}"></div></div>
      <div class="f"><label for="zip">Postal / ZIP code</label><input id="zip" name="zip" autocomplete="postal-code" value="${v('zip')}" placeholder="Optional where not used"></div>
      <div class="f"><label for="nt">Order note (optional)</label><textarea id="nt" name="nt" rows="2">${v('nt')}</textarea></div>
    </form>
    <div class="box" id="summary"></div>
  </div>
  <div class="cobar" id="cobar"></div>`;
}
function renderSummary() {
  const el = $('#summary'); if (!el) return;
  const t = totals();
  const keyless = PAYSTACK_PUBLIC_KEY === 'PASTE_PK_LIVE_HERE' || !/^pk_(live|test)_/.test(PAYSTACK_PUBLIC_KEY);
  el.innerHTML = `<h2>Order summary · ${REGIONS[region].name}</h2>
    ${cart.map(i => { const p = byId(i.id); return p ? `<div class="tot sm"><span>${i.qty} × ${esc(p.name)}</span><span>${fmt(priceIn(p) * i.qty)}</span></div>` : ''; }).join('')}
    <form class="promo" id="promoForm" novalidate><label for="promoIn" class="small">Discount code</label>
      <div class="promo-row"><input id="promoIn" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="FIRST10" value="${esc(promo)}"${promo ? ' readonly' : ''}>${promo ? '<button type="button" class="btn ghost sm" id="promoRm">Remove</button>' : '<button type="submit" class="btn ghost sm">Apply</button>'}</div>
      <p class="small ${promo ? 'promo-ok' : 'promo-msg'}" id="promoMsg" role="status">${promo ? esc(promo) + ' applied: ' + DISCOUNTS[promo].label + ' your items.' : esc(promoMsg || 'First order? Use FIRST10 for 10% off.')}</p></form>
    <div style="margin-top:10px"><div class="tot"><span>Subtotal</span><span>${fmt(t.sub)}</span></div>
    ${t.discNGN ? `<div class="tot disc"><span>Discount ${esc(t.promo)} (${DISCOUNTS[t.promo].label})</span><span>−${fmt(t.disc)}</span></div>` : ''}
    <div class="tot"><span>Shipping to ${REGIONS[region].name}</span><span>${t.blocked.length ? '—' : t.ship ? fmt(t.ship) : 'Included'}</span></div>
    <div class="tot big"><span>Total</span><span>${fmt(t.total)}</span></div>
    ${currency !== 'NGN' ? `<div class="tot"><span class="small">You will be charged</span><b>${fmt(t.totalNGN, 'NGN')}</b></div>` : ''}</div>
    ${(() => { const e = [...new Set(cart.map(i => byId(i.id) ? itemEta(byId(i.id), i.opts, region) : null).filter(Boolean))];
      if (region !== 'UK' || e.length <= 1) return `<p class="small">Estimated delivery: 2–7 business days production + ${e[0] || REGIONS[region].eta} shipping.</p>`;
      return `<p class="small">Estimated delivery: 2–7 business days production, then shipping per item:</p><ul class="small eta-list">${cart.map(i => { const p = byId(i.id); return p ? `<li>${esc(p.name)}${i.opts && i.opts.Colour ? ' (' + esc(i.opts.Colour) + ')' : ''}: ${itemEta(p, i.opts, region)}</li>` : ''; }).join('')}</ul><p class="small">Items in one order may arrive separately.</p>`; })()}
    ${t.blocked.length ? `<p class="err">${t.blocked.map(p => esc(p.name)).join(', ')} can't be delivered to ${REGIONS[region].name}. Please remove ${t.blocked.length > 1 ? 'them' : 'it'} to continue.</p>` : ''}
    <div id="coErr" class="err"></div>
    ${keyless
      ? `<div class="fb-note"><b>Pay ${fmt(t.totalNGN, 'NGN')} on our Paystack store</b>
        <p class="small">Open the page below, enter the amount <b>${fmt(t.totalNGN, 'NGN')}</b>, and paste this in the payment note so we know what to make:</p>
        <textarea id="fbNote" readonly rows="4">${esc(orderNote(t))}</textarea>
        <button type="button" class="btn ghost sm" id="fbCopy">Copy order note</button></div>
      <a class="btn gold block" id="payBtn" href="${FALLBACK_STORE_URL}" target="_blank" rel="noopener">Continue to Lila Ridge Paystack store</a><p class="small">Online card checkout here is being set up, so you'll finish on our Paystack storefront.</p>`
      : `<button class="btn gold block" id="payBtn" ${t.blocked.length ? 'disabled' : ''}>Pay ${fmt(t.totalNGN, 'NGN')} securely</button><p class="small">Secured by Paystack. Visa and Mastercard accepted; in Nigeria you can also pay by bank transfer or USSD.</p>`}
    ${ngnNote()}`;
  const bag = $('#bagRows'); if (bag) { bag.innerHTML = cart.map(i => lineHTML(i, region)).join('');
    bag.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const i = cart.find(x => x.k === b.dataset.k); setQty(b.dataset.k, i.qty + Number(b.dataset.d)); });
    bag.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => setQty(b.dataset.rm, 0)); }
  const cb = $('#cobar'); if (cb) { cb.innerHTML = `<div class="ab-price"><span class="small">Total${t.ship ? ' incl. shipping' : ''}</span><b>${fmt(t.total)}</b>${currency !== 'NGN' ? `<span class="small">Charged ${fmt(t.totalNGN, 'NGN')}</span>` : ''}</div><button type="button" class="go" id="cobarBtn" ${t.blocked.length ? 'disabled' : ''}>Checkout</button>`;
    $('#cobarBtn').onclick = () => { const pb = $('#payBtn'); const f = $('#coForm'); const d = Object.fromEntries(new FormData(f)); const miss = ['fn', 'ln', 'em', 'ph', 'country', 'a1', 'city', 'state'].filter(k => !String(d[k] || '').trim());
      if (miss.length || keyless) { (miss.length ? f : pb).scrollIntoView({ behavior: 'smooth', block: 'start' }); if (miss.length) setTimeout(() => f.querySelector('#' + miss[0]).focus(), 350); if (keyless && !miss.length) pb.click(); return; } pb.click(); }; }
  if (!keyless) $('#payBtn').onclick = pay;
  const pf = $('#promoForm');
  if (pf) pf.onsubmit = e => { e.preventDefault(); applyPromo($('#promoIn').value); };
  const pr = $('#promoRm'); if (pr) pr.onclick = () => { promo = ''; promoMsg = ''; store.set('lr_promo', ''); renderSummary(); };
  const fc = $('#fbCopy'); if (fc) fc.onclick = () => { const n = $('#fbNote'); n.select(); try { navigator.clipboard.writeText(n.value); } catch (e) { document.execCommand('copy'); } toast('Order note copied'); };
}
function applyPromo(raw) {
  const code = String(raw || '').trim().toUpperCase();
  if (!code) { promoMsg = 'Enter a code, e.g. FIRST10.'; renderSummary(); return; }
  if (!DISCOUNTS[code]) { promoMsg = 'Sorry, that code isn\'t valid.'; renderSummary(); return; }
  if (store.get('lr_promo_used', '') === code) { promoMsg = code + ' has already been used on this device.'; renderSummary(); return; }
  promo = code; promoMsg = ''; store.set('lr_promo', code); renderSummary();
}
// Plain-text order summary: used for the Paystack note (fallback) and the payment metadata.
function orderNote(t) {
  const lines = cart.map(i => { const p = byId(i.id); return p ? `${i.qty} x ${p.name}${optStr(i.opts) ? ' (' + optStr(i.opts) + ')' : ''}` : ''; }).filter(Boolean);
  return lines.join('; ') + (t.discNGN ? `; code ${t.promo}` : '') + `; total ${fmt(t.totalNGN, 'NGN')}`;
}
function bindCart() {
  const f = $('#coForm'); if (!f) return;
  // Only re-render the summary when the country changes; re-rendering on every field blur would replace the Pay button mid-click.
  const sync = (e) => { const d = Object.fromEntries(new FormData(f)); store.set('lr_form', d); if (e && e.target && e.target.id !== 'country') return; const c = d.country; if (c) { region = c === 'OTHER' ? 'ROW' : regionOfCountry(c); store.set('lr_region', region); } renderSummary(); };
  f.addEventListener('change', sync); f.addEventListener('input', e => { if (e.target.id !== 'country') store.set('lr_form', Object.fromEntries(new FormData(f))); });
  if ($('#country').value) { const c = $('#country').value; region = c === 'OTHER' ? 'ROW' : regionOfCountry(c); }
  renderSummary();
}
function loadPaystack() {
  return new Promise((res, rej) => {
    if (window.PaystackPop) return res();
    const s = document.createElement('script'); s.src = 'https://js.paystack.co/v2/inline.js'; s.onload = res; s.onerror = () => rej(new Error('Could not load Paystack')); document.head.appendChild(s);
  });
}
async function pay() {
  const f = $('#coForm'); const err = $('#coErr'); err.textContent = '';
  const d = Object.fromEntries(new FormData(f));
  const req = ['fn', 'ln', 'em', 'ph', 'country', 'a1', 'city', 'state'];
  const miss = req.filter(k => !String(d[k] || '').trim());
  if (miss.length) { err.textContent = 'Please complete all required delivery details.'; f.querySelector('#' + miss[0]).focus(); return; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.em)) { err.textContent = 'Please enter a valid email.'; $('#em').focus(); return; }
  const t = totals(); if (t.blocked.length) { err.textContent = 'Remove items not available in your region first.'; return; }
  let dn; try { dn = new Intl.DisplayNames(['en'], { type: 'region' }); } catch { dn = { of: c => c }; }
  const countryName = d.country === 'OTHER' ? 'Other' : dn.of(d.country);
  const address = [d.a1, d.a2, d.city, d.state, d.zip, countryName].filter(Boolean).join(', ');
  const itemsTxt = cart.map(i => { const p = byId(i.id); return `${i.qty}x ${p.name} [${optStr(i.opts)}] @ NGN ${p.priceNGN.toLocaleString()}${surchargeNGN(p, region) ? ' + ship NGN ' + surchargeNGN(p, region).toLocaleString() : ''}`; }).join(' | ');
  const metadata = {
    custom_fields: [
      { display_name: 'Customer name', variable_name: 'customer_name', value: `${d.fn} ${d.ln}` },
      { display_name: 'Email', variable_name: 'customer_email', value: d.em.trim() },
      { display_name: 'Phone', variable_name: 'phone', value: d.ph },
      { display_name: 'Shipping address', variable_name: 'shipping_address', value: address },
      { display_name: 'Country / region', variable_name: 'country_region', value: `${countryName} (${REGIONS[region].name})` },
      { display_name: 'Items', variable_name: 'items', value: itemsTxt },
      { display_name: 'Subtotal NGN', variable_name: 'subtotal_ngn', value: String(t.subNGN) },
      { display_name: 'Shipping NGN', variable_name: 'shipping_ngn', value: String(t.shipNGN) },
      { display_name: 'Discount code', variable_name: 'discount_code', value: t.discNGN ? t.promo : '-' },
      { display_name: 'Discount NGN', variable_name: 'discount_ngn', value: String(t.discNGN) },
      { display_name: 'Total charged NGN', variable_name: 'total_ngn', value: String(t.totalNGN) },
      { display_name: 'Order note', variable_name: 'order_note', value: d.nt || '-' },
      { display_name: 'Shopper display currency', variable_name: 'display_currency', value: currency },
    ],
    cart: cart.map(i => ({ id: i.id, name: byId(i.id).name, colour: (i.opts || {}).Colour || '', options: i.opts, qty: i.qty })),
  };
  const btn = $('#payBtn'); btn.disabled = true; btn.textContent = 'Opening secure payment…';
  try {
    await loadPaystack();
    const popup = new window.PaystackPop();
    popup.newTransaction({
      key: PAYSTACK_PUBLIC_KEY, email: d.em.trim(), amount: Math.round(t.totalNGN * 100), currency: 'NGN',
      firstName: d.fn, lastName: d.ln, phone: d.ph, metadata,
      onSuccess: (tx) => {
        if (t.discNGN) store.set('lr_promo_used', t.promo); promo = ''; store.set('lr_promo', '');
        store.set('lr_last_order', { ref: tx.reference, totalNGN: t.totalNGN, discNGN: t.discNGN, promo: t.promo, items: metadata.cart, email: d.em, at: new Date().toISOString() });
        cart = []; saveCart(); location.hash = '#/thanks/' + encodeURIComponent(tx.reference);
      },
      onCancel: () => { btn.disabled = false; renderSummary(); toast('Payment cancelled'); },
      onError: (e) => { renderSummary(); $('#coErr').textContent = 'Payment error: ' + (e && e.message ? e.message : 'please try again.'); },
    });
  } catch (e) { renderSummary(); $('#coErr').textContent = e.message + '. Check your connection or use our Paystack store: ' + FALLBACK_STORE_URL; }
}
function vThanks(ref) {
  const o = store.get('lr_last_order', null);
  return `<div class="page okbox"><div class="tick">✓</div><h1>Thank you for your order!</h1>
  <p>Your payment was received. Your Paystack reference is:</p><p><span class="ref">${esc(decodeURIComponent(ref || ''))}</span></p>
  ${o && o.ref === decodeURIComponent(ref) ? `<p>Total charged: <b>${fmt(o.totalNGN, 'NGN')}</b>${o.discNGN ? ` (includes ${esc(o.promo)} discount of ${fmt(o.discNGN, 'NGN')})` : ''}. A receipt was sent to ${esc(o.email)}.</p>` : ''}
  <p>Your items are made to order: production takes 2–7 business days, then shipping time depends on your region. Questions? Email <a href="mailto:${OWNER_EMAIL}?subject=Order%20${encodeURIComponent(ref || '')}">${OWNER_EMAIL}</a> with your reference.</p>
  <p><a class="btn" href="#/orders">See it in Orders</a> <a class="btn ghost" href="#/">Continue shopping</a></p></div>`;
}
function vAbout() {
  return `<article class="page about">
  <h1>About Lila Ridge</h1>
  <p>Lila Ridge is a small independent brand started by Praise in Nigeria. Every item is printed to order by our production partners and shipped to you.</p>
  <h2>Why I started it</h2>
  <blockquote class="founder"><p>I started Lila Ridge because I wanted simple, comfy everyday clothes with a bit of personality. I'm building it from Nigeria for women here and abroad. Everything is printed only when you order, so nothing goes to waste.</p><footer>— Praise, founder</footer></blockquote>
  <h2>How your order is made</h2>
  <p>We don't hold stock. When you order, our production partners (through Printify) print your item, usually within 2–7 business days, and ship it from their facility, mostly in the United States, with a few items from China. Each product page shows where it ships from.</p>
  <h2>Reviews</h2>
  <p>Reviews coming soon from our first customers.</p>
  <p><a class="btn" href="#/all">Browse all products</a> <a class="btn ghost" href="#/faq">Questions &amp; answers</a></p></article>`;
}
const shipCostText = () => `Standard shipping to the <b>United States</b> is included in every price. For the <b>UK, the EU, Nigeria and the rest of the world</b>, a shipping fee is added for each item at checkout. It covers the difference between that region's shipping rate and the US rate, and it is shown on every product page before you add to cart. For some items going to the UK the fee is zero. Three items have limited delivery: the oval necklace and the tumbler ship to the US only, and the wireless earbuds ship to the US and UK only. Each product page shows a clear note if an item can't ship to your country.`;
const returnsText = () => `Every item is made to order, so we can't take returns or exchanges for change of mind or the wrong size; please check the size chart on each product page first. If your item arrives <b>damaged, misprinted or faulty</b>, email <a href="mailto:${OWNER_EMAIL}">${OWNER_EMAIL}</a> within <b>30 days of delivery</b> with your Paystack reference and a clear photo. We'll arrange a free replacement or a refund, and you don't need to send the item back.`;
function vShipping() {
  return `<article class="page"><h1>Shipping &amp; Returns</h1>
  <h2>Made to order</h2><p>Every item is printed after you order. Production takes <b>2–7 business days</b>, then your order ships from our production partner (mostly in the United States; a few items ship from China and say so on the product page).</p>
  <h2>Estimated shipping times (after production)</h2>
  <table class="ship-table"><tr><th>Region</th><th>Estimated shipping</th></tr>${Object.values(REGIONS).map(r => `<tr><td>${r.name}</td><td>${r.eta}</td></tr>`).join('')}</table>
  <p>UK orders: ${P.filter(p => p.ukFulfilment && p.ukFulfilment.active && p.ukFulfilment.providerCountry === 'GB').map(p => esc(p.name)).join(', ')} are printed in the UK (most colours), with estimated shipping of 2–3 business days. Each product page and your cart show the estimate for each item when the United Kingdom is selected.</p>
  <p class="small">These are estimates. Holidays and customs can make them longer, and items shipping from China may take longer.</p>
  <h2>Shipping cost</h2><p>${shipCostText()}</p>
  <h2>Customs &amp; duties</h2><p>International orders may be charged import duties or taxes by your country. These are paid by the buyer.</p>
  <h2>Returns</h2><p>${returnsText()}</p>
  <h2>Payment</h2><p>Payments are processed by Paystack and charged in Nigerian Naira (NGN). If your card is in another currency, your bank converts the amount and may add a foreign-transaction fee.</p></article>`;
}
const FAQ = () => [
  ['How long will my order take?', `Production takes 2–7 business days. Estimated shipping after that: ${Object.values(REGIONS).map(r => `${r.name} ${r.eta}`).join('; ')}. These are estimates, not guarantees, and customs or holidays can add time.`],
  ['How much is shipping?', shipCostText()],
  ['Which currency will I pay in?', `Prices are shown in the currency you choose at the top of the page (USD, NGN, EUR, GBP or JPY), but every payment is charged in Nigerian Naira (NGN). The exact Naira amount is shown before you pay. If your card is in another currency, your bank converts it and may add a foreign-transaction fee.`],
  ['Is payment secure? Which cards work?', `Checkout is handled by Paystack, a Nigerian payment company. Lila Ridge never sees your card details. Paystack accepts Visa and Mastercard; in Nigeria you can also pay by bank transfer or USSD.`],
  ['Can I return or exchange an item?', returnsText()],
  ['How do I choose my size?', `Each clothing page has a size chart taken from the maker's measurements. Where the maker says a style runs small or true to size, we say so on that page. Unisex items use a standard unisex fit, so compare the measurements with a top you already own. If you're unsure, email us before ordering.`],
  ['Will I get tracking?', `Yes. When your order ships, we email you the tracking link.`],
  ['Who is behind Lila Ridge?', `A small independent brand started by Praise in Nigeria. <a href="#/about">More about us</a>.`],
];
function vFaq() {
  return `<article class="page faq"><h1>Questions &amp; answers</h1>
  ${FAQ().map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
  <p class="small">Something else? Email <a href="mailto:${OWNER_EMAIL}">${OWNER_EMAIL}</a>.</p></article>`;
}
function sizeGuideHTML(p) {
  const g = p.sizeGuide; if (!g || !g.rows || !g.rows.length) return '';
  return `<dt>Size chart</dt><dd><div class="sg-wrap"><table class="ship-table sg"><tr>${g.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${g.rows.map(r => `<tr>${r.map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table></div><span class="small">${esc(g.note)}</span></dd>`;
}
function vContact() {
  return `<article class="page"><h1>Contact us</h1>
  <p>Questions about an order, sizing or a damaged item? Email us and we'll reply as soon as we can.</p>
  <p><a class="btn" href="mailto:${OWNER_EMAIL}?subject=Lila%20Ridge%20enquiry">Email ${OWNER_EMAIL}</a></p>
  <p class="small">Please include your Paystack payment reference if your message is about an order.</p>
  <h2>Currency &amp; region</h2>
  <p>Showing prices in <b>${currency}</b>. Change it in the menu at the top. Payment is always charged in Nigerian Naira (NGN). Rates: ${esc(rateSource)}.</p>
  <h2>Account</h2><p>No account needed. Check out with your email and Paystack sends you a receipt.</p><p><a href="#/faq">Read the FAQ</a></p></article>`;
}
const vNotFound = () => `<div class="page empty"><h1>Page not found</h1><a class="btn" href="#/">Go home</a></div>`;

/* ---------- drawer ---------- */
function renderDrawer() {
  const b = $('#drawerBody'), f = $('#drawerFt');
  if (!cart.length) { b.innerHTML = `<div class="empty">Your cart is empty.</div>`; f.innerHTML = `<a class="btn block" href="#/" data-close>Continue shopping</a>`; }
  else {
    const t = totals();
    b.innerHTML = cart.map(i => lineHTML(i, region)).join('');
    f.innerHTML = `<div class="tot"><span>Subtotal (${t.count} item${t.count > 1 ? 's' : ''})</span><b>${fmt(t.sub)}</b></div>
    <p class="small">Shipping to ${REGIONS[region].name}: ${t.blocked.length ? 'some items unavailable' : t.ship ? '+' + fmt(t.ship) : 'included'} · change country at checkout.</p>
    <a class="btn gold block" href="#/cart" data-close>Checkout</a>`;
  }
  b.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { const i = cart.find(c => c.k === x.dataset.k); setQty(x.dataset.k, i.qty + Number(x.dataset.d)); });
  b.querySelectorAll('[data-rm]').forEach(x => x.onclick = () => setQty(x.dataset.rm, 0));
  document.querySelectorAll('[data-close]').forEach(x => x.addEventListener('click', closeDrawer));
}
function openDrawer() { renderDrawer(); $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden', 'false'); $('#scrim').hidden = false; }
function closeDrawer() { $('#drawer').classList.remove('open'); $('#drawer').setAttribute('aria-hidden', 'true'); $('#scrim').hidden = true; }


/* ---------- v3 features: wishlist cards, outfit builder, colour season quiz, why-it-works ---------- */
const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const SEASONS = {
  spring: { name: 'Spring', blurb: 'Warm and light — fresh, clear, sunny shades flatter you.',
    suits: [['Peach', '#FFCAAC'], ['Warm pink', '#F7B9C8'], ['Cream', '#F3E9D2'], ['Mint', '#BFE5D3'], ['Light blue', '#BCD7F0'], ['Coral red', '#E2554A']],
    sparing: [['Black', '#1A1A1A'], ['Grey', '#B9B9B9']], neutrals: [['Ivory', '#FFF8E7'], ['Sand', '#DCD2BE'], ['Camel', '#C8A46E']] },
  summer: { name: 'Summer', blurb: 'Cool and soft — gentle, dusty, powdery shades flatter you.',
    suits: [['Lilac', '#CDB7E6'], ['Dusty rose', '#D9A1A6'], ['Blush', '#F4C2C2'], ['Powder blue', '#BCD7F0'], ['Soft sage', '#A9BFA0'], ['Mint', '#BFE5D3']],
    sparing: [['Black', '#1A1A1A'], ['Orange', '#E8833A']], neutrals: [['Soft white', '#F7F7F5'], ['Grey', '#CACACA'], ['Stone', '#DDD6C8']] },
  autumn: { name: 'Autumn', blurb: 'Warm and deep — earthy, muted, golden shades flatter you.',
    suits: [['Rust', '#B04A26'], ['Sage', '#97A393'], ['Sand', '#DCD2BE'], ['Beige', '#E3C9A6'], ['Olive', '#6B7A3A'], ['Mustard', '#C9A03D']],
    sparing: [['Icy pastels', '#E6F0FF'], ['Pure white', '#FFFFFF']], neutrals: [['Cream', '#F3E9D2'], ['Natural', '#EFE6D2'], ['Chocolate', '#5A3A28']] },
  winter: { name: 'Winter', blurb: 'Cool and deep — crisp, high-contrast, jewel shades flatter you.',
    suits: [['True red', '#C8202A'], ['Navy', '#1A2237'], ['Carolina blue', '#7BA4DB'], ['Pure white', '#FFFFFF'], ['Black', '#1A1A1A'], ['Icy pink', '#FEE0EB']],
    sparing: [['Beige', '#E3C9A6'], ['Orange', '#E8833A']], neutrals: [['White', '#FFFFFF'], ['Charcoal', '#3A3A3A'], ['Silver grey', '#D8D8D8']] },
};
// Which seasons each real catalog colour suits (curated style guidance, not science)
const COLOR_SEASON = {
  'White': ['winter', 'summer'], 'Black': ['winter'], 'Navy': ['winter'], 'Red': ['winter', 'spring'], 'Carolina Blue': ['winter', 'spring'], 'Silver tone': ['winter', 'summer'],
  'Light Pink': ['summer', 'spring', 'winter'], 'Blush Pink': ['summer', 'spring'], 'Dusty Rose': ['summer'], 'Pink': ['summer', 'spring'], 'Pink wrap': ['summer', 'spring'],
  'Lilac': ['summer'], 'Heather Prism Lilac': ['summer'], 'Light Blue': ['summer', 'spring'], 'Mint': ['spring', 'summer'], 'Sport Grey': ['summer', 'winter'],
  'Cream': ['spring', 'autumn'], 'Soft Cream': ['spring', 'autumn'], 'Natural': ['autumn', 'spring'], 'Sand': ['autumn', 'spring'], 'Beige': ['autumn'], 'Stone': ['autumn', 'summer'],
  'Sage': ['autumn', 'summer'], 'Sage Green': ['autumn', 'summer'], 'Sage wrap': ['autumn', 'summer'], 'Cream / Rust': ['autumn'],
};
const season = () => store.get('lr_season', null);
const colourMatches = (p, s = season()) => s ? colorsOf(p).filter(c => (COLOR_SEASON[c.name] || []).includes(s)) : [];
const matchBadge = p => season() && colourMatches(p).length ? `<span class="pal-badge">Matches your palette</span>` : '';
let paletteOnly = false;

const FACTS = {
  p40: ['100% polyester minky', '11 × 12 in', 'Printed both sides'], p41: ['Polyester canvas', 'Zip closure', 'Shoulder + wrist strap'], p42: ['100% cotton canvas', 'Sold empty', '8.3 × 7.8 in'],
  p43: ['Up to 2 h playback', 'Call + music controls', 'US & UK delivery only'], p44: ['Neoprene', 'Dual zips', 'Water resistant'], p45: ['15.5 oz nylon', 'Waterproof fabric', 'Adjustable straps'],
  p46: ['100% EVA foam', 'Kids sizes US 6.5–13.5', 'Charms are small parts'], p47: ['2027 grid', '250 gsm paper', '10 × 5 in'], p48: ['8-rib frame', 'Wrist strap + sleeve', '48 in canopy'],
  p50: ['100% polyester mesh', 'All-over print', 'Relaxed fit'], p52: ['100% polyester mesh', 'All-over print', 'Relaxed fit'], p54: ['100% polyester mesh', 'All-over print', 'Relaxed fit'],
  p51: ['Polyester Oxford canvas', 'Handles + shoulder strap', '19 × 9.5 × 9.5 in'], p53: ['Polyester Oxford canvas', 'Handles + shoulder strap', '19 × 9.5 × 9.5 in'], p55: ['Polyester Oxford canvas', 'Handles + shoulder strap', '19 × 9.5 × 9.5 in'],
  p49: ['PLA plant-based plastic', 'Fork + spoon included', 'Hand wash, no microwave'],
  p01: ['100% ring-spun cotton', 'Semi-fitted', 'Runs true to size'], p02: ['100% combed cotton, 190 GSM', 'Relaxed crop fit'], p03: ['60% cotton / 40% polyester', 'Extra-light 4 oz', 'Racerback'],
  p04: ['100% cotton, 6 oz', 'Classic unisex fit', 'Runs small'], p05: ['95% polyester / 5% spandex', 'Skinny fit', 'Runs true to size'], p06: ['50% cotton / 50% polyester', 'Drawcord waist', 'Side pockets'],
  p07: ['95% polyester / 5% spandex', 'Mid-waist fit'], p08: ['95% polyester / 5% spandex', 'Skinny fit'], p09: ['100% polyester', 'Sporty fit', 'Runs true to size'],
  p10: ['100% polyester', 'Side pockets', 'Ships from China'], p11: ['100% cotton canvas', '12 oz heavy fabric'], p12: ['PU faux leather', '6.3 × 9.4 × 3.3 in'], p13: ['Clear PVC', 'Fits waists up to 50 in'],
  p14: ['Polycarbonate', 'Wireless-charging compatible'], p15: ['Zinc-alloy pendant & chain', 'US delivery only'], p16: ['Polyester jersey', 'About 4 × 4 in'], p17: ['One size', 'Black heels & toes'],
  p18: ['Cotton chino twill', 'PU leather patch', 'Adjustable, one size'], p19: ['Ceramic', '11 oz', 'Lead & BPA free'], p20: ['BPA-free acrylic', '16 oz', 'Hand wash'], p21: ['Tritan plastic', '20 oz', 'BPA free'], p22: ['Polyester', 'Rubber sole', 'Removable insole'],
  p23: ['EVA sole, 15 mm', 'Runs true to size'], p24: ['Polyester fleece, 315 gsm'], p25: ['Glossy vinyl', 'Indoor use'], p26: ['100% cotton, 5.3 oz', 'Classic fit'], p27: ['50% cotton / 50% polyester', '8 oz', 'Pouch pocket'],
  p28: ['100% cotton, 5.3 oz', 'Youth XS–XL'], p29: ['50% cotton / 50% polyester', 'Youth S–XL', 'Runs true to size'], p30: ['Combed ring-spun cotton', '4.2 oz', 'Retail fit'],
  p31: ['Canvas', 'Heat-reactive print', 'Zip closure'], p32: ['Polyester plush', 'Printed both sides'], p33: ['Waterproof PVC', '9.25 × 3.15 × 5.91 in'],
  p34: ['Neoprene', 'Non-slip'], p35: ['Transparent plastic', 'Printed one side'], p36: ['316L stainless steel', 'Gold-tone PVD', '16 in + 2 in chain'],
  p37: ['Stainless steel', 'Adjustable 6–9 in', 'Gift box'], p38: ['Polyester satin', 'Printed both sides'], p39: ['Set of two', 'Laser engraved'],
};
['p01', 'p03', 'p26', 'p27', 'p28', 'p30'].forEach(id => FACTS[id] = [...(FACTS[id] || []), 'Printed neck label']);
function whyHTML(p) {
  const s = season(); const m = colourMatches(p, s).map(c => c.name);
  return `<div class="why"><h3>Key details</h3>
    <div class="why-tags">${(FACTS[p.id] || []).map(f => `<span>${esc(f)}</span>`).join('')}<span>Printed to order</span></div>
    <div class="why-cols">${colorsOf(p).map(c => `<span class="cchip${m.includes(c.name) ? ' ok' : ''}"><i style="background:${c.hex}"></i>${esc(c.name)}${m.includes(c.name) ? ' ✓' : ''}</span>`).join('')}</div>
    ${s ? `<p class="small">${m.length ? `✓ ${m.length === colorsOf(p).length ? 'All colours' : m.map(esc).join(', ')} suit${m.length === 1 ? 's' : ''} your <b>${SEASONS[s].name}</b> palette.` : `None of these colours are in your <b>${SEASONS[s].name}</b> palette — try it as an accent.`} <a href="#/quiz">Retake quiz</a></p>`
      : `<p class="small">Not sure which colour? <a href="#/quiz">Find your colour season →</a></p>`}</div>`;
}

/* ----- outfit builder ----- */
const SLOTS = [
  { id: 'top', name: 'Top', ids: () => P.filter(p => p.category === 'tops') },
  { id: 'bottom', name: 'Bottom / Dress', ids: () => P.filter(p => ['bottoms', 'dresses'].includes(p.category)) },
  { id: 'bag', name: 'Bag & Cap', ids: () => P.filter(p => p.category === 'bags' || p.id === 'p18') },
  { id: 'acc', name: 'Accessory & Shoes', ids: () => P.filter(p => (p.category === 'accessories' && !['p18', 'p34'].includes(p.id)) || ['p22', 'p23'].includes(p.id)) },
];
const slotOf = p => (SLOTS.find(s => s.ids().includes(p)) || {}).id;
const LOOKS = [
  { id: 'orchard', name: 'Orchard Weekend', for: 'Women', pieces: { top: ['p01', 'Light Pink'], bottom: ['p08', 'Light Blue'], bag: ['p18', 'Pink'], acc: ['p17', 'White'] } },
  { id: 'city', name: 'City Easy', for: 'Men', pieces: { top: ['p26', 'Sand'], bottom: ['p06', 'Sport Grey'], bag: ['p18', 'Stone'], acc: ['p14', 'Cream'] } },
  { id: 'cafe', name: 'Café Soft', for: 'Unisex', pieces: { top: ['p27', 'Light Pink'], bottom: ['p05', 'Blush Pink'], bag: ['p11', 'Natural'], acc: ['p16', 'Pink'] } },
  { id: 'night', name: 'Night Out', for: 'Women', pieces: { bottom: ['p09', 'Red'], bag: ['p13', ''], acc: ['p15', 'Silver tone'] } },
];
let outfit = store.get('lr_outfit_cur', {});
const saveCur = () => store.set('lr_outfit_cur', outfit);
const pieceThumb = (p, col) => { const c = colorsOf(p).find(x => x.name === col) || colorsOf(p)[0]; return c.thumb; };
const outfitTotal = o => Object.values(o).reduce((s, x) => { const p = byId(x.id); return s + (p ? priceIn(p) : 0); }, 0);
function lookCard(l) {
  const items = Object.values(l.pieces).map(([id, c]) => byId(id));
  return `<div class="look"><div class="look-grid">${Object.values(l.pieces).map(([id, c]) => `<img src="${pieceThumb(byId(id), c)}" alt="${esc(byId(id).name)}" loading="lazy" width="384" height="512">`).join('')}</div>
    <div class="look-b"><b>${esc(l.name)}</b><span class="small">${l.for} · ${items.length} pieces · ${fmt(items.reduce((s, p) => s + priceIn(p), 0))}</span>
    <button type="button" class="btn sm" data-look="${l.id}">Try this look</button></div></div>`;
}
function vOutfitTeaser() {
  return `<div class="sec-h"><h2>Build your outfit</h2><a href="#/outfit">Open builder</a></div>
  <div class="looks">${LOOKS.map(lookCard).join('')}</div>`;
}
function outfitCardHTML() {
  const ent = SLOTS.filter(s => outfit[s.id] && byId(outfit[s.id].id));
  return `<div class="ocard" id="ocard"><div class="ocard-h"><b>Your outfit</b><span>${ent.length} piece${ent.length === 1 ? '' : 's'} · <b id="oTotal">${fmt(outfitTotal(outfit))}</b></span></div>
  ${ent.length ? `<div class="opieces">${ent.map(s => { const x = outfit[s.id]; const p = byId(x.id); return `<div class="opiece"><img src="${pieceThumb(p, x.c)}" alt="" width="384" height="512"><div class="op-b"><span class="small">${s.name}</span><a href="#/p/${p.slug}">${esc(p.name)}</a><span>${fmt(priceIn(p))}</span>
      ${colorsOf(p).length > 1 ? `<select data-oc="${s.id}" aria-label="Colour">${colorsOf(p).map(c => `<option${c.name === x.c ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select>` : ''}
      ${Object.entries(p.options || {}).map(([k, vals]) => `<select data-oo="${s.id}" data-k="${esc(k)}" aria-label="${esc(k)}"><option value="">${esc(k)}…</option>${vals.map(v => `<option${(x.o || {})[k] === v ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select>`).join('')}
      </div><button type="button" class="x" data-orm="${s.id}" aria-label="Remove">×</button></div>`; }).join('')}</div>` : `<div class="empty small">Tap pieces below to build a look.</div>`}
  <div id="oErr" class="err"></div>
  <div class="ocard-a"><button type="button" class="btn ghost" id="oSave"${ent.length ? '' : ' disabled'}>Save outfit</button><button type="button" class="btn add" id="oAdd"${ent.length ? '' : ' disabled'}>Add whole outfit to cart</button></div></div>`;
}
function vOutfit() {
  const saved = store.get('lr_outfits', []);
  return `<div class="list-hd"><h1>Build your outfit</h1></div>
  <p class="small">Mix a top, bottom, bag or cap and an accessory. Prices are shown in your selected currency; checkout is in Naira.</p>
  <div id="ocardWrap">${outfitCardHTML()}</div>
  ${SLOTS.map(s => `<div class="sec-h"><h2>${s.name}</h2></div><div class="pick">${s.ids().map(p => `<button type="button" class="pk${outfit[s.id] && outfit[s.id].id === p.id ? ' on' : ''}" data-pick="${s.id}" data-id="${p.id}"><img src="${p.thumb}" alt="" loading="lazy" width="384" height="512"><span>${esc(p.name.replace('Lila Ridge ', ''))}</span><b>${fmt(priceIn(p))}</b></button>`).join('')}</div>`).join('')}
  <div class="sec-h"><h2>Ready-made looks</h2></div><div class="looks">${LOOKS.map(lookCard).join('')}</div>
  ${saved.length ? `<div class="sec-h"><h2>Saved outfits</h2></div><div class="saved">${saved.map((o, i) => `<div class="sv"><div class="sv-im">${Object.values(o.pieces).slice(0, 4).map(x => byId(x.id) ? `<img src="${pieceThumb(byId(x.id), x.c)}" alt="">` : '').join('')}</div><div><b>${esc(o.name)}</b><div class="small">${Object.keys(o.pieces).length} pieces · ${fmt(outfitTotal(o.pieces))}</div><button type="button" class="btn sm" data-load="${i}">Load</button> <button type="button" class="rm" data-del="${i}">Delete</button></div></div>`).join('')}</div>` : ''}`;
}
function loadLook(id) { const l = LOOKS.find(x => x.id === id); if (!l) return; outfit = {}; Object.entries(l.pieces).forEach(([s, [pid, c]]) => outfit[s] = { id: pid, c: c || colorsOf(byId(pid))[0].name, o: {} }); saveCur(); }
function bindOutfit() {
  const rc = () => { $('#ocardWrap').innerHTML = outfitCardHTML(); bindCard(); };
  const bindCard = () => {
    document.querySelectorAll('[data-orm]').forEach(b => b.onclick = () => { delete outfit[b.dataset.orm]; saveCur(); render(); });
    document.querySelectorAll('[data-oc]').forEach(sl => sl.onchange = () => { outfit[sl.dataset.oc].c = sl.value; saveCur(); rc(); });
    document.querySelectorAll('[data-oo]').forEach(sl => sl.onchange = () => { const x = outfit[sl.dataset.oo]; x.o = x.o || {}; x.o[sl.dataset.k] = sl.value; saveCur(); const e = $('#oErr'); if (e) e.textContent = ''; });
    const sv = $('#oSave'); if (sv) sv.onclick = () => { const list = store.get('lr_outfits', []); list.unshift({ name: 'My outfit ' + (list.length + 1), pieces: JSON.parse(JSON.stringify(outfit)) }); store.set('lr_outfits', list.slice(0, 12)); toast('Outfit saved'); render(); };
    const ad = $('#oAdd'); if (ad) ad.onclick = () => {
      const miss = []; Object.entries(outfit).forEach(([s, x]) => { const p = byId(x.id); Object.keys(p.options || {}).forEach(k => { if (!(x.o || {})[k]) miss.push(p.name.replace('Lila Ridge ', '') + ' ' + k.toLowerCase()); }); });
      if (miss.length) { $('#oErr').textContent = 'Please choose: ' + miss.join(', '); return; }
      Object.values(outfit).forEach(x => addToCart(x.id, { Colour: x.c, ...(x.o || {}) }, 1)); toast('Outfit added to cart'); openDrawer();
    };
  };
  bindCard();
  document.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { const s = b.dataset.pick, id = b.dataset.id; if (outfit[s] && outfit[s].id === id) delete outfit[s]; else outfit[s] = { id, c: colorsOf(byId(id))[0].name, o: {} }; saveCur(); const y = scrollY; render(); scrollTo(0, y); });
  document.querySelectorAll('[data-load]').forEach(b => b.onclick = () => { outfit = JSON.parse(JSON.stringify(store.get('lr_outfits', [])[+b.dataset.load].pieces)); saveCur(); render(); scrollTo(0, 0); });
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { const l = store.get('lr_outfits', []); l.splice(+b.dataset.del, 1); store.set('lr_outfits', l); render(); });
}
function completeLookHTML(p) {
  const my = slotOf(p); if (!my) return '';
  const look = LOOKS.find(l => Object.values(l.pieces).some(([id]) => id === p.id));
  let picks = look ? Object.entries(look.pieces).filter(([s, [id]]) => id !== p.id).map(([s, [id, c]]) => [byId(id), c]) : [];
  if (!picks.length) { const aud = (p.aud || [])[0]; picks = SLOTS.filter(s => s.id !== my).map(s => s.ids().find(x => (x.aud || []).includes(aud)) || s.ids()[0]).filter(Boolean).map(x => [x, colorsOf(x)[0].name]); }
  return `<div class="sec-h"><h2>Complete the look</h2><a href="#/outfit" data-startlook="${p.id}">Build outfit</a></div>
  <div class="ctl">${picks.slice(0, 4).map(([x, c]) => `<a class="ctl-i" href="#/p/${x.slug}"><img src="${pieceThumb(x, c)}" alt="${esc(x.name)}" loading="lazy" width="384" height="512"><span>${esc(x.name.replace('Lila Ridge ', ''))}</span><b>${fmt(priceIn(x))}</b></a>`).join('')}
  <button type="button" class="ctl-i ctl-add" data-startlook="${p.id}"><span class="plus">＋</span><span>Start an outfit with this</span></button></div>`;
}
function startLook(pid) {
  const p = byId(pid); const look = LOOKS.find(l => Object.values(l.pieces).some(([id]) => id === pid));
  if (look) loadLook(look.id); else outfit = {};
  const s = slotOf(p); if (s) outfit[s] = { id: pid, c: (outfit[s] && outfit[s].id === pid) ? outfit[s].c : colorsOf(p)[0].name, o: {} };
  saveCur(); location.hash = '#/outfit';
}

/* ----- colour season quiz ----- */
const QUIZ = [
  { q: 'Look at the veins on your inner wrist in daylight. They look mostly…', a: [['Blue or purple', { w: -2 }], ['Green or olive', { w: 2 }], ['A mix / hard to tell', { w: 0 }]] },
  { q: 'Which jewellery makes your skin look brighter?', a: [['Silver / platinum', { w: -2 }], ['Gold / bronze', { w: 2 }], ['Both look fine', { w: 0 }]] },
  { q: 'Your natural hair colour is closest to…', a: [['Light blonde / ash brown', { d: -1, w: -1 }], ['Golden blonde / strawberry / auburn', { d: -1, w: 1 }], ['Medium–warm brown / chestnut', { d: 1, w: 1 }], ['Dark brown / black', { d: 2 }]] },
  { q: 'Your eyes are closest to…', a: [['Light blue / grey', { d: -1, w: -1 }], ['Green / hazel / light warm brown', { d: 0, w: 1 }], ['Deep brown / black', { d: 2 }], ['Clear bright blue or icy green', { d: 1, w: -1 }]] },
  { q: 'In the sun, your skin usually…', a: [['Burns easily, tans lightly', { d: -1 }], ['Tans golden quite easily', { w: 1 }], ['Deepens richly, rarely burns', { d: 1 }]] },
];
function seasonFrom(ans) {
  let w = 0, d = 0; ans.forEach((ai, qi) => { const e = QUIZ[qi].a[ai][1]; w += e.w || 0; d += e.d || 0; });
  return w >= 0 ? (d > 0 ? 'autumn' : 'spring') : (d > 0 ? 'winter' : 'summer');
}
let quizAns = [];
const sw = arr => `<div class="pal">${arr.map(([n, h]) => `<span><i style="background:${h}"></i>${n}</span>`).join('')}</div>`;
function seasonResult(s) {
  const S = SEASONS[s]; const items = P.filter(p => colourMatches(p, s).length);
  return `<div class="season-card ${s}"><span class="kicker">Your colour season</span><h2>${S.name}</h2><p>${S.blurb}</p>
    <h3>Colours that suit you</h3>${sw(S.suits)}<h3>Neutrals</h3>${sw(S.neutrals)}<h3>Wear sparingly</h3>${sw(S.sparing)}
    <div class="hero-btns"><a class="btn" href="#/palette">Shop my palette (${items.length})</a><button type="button" class="btn ghost" id="qRetake">Retake quiz</button></div></div>
    <div class="sec-h"><h2>Matches your palette</h2></div><div class="grid">${items.slice(0, 8).map(p => card(p)).join('')}</div>`;
}
function vQuiz() {
  const s = season();
  if (s && quizAns.length === 0 && !vQuiz.forceNew) return `<div class="list-hd"><h1>Find your colour season</h1></div>${seasonResult(s)}${quizNote()}`;
  const i = quizAns.length;
  if (i >= QUIZ.length) { const r = seasonFrom(quizAns); store.set('lr_season', r); quizAns = []; vQuiz.forceNew = false; return `<div class="list-hd"><h1>Find your colour season</h1></div>${seasonResult(r)}${quizNote()}`; }
  const q = QUIZ[i];
  return `<div class="list-hd"><h1>Find your colour season</h1></div>
  <div class="quiz"><div class="qbar"><i style="width:${(i / QUIZ.length) * 100}%"></i></div><span class="small">Question ${i + 1} of ${QUIZ.length}</span>
  <h2>${esc(q.q)}</h2><div class="qopts">${q.a.map(([t], k) => `<button type="button" class="qopt" data-qa="${k}">${esc(t)}</button>`).join('')}</div>
  ${i ? '<button type="button" class="rm" id="qBack">← Back</button>' : ''}</div>${quizNote()}`;
}
const quizNote = () => `<p class="small quiz-note">A quick, just-for-fun style guide based only on your answers — no photos, no camera, nothing leaves your device. Your result is saved in this browser.</p>`;
function bindQuiz() {
  document.querySelectorAll('[data-qa]').forEach(b => b.onclick = () => { quizAns.push(+b.dataset.qa); render(); });
  const bk = $('#qBack'); if (bk) bk.onclick = () => { quizAns.pop(); render(); };
  const rt = $('#qRetake'); if (rt) rt.onclick = () => { quizAns = []; vQuiz.forceNew = true; render(); };
}
function vQuizTeaser() {
  const s = season();
  return `<a class="quiz-teaser" href="#/quiz"><div><span class="kicker">2-minute quiz</span><b>${s ? `You're a ${SEASONS[s].name}` : 'Find your colour season'}</b><span class="small">${s ? 'See pieces in your palette →' : 'Spring, Summer, Autumn or Winter? 5 quick questions →'}</span></div>
  <div class="qt-sw">${(s ? SEASONS[s].suits : [['', '#F7B9C8'], ['', '#CDB7E6'], ['', '#97A393'], ['', '#1A2237']]).slice(0, 4).map(([, h]) => `<i style="background:${h}"></i>`).join('')}</div></a>`;
}

/* ----- wishlist hearts on cards (delegated) ----- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-wish]'); if (b) {
    e.preventDefault(); e.stopPropagation();
    const w = wish.get(); const id = b.dataset.wish; const i = w.indexOf(id); if (i >= 0) w.splice(i, 1); else w.push(id); wish.set(w);
    document.querySelectorAll(`[data-wish="${id}"]`).forEach(x => { x.classList.toggle('on', i < 0); x.setAttribute('aria-pressed', String(i < 0)); });
    toast(i < 0 ? 'Saved' : 'Removed from Saved'); if (/^#\/(wishlist|saved)/.test(location.hash)) render(); return;
  }
  const qa = e.target.closest('[data-qadd]'); if (qa) {
    e.preventDefault(); const p = byId(qa.dataset.qadd); if (!p) return;
    if (Object.keys(p.options || {}).length) { toast('Choose your ' + Object.keys(p.options).join(' & ').toLowerCase()); location.hash = '#/p/' + p.slug; return; }
    addToCart(p.id, { Colour: colorsOf(p)[0].name }, 1); openDrawer(); return;
  }
  const lk = e.target.closest('[data-look]'); if (lk) { loadLook(lk.dataset.look); if (location.hash === '#/outfit') { render(); scrollTo(0, 0); } else location.hash = '#/outfit'; return; }
  const sl = e.target.closest('[data-startlook]'); if (sl) { e.preventDefault(); startLook(sl.dataset.startlook); return; }
  const pt = e.target.closest('#palToggle'); if (pt) { paletteOnly = !paletteOnly; render(); }
});

/* ---------- v8: Saved + collections, plain-words search, orders & tracking ---------- */
const ICON = {
  plus: '<svg class="lucide" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
  back: '<svg class="lucide" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
};
// Collections live only in this browser (localStorage): [{ id, name, items: [productId] }]
const colls = { get: () => store.get('lr_collections', []), set: v => store.set('lr_collections', v) };
const mosaic = ids => { const im = ids.map(byId).filter(Boolean).slice(0, 4); return `<div class="mosaic n${Math.max(1, im.length)}">${im.length ? im.map(p => `<img src="${p.thumb}" alt="" loading="lazy">`).join('') : '<span class="mz-empty">No items yet</span>'}</div>`; };
function vSaved(cid) {
  const w = wish.get(); const items = P.filter(p => w.includes(p.id)); const cs = colls.get();
  if (cid) {
    const c = cs.find(x => x.id === cid); if (!c) return vNotFound();
    const its = c.items.map(byId).filter(Boolean);
    return `<div class="pg-hd"><a class="icon-btn" href="#/saved" aria-label="Back to Saved">${ICON.back}</a><h1>${esc(c.name)}</h1></div>
    <p class="small">${its.length} item${its.length === 1 ? '' : 's'} · saved on this device</p>
    ${its.length ? `<div class="grid">${its.map(p => card(p, null, `<button type="button" class="link-btn" data-cdrop="${p.id}">Remove from collection</button>`)).join('')}</div>` : `<div class="empty">This collection is empty. Heart items, then add them here from <a href="#/saved">Saved</a>.</div>`}
    <div class="coll-actions"><button type="button" class="btn ghost sm" id="cRename">Rename</button><button type="button" class="btn ghost sm" id="cDelete">Delete collection</button></div>`;
  }
  return `<div class="pg-hd"><h1>Saved</h1></div>
  <div class="sec-h"><h2>Collections</h2></div>
  <div class="hrow colls">
    <button type="button" class="coll new" id="newColl"><div class="mosaic n1"><span class="mz-plus">${ICON.plus}</span></div><b>New collection</b><span class="small">Group your saved items</span></button>
    ${cs.map(c => `<a class="coll" href="#/saved/${c.id}"><div class="mosaic-wrap">${mosaic(c.items)}</div><b>${esc(c.name)}</b><span class="small">${c.items.filter(byId).length} item${c.items.length === 1 ? '' : 's'}</span></a>`).join('')}
  </div>
  <div class="sec-h"><h2>All saved <span class="small">(${items.length})</span></h2></div>
  ${items.length ? `<div class="grid">${items.map(p => card(p, null, `<button type="button" class="link-btn" data-cpick="${p.id}">＋ Add to collection</button>`)).join('')}</div>`
    : `<div class="empty"><p>Nothing saved yet.</p><p class="small">Tap the heart on any item to save it here.</p><a class="btn" href="#/">Start browsing</a></div>`}
  <p class="small">Saved items and collections stay on this device only. No account needed.</p>`;
}
function sheet(html) {
  closeSheet(); const d = document.createElement('div'); d.className = 'sheet-wrap'; d.id = 'sheet';
  d.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`; document.body.appendChild(d);
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-sclose]')) closeSheet(); });
  const i = d.querySelector('input'); if (i) setTimeout(() => i.focus(), 50); return d;
}
function closeSheet() { const d = $('#sheet'); if (d) d.remove(); }
function newCollectionSheet(preselect) {
  const items = P.filter(p => wish.get().includes(p.id));
  const d = sheet(`<h2>New collection</h2><form id="ncForm"><label class="f"><span>Name</span><input id="ncName" maxlength="40" placeholder="e.g. Autumn wishlist" required></label>
    ${items.length ? `<p class="small">Choose saved items to add</p><div class="pick-grid">${items.map(p => `<label class="pk-it"><input type="checkbox" value="${p.id}"${p.id === preselect ? ' checked' : ''}><img src="${p.thumb}" alt=""><span>${esc(p.name.replace('Lila Ridge ', ''))}</span></label>`).join('')}</div>` : '<p class="small">Heart some items first, then add them to this collection.</p>'}
    <div class="sheet-act"><button type="button" class="btn ghost" data-sclose>Cancel</button><button class="btn">Create</button></div></form>`);
  d.querySelector('#ncForm').onsubmit = e => {
    e.preventDefault(); const name = d.querySelector('#ncName').value.trim(); if (!name) return;
    const ids = [...d.querySelectorAll('input[type=checkbox]:checked')].map(x => x.value);
    const cs = colls.get(); cs.push({ id: 'c' + Date.now().toString(36), name, items: ids }); colls.set(cs); closeSheet(); toast('Collection created'); render();
  };
}
function pickCollectionSheet(pid) {
  const cs = colls.get(); const p = byId(pid);
  if (!cs.length) return newCollectionSheet(pid);
  const d = sheet(`<h2>Add to collection</h2><p class="small">${esc(p.name)}</p><div class="cl-list">${cs.map(c => `<label class="cl-it"><input type="checkbox" value="${c.id}"${c.items.includes(pid) ? ' checked' : ''}><span class="mosaic-wrap sm">${mosaic(c.items)}</span><b>${esc(c.name)}</b></label>`).join('')}</div>
    <button type="button" class="link-btn" id="clNew">＋ New collection</button><div class="sheet-act"><button type="button" class="btn" data-sclose>Done</button></div>`);
  d.querySelectorAll('.cl-it input').forEach(x => x.onchange = () => { const l = colls.get(); const c = l.find(y => y.id === x.value); c.items = c.items.filter(y => y !== pid); if (x.checked) c.items.push(pid); colls.set(l); toast(x.checked ? 'Added to ' + c.name : 'Removed from ' + c.name); });
  d.querySelector('#clNew').onclick = () => newCollectionSheet(pid);
  d.addEventListener('click', e => { if (e.target.closest('[data-sclose]')) render(); });
}
function bindSaved(cid) {
  const n = $('#newColl'); if (n) n.onclick = () => newCollectionSheet();
  document.querySelectorAll('[data-cpick]').forEach(b => b.onclick = () => pickCollectionSheet(b.dataset.cpick));
  document.querySelectorAll('[data-cdrop]').forEach(b => b.onclick = () => { const l = colls.get(); const c = l.find(x => x.id === cid); c.items = c.items.filter(x => x !== b.dataset.cdrop); colls.set(l); render(); });
  const rn = $('#cRename'); if (rn) rn.onclick = () => {
    const c = colls.get().find(x => x.id === cid);
    const d = sheet(`<h2>Rename collection</h2><form id="rnForm"><label class="f"><span>Name</span><input id="rnName" maxlength="40" value="${esc(c.name)}" required></label><div class="sheet-act"><button type="button" class="btn ghost" data-sclose>Cancel</button><button class="btn">Save</button></div></form>`);
    d.querySelector('#rnForm').onsubmit = e => { e.preventDefault(); const v = d.querySelector('#rnName').value.trim(); if (!v) return; const l = colls.get(); l.find(x => x.id === cid).name = v; colls.set(l); closeSheet(); render(); };
  };
  const dl = $('#cDelete'); if (dl) dl.onclick = () => {
    const d = sheet(`<h2>Delete this collection?</h2><p class="small">Your saved items stay in Saved.</p><div class="sheet-act"><button type="button" class="btn ghost" data-sclose>Cancel</button><button type="button" class="btn" id="cdYes">Delete</button></div>`);
    d.querySelector('#cdYes').onclick = () => { colls.set(colls.get().filter(x => x.id !== cid)); closeSheet(); location.hash = '#/saved'; };
  };
}

/* ----- plain-words search (all in the browser: keyword + tag matching, no AI service) ----- */
const S_STOP = new Set("a an and or the for me my i im i'm to of in on at with some something anything help find show looking look want need please can could you get any that this these is are be it its new nice good great cute item items thing things stuff like would love buy shop what which who our your from by as just really very".split(' '));
const S_CONCEPTS = [
  { w: ['autumn', 'fall'], label: 'Autumn', season: 'autumn', types: ['hoodie', 'long sleeve', 'jogger', 'sweatpants', 'blanket', 'socks', 'mug', 'slippers', 'leggings'] },
  { w: ['winter', 'christmas', 'cold', 'warm'], label: 'Winter / warm', season: 'winter', types: ['hoodie', 'long sleeve', 'blanket', 'socks', 'slippers', 'mug', 'jogger'] },
  { w: ['summer', 'hot', 'sunny'], label: 'Summer', season: 'summer', types: ['tee', 'tank', 'shorts', 'flip flop', 'tumbler', 'bottle', 'hat', 'tote', 'dress', 'skirt'] },
  { w: ['spring'], label: 'Spring', season: 'spring', types: ['tee', 'crop', 'dress', 'skirt', 'hat', 'tote', 'scrunchie'] },
  { w: ['cosy', 'cozy', 'comfy', 'comfortable', 'lounge', 'relax', 'relaxing'], label: 'Cosy', types: ['hoodie', 'blanket', 'slippers', 'socks', 'jogger', 'sweatpants', 'pillowcase', 'leggings'] },
  { w: ['gift', 'gifts', 'present', 'presents', 'birthday', 'surprise'], label: 'Gift ideas', cats: ['accessories', 'home', 'stickers', 'bags'] },
  { w: ['home', 'house', 'room', 'bedroom'], label: 'Home', cats: ['home'] },
  { w: ['coffee', 'tea', 'drink', 'drinks', 'water', 'kitchen', 'hydrate'], label: 'Drinks', types: ['mug', 'tumbler', 'bottle'] },
  { w: ['gym', 'workout', 'sport', 'sports', 'running', 'yoga', 'fitness', 'active'], label: 'Active', types: ['leggings', 'jogger', 'tank', 'bottle', 'scrunchie', 'socks', 'shorts'] },
  { w: ['beach', 'holiday', 'vacation', 'travel', 'trip', 'pool'], label: 'Travel & holiday', types: ['flip flop', 'tote', 'tank', 'shorts', 'bottle', 'tumbler', 'hat', 'makeup bag', 'cosmetic', 'fanny pack'] },
  { w: ['work', 'office', 'school', 'college', 'uni', 'university', 'desk'], label: 'Work & school', types: ['tote', 'mug', 'tumbler', 'bottle', 'phone case', 'sticker'] },
  { w: ['car', 'drive', 'driving', 'keys'], label: 'Car & keys', types: ['steering', 'keychain'] },
  { w: ['jewellery', 'jewelry', 'necklace', 'bracelet', 'charm'], label: 'Jewellery', types: ['necklace', 'bracelet', 'charm'] },
  { w: ['hair'], label: 'Hair', types: ['scrunchie', 'pillowcase'] },
  { w: ['sleep', 'bed', 'night', 'bedtime'], label: 'Bedtime', types: ['pillowcase', 'slippers', 'blanket', 'socks'] },
  { w: ['shoes', 'sneakers', 'feet', 'footwear'], label: 'Feet', types: ['slippers', 'flip flop', 'socks', 'shoe lace', 'sneaker'] },
  { w: ['top', 'tops', 'shirt', 'tshirt', 't-shirt'], label: 'Tops', cats: ['tops'] },
  { w: ['bag', 'bags', 'purse'], label: 'Bags', cats: ['bags'] },
  { w: ['accessory', 'accessories'], label: 'Accessories', cats: ['accessories'] },
  { w: ['sticker', 'stickers', 'decal'], label: 'Stickers', cats: ['stickers'] },
];
const S_AUD = [
  { w: ['kid', 'kids', 'child', 'children', 'daughter', 'son', 'girl', 'boy', 'toddler', 'youth', 'niece', 'nephew'], aud: 'kids', label: 'Kids' },
  { w: ['men', 'man', 'him', 'his', 'husband', 'dad', 'father', 'brother', 'boyfriend', 'guy', 'guys', 'mens', "men's"], aud: 'men', label: 'Men' },
  { w: ['women', 'woman', 'her', 'wife', 'mum', 'mom', 'mother', 'sister', 'girlfriend', 'ladies', 'lady', 'womens', "women's"], aud: 'women', label: 'Women' },
];
const S_COLOURS = ['pink', 'black', 'white', 'cream', 'sage', 'lilac', 'blue', 'navy', 'red', 'grey', 'gray', 'sand', 'beige', 'stone', 'mint', 'rose', 'blush', 'natural', 'gold', 'silver', 'clear', 'holographic', 'rust', 'green', 'purple'];
const S_SUGGEST = ['help me find something for autumn', 'a gift for my mum', 'cosy things for home', 'something for my daughter', 'pink accessories', 'gifts under $30'];
const stem = w => w.length > 4 && w.endsWith('es') && !w.endsWith('ses') ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w;
const hay = p => (p.name + ' ' + p.description + ' ' + p.category + ' ' + colorsOf(p).map(c => c.name).join(' ') + ' ' + (p.aud || []).join(' ') + ' ' + (FACTS[p.id] || []).join(' ')).toLowerCase();
function searchP(qRaw) {
  const q = qRaw.toLowerCase().replace(/[’']/g, "'").trim();
  const out = { concepts: [], aud: null, max: null, words: [], groups: [] };
  const m = q.match(/(?:under|below|less than|up to|max(?:imum)?)\s*([$£€₦¥])?\s*(\d[\d,.]*)/);
  if (m) out.max = parseFloat(m[2].replace(/,/g, ''));
  const toks = q.replace(/(?:under|below|less than|up to|max(?:imum)?)\s*[$£€₦¥]?\s*\d[\d,.]*/, ' ').split(/[^a-z0-9'\-]+/).filter(Boolean);
  if (/\b(cheap|budget|affordable|inexpensive)\b/.test(q) && out.max == null) out.max = roundTo(20 * rates[currency], currency);
  const colours = [];
  for (const t of toks) {
    if (S_STOP.has(t) || /^\d+$/.test(t) || ['cheap', 'budget', 'affordable', 'inexpensive'].includes(t)) continue;
    const c = S_CONCEPTS.find(x => x.w.includes(t)); if (c) { if (!out.concepts.includes(c)) out.concepts.push(c); continue; }
    const a = S_AUD.find(x => x.w.includes(t)); if (a) { out.aud = a; continue; }
    const st = stem(t); if (S_COLOURS.includes(st) || S_COLOURS.includes(t)) { colours.push(st === 'gray' ? 'grey' : st); continue; }
    out.words.push(st);
  }
  const scored = [];
  for (const p of P) {
    if (out.aud && !((p.aud || []).includes(out.aud.aud) || ((p.aud || []).includes('unisex') && out.aud.aud !== 'kids') || (out.aud.aud !== 'kids' && ['home', 'accessories', 'stickers', 'bags'].includes(p.category) && !(p.aud || []).includes('kids')))) continue;
    if (out.max != null && priceIn(p) > out.max) continue;
    const h = hay(p), nm = p.name.toLowerCase(); let sc = 0, col = null;
    for (const c of out.concepts) {
      if (c.types && c.types.some(t => nm.includes(t))) sc += 4; else if (c.types && c.types.some(t => h.includes(t))) sc += 1;
      if (c.cats && c.cats.includes(p.category)) sc += 3;
      if (c.season) { const mm = colourMatches(p, c.season); if (mm.length) { sc += 2; col = col || mm[0].name; } }
    }
    const core = sc;
    for (const cw of colours) { const mc = colorsOf(p).find(c => c.name.toLowerCase().includes(cw)); if (mc) { sc += 4; col = mc.name; } }
    for (const w of out.words) { if (nm.includes(w)) sc += 5; else if (h.includes(w)) sc += 1; }
    const needs = out.concepts.length + colours.length + out.words.length;
    if (out.concepts.length + out.words.length && core === 0 && !out.words.some(w => h.includes(w))) continue;
    if (needs && sc === 0) continue;
    if (colours.length && !colours.some(cw => colorsOf(p).some(c => c.name.toLowerCase().includes(cw)))) continue;
    scored.push({ p, sc, col });
  }
  scored.sort((a, b) => b.sc - a.sc);
  const GN = { tops: 'Tops', bottoms: 'Pants & skirts', dresses: 'Dresses', bags: 'Bags', accessories: 'Accessories', home: 'Home & living', stickers: 'Stickers' };
  const g = {}; scored.forEach(x => (g[x.p.category] = g[x.p.category] || []).push(x));
  out.groups = Object.entries(g).sort((a, b) => b[1][0].sc - a[1][0].sc || b[1].length - a[1].length).map(([k, v]) => ({ name: GN[k] || k, items: v }));
  out.colours = colours; out.count = scored.length; return out;
}
function vSearch(q) {
  const r = q.trim() ? searchP(q) : null;
  const understood = r ? [...r.concepts.map(c => c.label), ...(r.aud ? [r.aud.label] : []), ...r.colours.map(c => c[0].toUpperCase() + c.slice(1)), ...r.words.map(w => '“' + w + '”'), ...(r.max != null ? ['Under ' + fmt(r.max)] : [])] : [];
  return `<div class="pg-hd"><h1>Search</h1></div>
  <form class="big-search" id="sForm" role="search"><svg class="lucide" viewBox="0 0 24 24" aria-hidden="true"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg><input id="sq" type="search" value="${esc(q)}" placeholder="Try ‘something for autumn’" aria-label="Describe what you're looking for" autocomplete="off" enterkeyhint="search"></form>
  ${!r ? `<p class="small">Type in your own words. We match your words to product types, colours and who it's for.</p>
    <div class="sugg">${S_SUGGEST.map(s => `<a class="chip" href="#/search/${encodeURIComponent(s)}">${esc(s)}</a>`).join('')}</div>
    <div class="sec-h"><h2>Browse</h2></div><div class="sugg">${CHIPS.map(([id, n]) => `<a class="chip" href="#/s/${id}">${n}</a>`).join('')}</div>`
  : `${understood.length ? `<p class="understood"><span class="small">Showing:</span> ${understood.map(u => `<span class="pill">${esc(u)}</span>`).join('')}</p>` : ''}
    ${r.count ? r.groups.map(gp => `<section class="hsec"><div class="sec-h"><h2>${esc(gp.name)} <span class="small">(${gp.items.length})</span></h2></div>${row(gp.items.map(x => x.p), gp.items.map(x => x.col))}</section>`).join('')
      : `<div class="empty"><p>No matches for “${esc(q)}”.</p><p class="small">Try fewer words, a product type (hoodie, mug, tote) or a colour.</p><div class="sugg">${S_SUGGEST.slice(0, 4).map(s => `<a class="chip" href="#/search/${encodeURIComponent(s)}">${esc(s)}</a>`).join('')}</div></div>`}`}`;
}
function bindSearch() {
  const f = $('#sForm'); if (!f) return;
  f.onsubmit = e => { e.preventDefault(); const v = $('#sq').value.trim(); location.hash = '#/search' + (v ? '/' + encodeURIComponent(v) : ''); $('#sq').blur(); };
  if (!$('#sq').value) setTimeout(() => $('#sq').focus({ preventScroll: true }), 50);
}

/* ----- orders: saved on this device after a successful Paystack payment ----- */
// Statuses come from orders-status.json (the owner edits it and redeploys). See orders-checklist.md.
const ORDER_STEPS = [['placed', 'Order placed'], ['making', 'Being made'], ['shipped', 'Shipped'], ['delivered', 'Delivered']];
let orderStatus = null, orderStatusErr = false;
function syncOrders() {
  const o = store.get('lr_last_order', null); if (!o || !o.ref) return;
  const l = store.get('lr_orders', []); if (!l.some(x => x.ref === o.ref)) { l.unshift(o); store.set('lr_orders', l.slice(0, 50)); }
}
async function loadOrderStatus(force) {
  if (orderStatus && !force) return orderStatus;
  try { const r = await fetch('orders-status.json', { cache: 'no-store' }); if (!r.ok) throw 0; const d = await r.json(); orderStatus = d.orders || {}; orderStatusErr = false; }
  catch (e) { orderStatus = orderStatus || {}; orderStatusErr = true; }
  return orderStatus;
}
const safeUrl = u => /^https:\/\//i.test(u || '') ? u : '';
function statusHTML(ref) {
  const s = orderStatus ? orderStatus[ref] : null;
  const k = s && ORDER_STEPS.some(x => x[0] === s.status) ? s.status : 'placed';
  const idx = ORDER_STEPS.findIndex(x => x[0] === k);
  return `<div class="ost"><b class="ost-line">${ORDER_STEPS[idx][1]}</b>${s && s.updated ? `<span class="small"> · updated ${esc(s.updated)}</span>` : ''}
    <div class="obar" role="progressbar" aria-valuemin="1" aria-valuemax="4" aria-valuenow="${idx + 1}" aria-label="Order progress: ${ORDER_STEPS[idx][1]}"><i style="width:${(idx + 1) * 25}%"></i></div>
    <div class="osteps">${ORDER_STEPS.map(([, l], i) => `<span class="${i <= idx ? 'on' : ''}">${l}</span>`).join('')}</div>
    ${s && safeUrl(s.tracking_url) ? `<a class="btn sm" href="${esc(safeUrl(s.tracking_url))}" target="_blank" rel="noopener">Track parcel${s.carrier ? ' with ' + esc(s.carrier) : ''}</a>` : ''}
    ${!s && orderStatus && !orderStatusErr ? `<p class="small">No update yet. Status is updated by hand after production starts.</p>` : ''}</div>`;
}
const dateTxt = iso => { try { return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return ''; } };
function orderCard(o) {
  const items = o.items || []; const first = items[0] && byId(items[0].id);
  const n = items.reduce((a, i) => a + (i.qty || 1), 0);
  return `<div class="ocard2"><div class="oc-top"><div class="oc-im">${first ? `<img src="${colorThumb(first, items[0].colour)}" alt="">` : ''}${items.length > 1 ? `<span class="oc-more">+${items.length - 1}</span>` : ''}</div>
    <div class="oc-b"><b>${items.length ? esc(items[0].name) + (items.length > 1 ? ` + ${items.length - 1} more` : '') : 'Order'}</b>
    <span class="small">${n} item${n === 1 ? '' : 's'}${o.totalNGN ? ' · ' + fmt(o.totalNGN, 'NGN') : ''} · ${dateTxt(o.at)}</span>
    <span class="small">Ref: <span class="ref">${esc(o.ref)}</span></span></div></div>
    <div data-ost="${esc(o.ref)}">${statusHTML(o.ref)}</div></div>`;
}
function vOrders() {
  const l = store.get('lr_orders', []);
  return `<div class="pg-hd"><h1>Orders</h1></div>
  <form class="track" id="trackForm"><label for="tref"><b>Track my order</b><span class="small">Enter the Paystack reference from your receipt email.</span></label>
    <div class="track-row"><input id="tref" placeholder="Paystack reference" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn">Track</button></div></form>
  <div id="trackOut"></div>
  <div class="sec-h"><h2>On this device</h2></div>
  ${l.length ? `<div class="olist">${l.map(orderCard).join('')}</div>` : `<div class="empty"><p>No orders on this device yet.</p><p class="small">After you pay, your order is saved here automatically. Ordered on another phone or browser? Use Track my order above.</p></div>`}
  ${orderStatusErr ? '<p class="err">Could not load the latest order status. Please try again later.</p>' : ''}
  <p class="small">Order details are stored only in this browser. Production takes 2–7 business days, then shipping. Questions? Email <a href="mailto:${OWNER_EMAIL}">${OWNER_EMAIL}</a> with your reference.</p>`;
}
function bindOrders() {
  loadOrderStatus(true).then(() => document.querySelectorAll('[data-ost]').forEach(el => { el.innerHTML = statusHTML(el.dataset.ost); }));
  $('#trackForm').onsubmit = async e => {
    e.preventDefault(); const ref = $('#tref').value.trim(); const out = $('#trackOut'); if (!ref) { $('#tref').focus(); return; }
    out.innerHTML = '<p class="small">Checking…</p>'; await loadOrderStatus(true);
    const mine = store.get('lr_orders', []).find(o => o.ref === ref);
    if (orderStatusErr) out.innerHTML = '<p class="err">Could not load order status right now. Please try again later.</p>';
    else if (mine || orderStatus[ref]) out.innerHTML = mine ? orderCard(mine) : `<div class="ocard2"><div class="oc-b"><b>Order</b><span class="small">Ref: <span class="ref">${esc(ref)}</span></span></div>${statusHTML(ref)}</div>`;
    else out.innerHTML = `<div class="ocard2"><p><b>We couldn't find that reference yet.</b></p><p class="small">Check it matches your Paystack receipt. New orders can take a day or two to appear. You can also email <a href="mailto:${OWNER_EMAIL}?subject=Order%20${encodeURIComponent(ref)}">${OWNER_EMAIL}</a>.</p></div>`;
  };
}

/* ---------- router ---------- */
let lastRoute = '';
function bindCamp() {
  const t = $('#campTrack'), d = $('#campDots'); if (!t || !d) return;
  const dots = [...d.querySelectorAll('button')];
  const go = i => t.scrollTo({ left: i * t.clientWidth, behavior: 'smooth' });
  dots.forEach(b => b.onclick = () => go(+b.dataset.camp));
  t.addEventListener('scroll', () => { const i = Math.round(t.scrollLeft / Math.max(1, t.clientWidth)); dots.forEach((b, j) => b.classList.toggle('on', j === i)); }, { passive: true });
}
// Shop category tabs (design-polish): built from the categories that exist in the catalog.
const SHOP_TABS = [['#/all', 'All', 'all'], ['#/s/new', 'New in', 's-new'], ...CATS.filter(c => P.some(p => p.category === c.id)).map(c => ['#/c/' + c.id, c.name, 'c-' + c.id]), ['#/s/women', 'Women', 's-women'], ['#/s/men', 'Men', 's-men'], ['#/s/kids', 'Kids', 's-kids']];
const byIdSlugCat = slug => { const p = P.find(x => x.slug === slug); return p ? p.category : ''; };
function render() {
  syncOrders();
  const h = location.hash.replace(/^#\/?/, ''); const [r, a] = h.split('/');
  const main = $('#main'); let html, nav = 'home', chip = '', title = 'Lila Ridge — Everyday clothes & accessories, printed to order';
  switch (r) {
    case '': html = vHome(); break;
    case 'categories': html = vCategories(); nav = 'categories'; title = 'Categories · Lila Ridge'; break;
    case 'all': html = vList('All products', P); nav = 'categories'; chip = 'all'; title = 'All products · Lila Ridge'; break;
    case 's': { const s = SECTIONS.find(x => x.id === a); html = s ? vList(s.name, P.filter(s.f)) : vNotFound(); nav = 'categories'; chip = 's-' + a; title = (s ? s.name : 'Not found') + ' · Lila Ridge'; break; }
    case 'outfit': html = vOutfit(); nav = 'categories'; chip = 'outfit'; title = 'Build your outfit · Lila Ridge'; break;
    case 'quiz': html = vQuiz(); nav = 'categories'; chip = 'quiz'; title = 'Colour season quiz · Lila Ridge'; break;
    case 'palette': { const s = season(); html = s ? vList(SEASONS[s].name + ' palette', P.filter(p => colourMatches(p, s).length)) : vQuiz(); nav = 'categories'; chip = 'quiz'; title = 'My palette · Lila Ridge'; break; }
    case 'wishlist': case 'saved': html = vSaved(r === 'saved' ? a : ''); nav = 'saved'; title = 'Saved · Lila Ridge'; break;
    case 'orders': html = vOrders(); nav = 'orders'; title = 'Orders · Lila Ridge'; break;
    case 'c': { const c = CATS.find(x => x.id === a); html = c ? vList(c.name, P.filter(p => p.category === c.id)) : vNotFound(); nav = 'categories'; chip = a; title = (c ? c.name : 'Not found') + ' · Lila Ridge'; break; }
    case 'search': html = vSearch((() => { try { return decodeURIComponent(a || ''); } catch { return a || ''; } })()); nav = 'search'; title = 'Search · Lila Ridge'; break;
    case 'p': { html = vProduct(a); nav = 'categories'; const p = P.find(x => x.slug === a); chip = !p ? '' : p.category === 'home' ? 's-home' : ['bags', 'accessories', 'stickers'].includes(p.category) ? 's-accessories' : 's-' + (p.aud || ['all'])[0]; title = (p ? p.name : 'Not found') + ' · Lila Ridge'; break; }
    case 'cart': html = vCart(); nav = 'bag'; title = 'Checkout · Lila Ridge'; break;
    case 'thanks': html = vThanks(a); nav = 'orders'; title = 'Thank you · Lila Ridge'; break;
    case 'about': html = vAbout(); nav = 'contact'; title = 'About · Lila Ridge'; break;
    case 'shipping': html = vShipping(); nav = 'contact'; title = 'Shipping & Returns · Lila Ridge'; break;
    case 'faq': html = vFaq(); nav = 'contact'; chip = 'faq'; title = 'FAQ · Lila Ridge'; break;
    case 'contact': html = vContact(); nav = 'contact'; title = 'Contact · Lila Ridge'; break;
    default: html = vNotFound();
  }
  main.innerHTML = html; document.title = title;
  $('#chips').innerHTML = SHOP_TABS.map(([href, name, key]) => { const on = key === 'all' ? (r === 'all' || chip === 'all') : key.startsWith('c-') ? (r === 'c' && chip === key.slice(2)) || (r === 'p' && byIdSlugCat(a) === key.slice(2)) : r !== 'p' && chip === key; return `<a class="chip${on ? ' on' : ''}" href="${href}"${on ? ' aria-current="page"' : ''}>${name}</a>`; }).join('');
  document.body.classList.toggle('on-pdp', r === 'p'); document.body.classList.toggle('on-cart', r === 'cart' && cart.length > 0);
  document.querySelectorAll('.bnav a').forEach(x => x.classList.toggle('on', x.dataset.nav === nav));
  if (r === 'p') bindProduct(a);
  if (r === 'saved' || r === 'wishlist') bindSaved(r === 'saved' ? a : '');
  if (r === 'orders') bindOrders();
  if (r === 'search') bindSearch();
  if (r === 'cart') bindCart();
  if (r === 'outfit') bindOutfit();
  if (r === '' || r === 'home') bindCamp();
  if (r === 'quiz' || (r === 'palette' && !season())) bindQuiz();
  const s = $('#sort'); if (s) s.onchange = () => { sortMode = s.value; render(); };
  if (h !== lastRoute) { window.scrollTo(0, 0); lastRoute = h; }
  if ($('#drawer').classList.contains('open')) renderDrawer();
  updateCount();
}

/* ---------- init ---------- */
document.addEventListener('DOMContentLoaded', () => {
  $('#yr').textContent = new Date().getFullYear();
  const cs = $('#currency'); cs.value = currency;
  cs.onchange = () => { currency = cs.value; store.set('lr_currency', currency); render(); toast('Showing prices in ' + currency); };
  $('#cartBtn').onclick = openDrawer; $('#drawerClose').onclick = closeDrawer; $('#scrim').onclick = closeDrawer;
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
  $('#searchForm').onsubmit = e => { e.preventDefault(); const q = $('#q').value.trim(); location.hash = '#/search' + (q ? '/' + encodeURIComponent(q) : ''); $('#q').blur(); };
  window.addEventListener('hashchange', () => { closeDrawer(); render(); });
  render(); loadRates();
});

// Exposed for testing / debugging in the console.
window.LR = { detectCurrency, priceIn, surchargeUSD, surchargeNGN, totals, fmt, get rates() { return rates; }, get currency() { return currency; } };
