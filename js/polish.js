/* Lila Ridge design polish (presentation only).
   Adds Lucide icons and small trust cues to markup that app.js renders.
   Does not touch prices, shipping data, cart logic or the Paystack payment flow. */
(function () {
  'use strict';
  var P = {
    printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    check: '<path d="M20 6 9 17l-5-5"/>'
  };
  function icon(name, cls) {
    return '<svg class="lucide ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + P[name] + '</svg>';
  }

  function decorateTrust() {
    var cells = document.querySelectorAll('.trust > div');
    if (!cells.length) return;
    var names = ['printer', 'lock', 'truck'];
    cells.forEach(function (c, i) {
      if (c.querySelector('.trust-ic')) return;
      var wrap = document.createElement('span');
      wrap.className = 'trust-ic';
      wrap.innerHTML = icon(names[i] || 'shield');
      c.insertBefore(wrap, c.firstChild);
    });
  }

  function decoratePay() {
    var btn = document.getElementById('payBtn');
    if (btn && btn.tagName === 'BUTTON' && !btn.querySelector('.pay-ic')) {
      btn.insertAdjacentHTML('afterbegin', icon('lock', 'pay-ic'));
    }
    var note = btn && btn.parentNode ? btn.parentNode.querySelector('p.small') : null;
    if (note && /Secured by Paystack/.test(note.textContent) && !note.querySelector('.pay-ic')) {
      note.insertAdjacentHTML('afterbegin', icon('shield', 'pay-ic'));
      note.classList.add('secure-note');
    }
    var go = document.getElementById('cobarBtn');
    if (go && !go.querySelector('.pay-ic')) go.insertAdjacentHTML('afterbegin', icon('lock', 'pay-ic'));
  }

  function decorateStartHere() {
    document.querySelectorAll('.start-ship').forEach(function (el) {
      if (el.querySelector('.pay-ic')) return;
      el.insertAdjacentHTML('afterbegin', icon('truck', 'pay-ic'));
    });
  }

  function footerLogo() {
    var img = document.querySelector('.ftr img');
    if (img && /logo-A-ink/.test(img.getAttribute('src') || '')) img.src = 'images/brand/v14/logo-A-cream.webp';
  }

  function decorateToast() {
    var t = document.getElementById('toast');
    if (!t || t.dataset.polished) return;
    t.dataset.polished = '1';
    new MutationObserver(function () {
      var txt = t.querySelector('.toast-txt');
      if (!txt) {
        var msg = t.textContent;
        t.textContent = '';
        t.insertAdjacentHTML('beforeend', icon('check', 'toast-ic') + '<span class="toast-txt"></span>');
        t.querySelector('.toast-txt').textContent = msg;
      }
    }).observe(t, { childList: true, characterData: true, subtree: false });
  }

  var queued = false;
  function run() {
    queued = false;
    try { decorateTrust(); decoratePay(); decorateStartHere(); decorateToast(); footerLogo(); } catch (e) { /* never block the store */ }
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(run); } }

  function start() {
    run();
    var main = document.getElementById('main');
    if (main) new MutationObserver(schedule).observe(main, { childList: true, subtree: true });
    var ft = document.getElementById('drawerFt');
    if (ft) new MutationObserver(schedule).observe(ft, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
