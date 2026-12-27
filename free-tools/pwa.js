/* Install support for the invoice app. Does nothing on pages without its manifest. */
(function () {
  'use strict';
  if (!document.querySelector('link[rel="manifest"]')) return;
  var T = window.HN_T || {}, NO = 'hn_inv_install_no', prompt = null;
  var base = location.pathname.indexOf('/hi/') === 0 ? '/hi/free-tools/' : '/free-tools/';
  var installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register(base + 'sw.js', { scope: base }).catch(function () {});
  function changed() { document.dispatchEvent(new Event('hn-install')); }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); prompt = e; changed(); });
  window.addEventListener('appinstalled', function () { prompt = null; installed = true; close(); changed(); });
  function can() { return !installed && (!!prompt || ios); }
  function close() { var el = document.getElementById('hnInstall'); if (el) el.remove(); }
  function later() { try { localStorage.setItem(NO, String(Date.now())); } catch (e) {} close(); }
  function esc(k) { var d = document.createElement('div'); d.textContent = T[k] || k; return d.innerHTML; }
  // "asked" is a tap on an Install button: explain the browser menu when there is no prompt to show.
  function open(asked) {
    if (!can() && !(asked && !installed)) return;
    close();
    var el = document.createElement('div'); el.id = 'hnInstall'; el.setAttribute('role', 'dialog');
    el.style.cssText = 'position:fixed;left:0;right:0;bottom:0;max-width:440px;margin:0 auto;z-index:1100;background:#fff;color:#17123F;border-radius:20px 20px 0 0;padding:20px;box-shadow:0 -10px 40px rgba(23,18,63,.22);font-family:Inter,"Noto Sans Devanagari",sans-serif';
    var btn = 'display:block;width:100%;border:0;border-radius:30px;padding:14px;margin-top:14px;font:inherit;font-weight:700;cursor:pointer;background:#5B25C9;color:#fff';
    el.innerHTML = '<div style="display:flex;gap:14px;align-items:center"><img src="/free-tools/app-icon-192.png" alt="" width="56" height="56" style="border-radius:14px"><div><b style="font-size:17px">HisaabNow Invoice</b><div style="font-size:14px;color:#514D70">' + esc('appSub') + '</div></div></div>' +
      (prompt ? '<p style="font-size:14px;color:#514D70;margin:10px 0 0">' + esc('appWhy') + '</p><button type="button" data-go style="' + btn + '">' + esc('appInstall') + '</button>'
        : !ios ? '<p style="font-size:15px;margin:12px 0 0">' + esc('appMenu') + '</p>'
        : '<ol style="font-size:15px;line-height:2;padding-left:20px;margin:12px 0 0"><li>' + esc('ios1') + '</li><li>' + esc('ios2') + '</li><li>' + esc('ios3') + '</li></ol>') +
      '<button type="button" data-no style="' + btn + ';background:none;color:#5B25C9;margin-top:4px">' + esc(prompt ? 'appLater' : 'appGot') + '</button>';
    el.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target.closest('[data-no]')) return later();
      if (e.target.closest('[data-go]') && prompt) { var p = prompt; prompt = null; p.prompt(); p.userChoice.then(function (c) { if (c.outcome !== 'accepted') later(); else close(); changed(); }); }
    });
    document.body.appendChild(el);
  }
  // Offered after a save, and not again for two weeks once dismissed.
  function auto() {
    var no = 0; try { no = Number(localStorage.getItem(NO)) || 0; } catch (e) {}
    if (Date.now() - no > 14 * 864e5) open();
  }
  // The masthead button. Inside the installed app there is nothing to install, so it goes away.
  [].forEach.call(document.querySelectorAll('[data-install]'), function (b) { b.hidden = installed; b.addEventListener('click', function () { open(true); }); });
  window.addEventListener('appinstalled', function () { [].forEach.call(document.querySelectorAll('[data-install]'), function (b) { b.hidden = true; }); });
  // Sent here by an Install button on another page: show the popup once the browser's prompt is in,
  // or after a short wait show the manual steps.
  if (/[?&]install=1/.test(location.search) && !installed) {
    var shown = false, show = function () { if (!shown) { shown = true; open(true); } };
    document.addEventListener('hn-install', function () { if (prompt) { shown = false; show(); } });
    if (ios) show(); else setTimeout(show, 2500);
  }
  window.HNInstall = { can: can, open: open, auto: auto };
})();
