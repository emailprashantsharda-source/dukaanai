/* Install support for the invoice app. Does nothing on pages without its manifest. */
(function () {
  'use strict';
  if (!document.querySelector('link[rel="manifest"]')) return;
  var T = window.HN_T || {}, NO = 'hn_inv_install_no', prompt = null;
  var base = location.pathname.indexOf('/hi/') === 0 ? '/hi/free-tools/' : '/free-tools/';
  var installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register(base + 'sw.js', { scope: base }).catch(function () {});
  // Counted once per phone: the first time the installed app is opened, with the page that brought them.
  function firstOpen() {
    try {
      if (localStorage.getItem('hn_inv_opened') || !window.gtag) return;
      var src = ''; try { src = JSON.parse(localStorage.getItem('hn_inv_src')).k; } catch (e) {}
      // Marked as counted only once Analytics has taken the event, so a lost one is sent again on the next page.
      window.gtag('event', 'inv_open_' + (/^(blog|gen|free)_(en|hi)$/.test(src) ? src : 'other'), {
        event_callback: function () { try { localStorage.setItem('hn_inv_opened', '1'); } catch (e) {} },
      });
    } catch (e) {}
  }
  // gtag comes from a deferred script, so wait for the page to finish loading.
  if (installed) { if (document.readyState === 'complete') firstOpen(); else window.addEventListener('load', firstOpen); }
  function changed() { document.dispatchEvent(new Event('hn-install')); }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); prompt = e; changed(); });
  window.addEventListener('appinstalled', function () { prompt = null; installed = true; close(); changed(); if (/android/i.test(navigator.userAgent)) found(); });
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
    el.innerHTML = '<div style="display:flex;gap:14px;align-items:center"><img src="/free-tools/app-icon-192.png" alt="" width="56" height="56" style="border-radius:14px"><div><b style="font-size:17px">HisaabNow Bill</b><div style="font-size:14px;color:#514D70">' + esc('appSub') + '</div></div></div>' +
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
  // Android often puts a new web app only in the app drawer, so say where to find it.
  function found() {
    var hi = location.pathname.indexOf('/hi/') === 0;
    var t = hi ? ['ऐप इंस्टॉल हो गया ✓', 'अपने फ़ोन में इसे 3 स्टेप में ढूँढें', 'होम स्क्रीन पर नीचे से ऊपर स्वाइप करें', '“HisaabNow” सर्च करें', 'आइकन को दबाए रखें और होम स्क्रीन पर खींच लाएँ', 'ठीक है']
      : ['App installed ✓', 'Find it on your phone in 3 steps', 'Swipe up from your home screen', 'Search “HisaabNow”', 'Hold the icon and drag it to your home screen', 'Got it'];
    var box = '<div style="display:flex;align-items:center;justify-content:center;gap:14px;height:64px;margin-top:6px;border-radius:12px;background:#F4F2FB">';
    var app = '<div style="text-align:center;font-size:9px;font-weight:700"><img src="/free-tools/app-icon-192.png" alt="" width="36" height="36" style="display:block;margin:0 auto 2px;border-radius:10px">HisaabNow Bill</div>';
    var tile = '<span style="width:30px;height:30px;border-radius:9px;background:#dcd8ee"></span>';
    var pics = [box + '<span style="font-size:30px;color:#5B25C9">⇧</span></div>',
      box + '<span style="background:#fff;border:1px solid #ddd8f2;border-radius:20px;padding:5px 14px;font-size:12px">🔍 HisaabNow</span>' + app + '</div>',
      box + app + '<span style="font-size:22px;color:#5B25C9">➜</span><span style="display:flex;gap:6px;padding:7px;border:2px dashed #c9c2e8;border-radius:10px">' + tile + tile + '</span></div>'];
    var el = document.createElement('div'); el.id = 'hnInstall'; el.setAttribute('role', 'dialog');
    el.style.cssText = 'position:fixed;left:0;right:0;bottom:0;max-width:440px;max-height:92vh;overflow:auto;margin:0 auto;z-index:1100;background:#fff;color:#17123F;text-align:left;border-radius:20px 20px 0 0;padding:18px 20px;box-shadow:0 -10px 40px rgba(23,18,63,.22);font-family:Inter,"Noto Sans Devanagari",sans-serif';
    el.innerHTML = '<b style="display:block;font-size:19px">' + t[0] + '</b><div style="font-size:14px;color:#514D70">' + t[1] + '</div>' +
      pics.map(function (pic, i) { return '<div style="display:flex;gap:9px;margin-top:10px;font-size:14px;font-weight:600;line-height:21px"><span style="flex:none;width:21px;height:21px;border-radius:50%;background:#5B25C9;color:#fff;font-size:12px;text-align:center">' + (i + 1) + '</span>' + t[i + 2] + '</div>' + pic; }).join('') +
      '<button type="button" data-ok style="display:block;width:100%;border:0;border-radius:30px;padding:13px;margin-top:14px;font:inherit;font-weight:700;cursor:pointer;background:#5B25C9;color:#fff">' + t[5] + '</button>';
    el.addEventListener('click', function (e) { e.stopPropagation(); if (e.target.closest('[data-ok]')) close(); });
    close(); document.body.appendChild(el);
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
