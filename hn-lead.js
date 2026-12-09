/* HisaabNow site — save the number typed into a product-page "Try free on WhatsApp" box as a
   lead. window.hnSaveLead({ phone, shopName, business, kind }) -> Promise that always resolves
   within ~900 ms, so the page can carry on to WhatsApp without waiting on a slow network.
   Until now those forms only logged the number in the browser and opened WhatsApp, so the
   number never reached the admin. Same saveChatLead endpoint as the chat widget; the lead
   shows in Admin → Chat Leads under "Product pages" with its page, intent and any campaign.
   Never throws. */
(function () {
  'use strict';
  var ENDPOINT = 'https://us-central1-panshopmanager.cloudfunctions.net/saveChatLead';
  var LABELS = { kirana: 'Kirana / Grocery', salon: 'Salon / Parlour', cafe: 'Cafe', restaurant: 'Restaurant', sweet: 'Bakery / Sweet shop', other: 'Other' };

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

  window.hnSaveLead = function (o) {
    var done = new Promise(function (resolve) { setTimeout(resolve, 900); });
    try {
      o = o || {};
      var phone = cleanPhone(o.phone);
      if (!phone || !window.fetch) return done;
      var path = (location.pathname || '/').replace(/\.html$/, '').replace(/\/+$/, '');
      var slug = (path.replace(/^\//, '') || 'home').slice(0, 100);
      var biz = LABELS[o.business] ? o.business : 'other';
      var kind = o.kind || 'trial';
      var a = attribution(), paid = !!a.gclid;
      var lead = {
        phone: phone, category: biz, categoryLabel: LABELS[biz], intent: 'trial',
        lang: /^\/hi\//.test(location.pathname) ? 'hi' : 'en', timing: 'today',
        name: '', shopName: String(o.shopName || '').slice(0, 120), city: '',
        chatSummary: '[product · ' + slug + ' · ' + kind + (paid ? ' · PAID' : '') + '] Typed number in the free-trial box. Shop: ' +
          String(o.shopName || '-').slice(0, 80) + '. Type: ' + biz,
        source: 'hisaabnow.com · ' + slug, ts: new Date().toISOString(), userAgent: navigator.userAgent,
        referrer: document.referrer || 'direct', status: 'new',
        lpVariant: 'product', cta: slug, paidClick: paid,
        gclid: a.gclid, utmSource: a.utmSource, utmMedium: a.utmMedium, utmCampaign: a.utmCampaign,
        utmTerm: a.utmTerm, utmContent: a.utmContent,
        landingPath: location.pathname, pageUrl: location.href, articleSlug: slug
      };
      function post() { return fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead), keepalive: true }); }
      // 'trial' is newer than the server's first release; if an older server rejects it, keep the lead as 'demo'.
      var req = post().then(function (r) {
        if (r && r.status === 400 && lead.intent === 'trial') { lead.intent = 'demo'; return post(); }
      }).then(function () {}, function () {});
      try { if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { form: 'product_lead_form', page_slug: slug }); } catch (e) {}
      return Promise.race([req, done]);
    } catch (e) { return done; }
  };
})();
