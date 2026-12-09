/* HisaabNow blog — lead magnet + callback forms (EN and HI posts).
   Wires the blocks rendered by functions/seo/blogCta.js:
     .hn-form[data-kind="magnet"]   mobile number → saves a lead → starts the free Excel download
     .hn-form[data-kind="callback"] mobile number → saves a lead (demo request)
     [data-hn-chat="demo"]          opens the chat widget at its demo step
     #hn-sticky                     small mobile bar that points to the free template
   Leads go to the same saveChatLead function as the chat widget, tagged lpVariant 'blog'
   + cta '<slug>', so they appear in Admin → Chat Leads under "blog · <slug>".
   Never blocks the download if the network is slow: it waits at most 900 ms. */
(function () {
  'use strict';
  var ENDPOINT = 'https://us-central1-panshopmanager.cloudfunctions.net/saveChatLead';
  var LABELS = { kirana: 'Kirana / Grocery', salon: 'Salon / Parlour', restaurant: 'Restaurant', sweet: 'Bakery / Sweet shop', other: 'Other' };
  var TXT = {
    en: { bad: 'Please enter a valid 10-digit mobile number.', wait: 'Please wait…' },
    hi: { bad: 'कृपया सही 10 अंकों का मोबाइल नंबर डालें।', wait: 'कृपया रुकें…' }
  };

  function track(name, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {}
  }

  function attribution() {
    var out = { gclid: null, utmSource: null, utmMedium: null, utmCampaign: null, utmTerm: null, utmContent: null };
    try {
      var p = new URLSearchParams(location.search);
      var fromUrl = { gclid: p.get('gclid'), utmSource: p.get('utm_source'), utmMedium: p.get('utm_medium'),
                      utmCampaign: p.get('utm_campaign'), utmTerm: p.get('utm_term'), utmContent: p.get('utm_content') };
      if (Object.keys(fromUrl).some(function (k) { return fromUrl[k]; })) {
        try { sessionStorage.setItem('hn_lp_attribution', JSON.stringify(fromUrl)); } catch (e) {}
        return Object.assign(out, fromUrl);
      }
      var s = sessionStorage.getItem('hn_lp_attribution');
      if (s) return Object.assign(out, JSON.parse(s));
    } catch (e) {}
    return out;
  }

  function cleanPhone(v) {
    var d = String(v || '').replace(/\D/g, '');
    if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return /^[6-9]\d{9}$/.test(d) ? d : '';
  }

  // Resolves within ~900 ms whether or not the save finished, so a slow network never blocks the reader.
  function saveLead(phone, form, kind) {
    var done = new Promise(function (resolve) { setTimeout(resolve, 900); });
    try {
      if (!window.fetch) return done;
      var slug = form.getAttribute('data-slug') || 'unknown';
      var cat = form.getAttribute('data-cat') || 'other';
      var lang = form.getAttribute('data-lang') || (/^\/hi\//.test(location.pathname) ? 'hi' : 'en');
      var a = attribution(), paid = !!a.gclid;
      var h1 = document.querySelector('h1');
      var label = kind === 'magnet' ? 'template' : 'callback';
      var lead = {
        phone: phone, category: LABELS[cat] ? cat : 'other', categoryLabel: LABELS[cat] || LABELS.other,
        intent: kind === 'magnet' ? 'template' : 'demo', lang: lang, timing: 'today', name: '', shopName: '', city: '',
        chatSummary: '[blog · ' + slug + ' · ' + label + (paid ? ' · PAID' : '') + '] ' +
          (kind === 'magnet' ? 'Typed number to download ' + (form.getAttribute('data-file') || 'the free template') : 'Typed number in the demo box'),
        source: 'hisaabnow.com blog · ' + slug, ts: new Date().toISOString(), userAgent: navigator.userAgent,
        referrer: document.referrer || 'direct', status: 'new',
        lpVariant: 'blog', cta: slug, paidClick: paid,
        gclid: a.gclid, utmSource: a.utmSource, utmMedium: a.utmMedium, utmCampaign: a.utmCampaign,
        utmTerm: a.utmTerm, utmContent: a.utmContent,
        landingPath: location.pathname, pageUrl: location.href,
        articleSlug: slug, articleTitle: (h1 && h1.textContent || '').trim().slice(0, 140), articleLang: lang
      };
      function post() { return fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead), keepalive: true }); }
      // 'template' is newer than the server's first release. If an older server rejects it
      // (HTTP 400), save the lead as 'demo' rather than lose the number.
      var req = post().then(function (r) {
        if (r && r.status === 400 && lead.intent === 'template') { lead.intent = 'demo'; return post(); }
      }).then(function () {}, function () {});
      return Promise.race([req, done]);
    } catch (e) { return done; }
  }

  function startDownload(file) {
    if (!file) return;
    try {
      var a = document.createElement('a');
      a.href = file; a.download = file.split('/').pop(); a.style.display = 'none';
      document.body.appendChild(a); a.click();
      setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 1000);
    } catch (e) { location.href = file; }
  }

  function onSubmit(e) {
    var form = e.target;
    if (!form || !form.classList || !form.classList.contains('hn-form')) return;
    e.preventDefault();
    var lang = form.getAttribute('data-lang') || 'en';
    var T = TXT[lang] || TXT.en;
    var box = form.parentNode;
    var err = box.querySelector('.hn-err');
    var ok = box.querySelector('.hn-ok');
    var btn = form.querySelector('button[type=submit]');
    var input = form.querySelector('input[type=tel]');
    var phone = cleanPhone(input && input.value);
    if (!phone) { if (err) { err.textContent = T.bad; err.style.display = 'block'; } if (input) input.focus(); return; }
    if (err) err.style.display = 'none';
    var kind = form.getAttribute('data-kind');
    var file = form.getAttribute('data-file') || '';
    var slug = form.getAttribute('data-slug') || '';
    var label = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = T.wait; }
    saveLead(phone, form, kind).then(function () {
      track('generate_lead', { form: kind === 'magnet' ? 'blog_magnet' : 'blog_callback', article: slug, file: file || undefined });
      if (kind === 'magnet') startDownload(file);
      form.style.display = 'none';
      if (ok) ok.style.display = 'block';
      if (btn) { btn.disabled = false; btn.textContent = label; }
    });
  }
  document.addEventListener('submit', onSubmit, true);

  // Buttons that open the chat at its demo step (fall back to the demo box if the widget is missing).
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-hn-chat]') : null;
    if (t) {
      e.preventDefault();
      var chat = window.HisaabNowChat;
      if (chat && typeof chat.openDemo === 'function') { track('blog_cta_click', { cta: 'inline_chat', article: slugOfPage() }); chat.openDemo(); return; }
      var end = document.querySelector('.cta .hn-form input');
      if (end) { end.scrollIntoView({ behavior: 'smooth', block: 'center' }); end.focus(); }
      return;
    }
    var c = e.target && e.target.closest ? e.target.closest('[data-hn-cta]') : null;
    if (c) track('blog_cta_click', { cta: c.getAttribute('data-hn-cta'), article: slugOfPage() });
  }, true);

  function slugOfPage() {
    var p = location.pathname.replace(/\.html$/, '').replace(/\/+$/, '').split('/').filter(Boolean);
    if (p[0] === 'hi') p.shift();
    return p[1] || 'index';
  }

  // Sticky bar: phones only, after ~30% scroll, until the template box is on screen or it is closed.
  function initSticky() {
    var bar = document.getElementById('hn-sticky');
    var box = document.getElementById('free-template');
    if (!bar || !box) return;
    var closed = false, inView = false;
    try { if (sessionStorage.getItem('hn_sticky_closed') === '1') closed = true; } catch (e) {}
    var x = bar.querySelector('button');
    if (x) x.addEventListener('click', function () {
      closed = true; bar.classList.remove('hn-on');
      try { sessionStorage.setItem('hn_sticky_closed', '1'); } catch (e) {}
    });
    var link = bar.querySelector('a');
    if (link) link.addEventListener('click', function (ev) {
      ev.preventDefault(); box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      track('blog_cta_click', { cta: 'sticky', article: slugOfPage() });
    });
    function update() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var past = h > 0 && window.scrollY / h > 0.3;
      bar.classList.toggle('hn-on', past && !inView && !closed);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; update(); }).observe(box);
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSticky);
  else initSticky();
})();
