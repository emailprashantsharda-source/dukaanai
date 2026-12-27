/* GST invoice free tool. Creating and downloading needs no account; saving and history need
   a mobile OTP. Totals shown here are recomputed on the server when an invoice is saved. */
(function () {
  'use strict';
  var C = window.GSTCore, T = window.HN_T || {};
  var CONFIG = { apiKey: 'AIzaSyB8v9gYxCg4qBfLl2J08D9TeUVygKVAqC8', authDomain: 'panshopmanager.firebaseapp.com', projectId: 'panshopmanager',
    appId: '1:448042777087:web:9b4c4a0bd4dbc425bccfca', messagingSenderId: '448042777087' };
  var APPCHECK_KEY = '6LfZQcYsAAAAAL9TGObuIHv-SllzTi_aHkmNdlnH';
  var SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  var DRAFT = 'hn_gst_draft', SELLER = 'hn_gst_seller', LOGO = 'hn_gst_logo';

  var $ = function (id) { return document.getElementById(id); };
  function t(k) { return T[k] || k; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inr(n) { return '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function today() { var d = new Date(Date.now() - new Date().getTimezoneOffset() * 60000); return d.toISOString().slice(0, 10); }
  function toast(msg) { var el = $('toast'); el.textContent = msg; el.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(function () { el.hidden = true; }, 5000); }

  var pendingMobile = '', PROMPTED = 'hn_gst_saveprompt';
  var state = { user: null, pro: false, used: null, saved: false, invoices: [] };
  function blankItem() { return { desc: '', hsn: '', qty: '1', unit: '', price: '', gst: 18, disc: '' }; }
  function blank() {
    var seller = store(SELLER) || { name: '', phone: '', address: '', gstin: '', state: '', upi: '' };
    return { seller: seller, buyer: { name: '', phone: '', address: '', gstin: '', state: '' }, items: [blankItem()], pos: seller.state || '', inclusive: false,
      disc: '', discType: 'pct', date: today(), due: '', number: '', notes: '', terms: '' };
  }
  var inv = blank();
  var draft = store(DRAFT);
  if (draft && draft.seller && draft.buyer && draft.items) inv = draft;

  // ── form ────────────────────────────────────────────────────────────────
  function get(path) { return path.split('.').reduce(function (o, k) { return o[k]; }, inv); }
  function set(path, v) { var p = path.split('.'), o = inv; while (p.length > 1) o = o[p.shift()]; o[p[0]] = v; }
  function stateOptions(sel) { return '<option value="">' + esc(t('selectState')) + '</option>' + Object.keys(C.STATES).sort().map(function (c) { return '<option value="' + c + '"' + (c === sel ? ' selected' : '') + '>' + c + ' – ' + C.STATES[c] + '</option>'; }).join(''); }
  function fill() {
    document.querySelectorAll('[data-f]').forEach(function (el) {
      var v = get(el.getAttribute('data-f'));
      if (el.tagName === 'SELECT' && el.hasAttribute('data-states')) el.innerHTML = stateOptions(v);
      if (el.type === 'checkbox') el.checked = !!v; else el.value = v || (el.tagName === 'SELECT' && !el.hasAttribute('data-states') ? el.options[0].value : '');
    });
    renderItems();
  }
  function renderItems() {
    $('items').innerHTML = inv.items.map(function (it, i) {
      function input(key, label, cls, attrs) { return '<label class="' + cls + '">' + esc(t(label)) + '<input data-i="' + i + '" data-k="' + key + '" value="' + esc(it[key]) + '" ' + (attrs || '') + '></label>'; }
      return '<div class="it">' + input('desc', 'item', 'wide', 'maxlength="200"') + input('qty', 'qty', '', 'inputmode="decimal"') + input('price', 'price', '', 'inputmode="decimal"') +
        '<label>GST<select data-i="' + i + '" data-k="gst">' + C.RATES.map(function (r) { return '<option value="' + r + '"' + (Number(it.gst) === r ? ' selected' : '') + '>' + r + '%</option>'; }).join('') + '</select></label>' +
        input('hsn', 'hsn', '', 'maxlength="8" inputmode="numeric"') + input('unit', 'unit', 'half', 'maxlength="10"') + input('disc', 'itemDisc', 'half', 'inputmode="decimal"') +
        '<div class="foot"><button type="button" class="link" data-del="' + i + '">' + esc(t('remove')) + '</button><b data-total="' + i + '"></b></div></div>';
    }).join('');
  }
  function gstinNote(path, id) {
    var e = C.gstinError(get(path));
    $(id).textContent = e && String(get(path)).length >= 15 ? t('gstin_' + e) : '';
  }

  // ── preview ─────────────────────────────────────────────────────────────
  function paid() { return state.pro; }
  function paperHtml(data, forFile) {
    var r = C.compute(data), s = data.seller, b = data.buyer;
    var logo = paid() ? store(LOGO) : null;
    var rows = r.lines.map(function (l, i) {
      return '<tr><td>' + (i + 1) + '</td><td>' + esc(l.desc) + (l.hsn ? '<br><small>HSN/SAC ' + esc(l.hsn) + '</small>' : '') + '</td><td class="r">' + l.qty + ' ' + esc(l.unit) + '</td><td class="r">' + inr(l.price) + '</td>' +
        (r.registered ? '<td class="r">' + l.rate + '%</td>' : '') + '<td class="r">' + inr(l.total) + '</td></tr>';
    }).join('');
    function line(label, v, cls) { return '<div class="' + (cls || '') + '"><span>' + esc(label) + '</span><span>' + inr(v) + '</span></div>'; }
    function who(p) { return esc(p.address) + (p.phone ? '<br>' + esc(t('phone')) + ': ' + esc(p.phone) : '') + (p.gstin ? '<br>GSTIN: ' + esc(p.gstin.toUpperCase()) : ''); }
    return (forFile && !state.user ? '<div class="wm">HisaabNow</div>' : '') +
      '<div class="two"><div>' + (logo ? '<img class="logoimg" alt="" src="' + logo + '">' : '') + '<h4>' + esc(s.name || t('yourBusiness')) + '</h4>' + who(s) + '</div><div class="r"><h4>' + esc(r.title === 'Bill' && T.billTitle || r.title) + '</h4>' +
      '# ' + esc(data.number || 'INV-000001') + '<br>' + esc(data.date) + (data.due ? '<br>' + esc(t('due')) + ': ' + esc(data.due) : '') + '</div></div>' +
      '<div class="two"><div><b>' + esc(t('billTo')) + '</b><br>' + esc(b.name || t('cashCustomer')) + '<br>' + who(b) + '</div>' +
      (r.registered && C.STATES[data.pos] ? '<div class="r"><b>' + esc(t('pos')) + '</b><br>' + data.pos + ' – ' + C.STATES[data.pos] + '</div>' : '') + '</div>' +
      '<table><thead><tr><th>#</th><th>' + esc(t('item')) + '</th><th class="r">' + esc(t('qty')) + '</th><th class="r">' + esc(t('price')) + '</th>' + (r.registered ? '<th class="r">GST</th>' : '') + '<th class="r">' + esc(t('amount')) + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="tot">' + (r.discount ? line(t('discount'), r.discount) : '') + (r.registered ? line(t('taxable'), r.taxable) + (r.inter ? line('IGST', r.igst) : line('CGST', r.cgst) + line('SGST', r.sgst)) : '') +
      (r.roundOff ? line(t('roundOff'), r.roundOff) : '') + line(t('total'), r.grand, 'g') + '</div>' +
      '<p>' + esc(C.amountInWords(r.grand)) + '</p>' + (r.registered ? '<p>' + esc(t('reverse')) + '</p>' : '') + (data.notes ? '<p><b>' + esc(t('notes')) + ':</b> ' + esc(data.notes) + '</p>' : '') + (data.terms ? '<p><b>' + esc(t('terms')) + ':</b> ' + esc(data.terms) + '</p>' : '') +
      (s.upi && r.grand ? '<div class="two"><div class="qr" data-upi="upi://pay?pa=' + encodeURIComponent(s.upi) + '&pn=' + encodeURIComponent(s.name) + '&am=' + r.grand + '&cu=INR"></div><div class="r">UPI: ' + esc(s.upi) + '</div></div>' : '') +
      '<div class="sign">' + esc(t('signFor')) + ' ' + esc(s.name || t('yourBusiness')) + '<div>' + esc(t('signatory')) + '</div></div>' +
      (paid() ? '' : '<div class="brand">Made with HisaabNow · hisaabnow.com</div>');
  }
  var scripts = {};
  function load(src) {
    scripts[src] = scripts[src] || new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { delete scripts[src]; no(new Error('load')); }; document.head.appendChild(s); });
    return scripts[src];
  }
  function drawQr(root) {
    var el = root.querySelector('[data-upi]'); if (!el) return Promise.resolve();
    return load('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js').then(function () {
      el.innerHTML = ''; new window.QRCode(el, { text: el.getAttribute('data-upi'), width: 192, height: 192 });
    }).catch(function () {});
  }
  var qrTimer;
  function preview() {
    var r = C.compute(inv);
    $('paper').innerHTML = paperHtml(inv);
    clearTimeout(qrTimer); qrTimer = setTimeout(function () { drawQr($('paper')); }, 300);
    var used = inv.items.filter(function (i) { return String(i.desc).trim() || Number(i.price) > 0; });
    document.querySelectorAll('[data-total]').forEach(function (el) { var k = used.indexOf(inv.items[el.getAttribute('data-total')]); el.textContent = k >= 0 ? inr(r.lines[k].total) : ''; });
    var off = !String(inv.seller.gstin || '').trim();
    document.querySelectorAll('select[data-k="gst"]').forEach(function (el) { el.disabled = off; });
    $('gstOff').hidden = !off;
    gstinNote('seller.gstin', 'err-seller'); gstinNote('buyer.gstin', 'err-buyer');
  }
  function changed() {
    state.downloaded = false; state.fresh = false;
    if (state.saved) { state.saved = false; inv.number = ''; var n = document.querySelector('[data-f="number"]'); if (n) n.value = ''; }
    store(DRAFT, inv); store(SELLER, inv.seller);
    preview(); paintPlan();
  }
  function onInput(e) {
    var el = e.target, f = el.getAttribute('data-f'), k = el.getAttribute('data-k');
    if (f) {
      var v = el.type === 'checkbox' ? el.checked : el.value;
      if (/gstin$/.test(f)) v = el.value = v.toUpperCase();
      set(f, v);
      var m = /^(seller|buyer)\.gstin$/.exec(f);
      if (m && !C.gstinError(v) && v) { inv[m[1]].state = v.slice(0, 2); document.querySelector('[data-f="' + m[1] + '.state"]').value = v.slice(0, 2); }
      // place of supply follows the buyer's state, else the seller's
      if (/^(seller|buyer)\.(state|gstin)$/.test(f)) { inv.pos = inv.buyer.state || inv.seller.state; document.querySelector('[data-f="pos"]').value = inv.pos; }
      changed();
    } else if (k) { inv.items[el.getAttribute('data-i')][k] = el.value; changed(); }
  }

  // ── checks, PDF, share ──────────────────────────────────────────────────
  function ready() {
    var r = C.compute(inv), msg = '';
    if (!inv.seller.name.trim()) msg = t('needName');
    else if (!r.lines.length || !r.gross) msg = t('needItem');
    else if (!inv.date) msg = t('needDate');
    else if (C.gstinError(inv.seller.gstin) || C.gstinError(inv.buyer.gstin)) msg = t('gstin_checksum');
    else if (r.registered && !C.STATES[inv.pos]) msg = t('needPos');
    if (msg) { toast(msg); document.body.classList.remove('showprev'); }
    return !msg;
  }
  function makePdf() {
    var box = document.createElement('div');
    box.className = 'paper';
    box.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px;border:0;border-radius:0;padding:36px;font-size:13px';
    box.innerHTML = paperHtml(inv, true);
    document.body.appendChild(box);
    return Promise.all([load('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'), load('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'), drawQr(box)])
      .then(function () { return window.html2canvas(box, { scale: 2, windowWidth: 1200, backgroundColor: '#ffffff' }); })
      .then(function (canvas) {
        var pdf = new window.jspdf.jsPDF({ unit: 'pt', format: 'a4' }), W = 595.28, H = 841.89;
        var h = canvas.height * W / canvas.width, img = canvas.toDataURL('image/jpeg', 0.92);
        for (var y = 0; y < h - 2; y += H) { if (y) pdf.addPage(); pdf.addImage(img, 'JPEG', 0, -y, W, h); }
        return pdf;
      }).finally(function () { box.remove(); });
  }
  // Print only the invoice: a full-width copy is shown to the printer and everything else is hidden.
  function printInvoice() {
    if (!ready()) return;
    var old = $('printCopy'); if (old) old.remove();
    var wrap = document.createElement('div'); wrap.id = 'printCopy'; wrap.className = 'gstx';
    wrap.innerHTML = '<div class="paper">' + paperHtml(inv, true) + '</div>';
    var css = document.createElement('style');
    css.textContent = '#printCopy{position:fixed;left:-10000px;top:0;width:720px}@media print{@page{size:A4;margin:12mm}body.gst-printing{background:#fff!important}body.gst-printing #printCopy,body.gst-printing #printCopy *{visibility:visible!important}body.gst-printing>*:not(#printCopy){display:none!important}body.gst-printing>#printCopy{position:static;width:auto;margin:0;padding:0;max-width:none}body.gst-printing #printCopy .paper{border:0;border-radius:0;padding:0;font-size:13px;-webkit-print-color-adjust:exact;print-color-adjust:exact}}';
    wrap.appendChild(css); document.body.appendChild(wrap); document.body.classList.add('gst-printing');
    drawQr(wrap).catch(function () {}).then(function () { window.print(); });
  }
  window.addEventListener('afterprint', function () { document.body.classList.remove('gst-printing'); var c = document.getElementById('printCopy'); if (c) c.remove(); });
  function fileName() { return (inv.number || 'INV-000001').replace(/[^A-Za-z0-9-]/g, '-') + '.pdf'; }
  function clearIfDone() {
    if (!state.fresh || !state.downloaded) return;
    var number = inv.number;
    start(blank());
    toast(number + ' ' + t('done'));
  }
  function download() {
    if (!ready()) return;
    toast(t('making'));
    makePdf().then(function (pdf) { pdf.save(fileName()); state.downloaded = true; state.pdfNumber = inv.number || 'INV-000001'; toast(t('downloaded')); clearIfDone(); offerSave(); }).catch(function () { toast(t('pdfFail')); });
  }
  // After a download, offer to save it: only when logged out, once per visit, never blocking the PDF.
  function offerSave() {
    var box = $('savePrompt'); if (!box) return;
    try { if (sessionStorage.getItem(PROMPTED)) return; } catch (e) {}
    firebase().then(function () {
      if (state.user || state.saved) return;
      try { sessionStorage.setItem(PROMPTED, '1'); } catch (e) {}
      $('toast').hidden = true; $('spErr').textContent = ''; box.hidden = false;
    }).catch(function () {});
  }
  function hidePrompt() { ['savePrompt', 'savedPrompt'].forEach(function (id) { var box = $(id); if (box) box.hidden = true; }); }
  // After a save, free users see what is left this month and what Pro adds.
  function showSaved(number, again) {
    var box = $('savedPrompt'); if (!box || state.pro) return false;
    var lim = state.limit || 5, used = state.used || 0;
    hidePrompt(); $('toast').hidden = true;
    $('svTitle').textContent = '✓ ' + number + ' ' + t('svSaved');
    $('svLeftText').textContent = t('svLeft').replace('{n}', Math.max(0, lim - used)).replace('{m}', lim);
    $('svBar').style.width = Math.min(100, used / lim * 100) + '%';
    $('svAgain').hidden = !again;
    // If this invoice has not been downloaded yet, the main button must not clear it.
    $('svNext').textContent = state.saved ? t('svPdf') : t('svNext');
    box.hidden = false; return true;
  }
  function promptSave() {
    var num = $('spMobile').value.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(num)) { $('spErr').textContent = t('badMobile'); return; }
    hidePrompt(); pendingMobile = num; save();
  }
  function share() {
    if (!ready()) return;
    if (!state.pro) return openPlans();
    makePdf().then(function (pdf) {
      var file = new File([pdf.output('blob')], fileName(), { type: 'application/pdf' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file], title: file.name }).catch(function () {});
      pdf.save(fileName());
      var phone = String(inv.buyer.phone || '').replace(/\D/g, '').slice(-10);
      window.open('https://wa.me/' + (phone.length === 10 ? '91' + phone : '') + '?text=' + encodeURIComponent(t('waText') + ' ' + inv.number + ' · ' + inr(C.compute(inv).grand)), '_blank', 'noopener');
      toast(t('attach'));
    }).catch(function () { toast(t('pdfFail')); });
  }

  // ── Firebase (loaded only when an account action is needed) ─────────────
  var fbPromise;
  function firebase() {
    fbPromise = fbPromise || Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-functions.js'), import(SDK + 'firebase-app-check.js')]).then(function (m) {
      var app = m[0].initializeApp(CONFIG);
      m[3].initializeAppCheck(app, { provider: new m[3].ReCaptchaV3Provider(APPCHECK_KEY), isTokenAutoRefreshEnabled: true });
      var auth = m[1].getAuth(app), fns = m[2].getFunctions(app, 'us-central1');
      return new Promise(function (ok) {
        m[1].onAuthStateChanged(auth, function (u) {
          state.user = u && u.phoneNumber ? u : null;
          if (!state.user) { state.pro = false; state.used = null; state.invoices = []; }
          paintPlan(); preview();
          ok({ auth: auth, sdk: m[1], call: function (name, data) { return m[2].httpsCallable(fns, name)(data).then(function (r) { return r.data; }); } });
        });
      });
    }).catch(function (e) { fbPromise = null; throw e; });
    return fbPromise;
  }
  function why(e) {
    var c = String(e && e.code || '');
    if (/resource-exhausted|already-exists|invalid-argument/.test(c)) return e.message;
    return t('cloudFail');
  }
  var afterLogin, confirmation, verifier;
  function needLogin(then) {
    return firebase().then(function (f) {
      if (state.user) return then(f);
      afterLogin = then; confirmation = null;
      $('otpStep1').hidden = false; $('otpStep2').hidden = true; $('otpErr').textContent = ''; $('login').hidden = false; $('mobile').focus();
      if (pendingMobile) { $('mobile').value = pendingMobile; pendingMobile = ''; sendOtp(); }
    }).catch(function () { toast(t('cloudFail')); });
  }
  function sendOtp() {
    var num = $('mobile').value.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(num)) { $('otpErr').textContent = t('badMobile'); return; }
    $('sendOtp').disabled = true; $('otpErr').textContent = '';
    firebase().then(function (f) {
      verifier = verifier || new f.sdk.RecaptchaVerifier(f.auth, 'recaptcha', { size: 'invisible' });
      return f.sdk.signInWithPhoneNumber(f.auth, '+91' + num, verifier);
    }).then(function (c) { confirmation = c; $('otpStep1').hidden = true; $('otpStep2').hidden = false; $('otp').focus(); })
      .catch(function () { $('otpErr').textContent = t('otpFail'); if (verifier) { verifier.clear(); verifier = null; $('recaptcha').innerHTML = ''; } })
      .finally(function () { $('sendOtp').disabled = false; });
  }
  function verifyOtp() {
    if (!confirmation) return;
    $('verifyOtp').disabled = true; $('otpErr').textContent = '';
    confirmation.confirm($('otp').value.trim()).then(function (res) {
      state.user = res.user; $('login').hidden = true;
      return firebase().then(function (f) { paintPlan(); return refresh(f).catch(function () {}).then(function () { if (afterLogin) return afterLogin(f); }); });
    }).catch(function () { $('otpErr').textContent = t('badOtp'); }).finally(function () { $('verifyOtp').disabled = false; });
  }

  // ── save, history, plans ────────────────────────────────────────────────
  function refresh(f) {
    return f.call('ftListInvoices').then(function (d) { state.pro = d.pro; state.used = d.used; state.limit = d.limit; state.invoices = d.invoices; paintPlan(); preview(); renderList(); });
  }
  function save() {
    if (!ready() || state.saved) return;
    needLogin(function (f) {
      setSaving(true);
      return f.call('ftSaveInvoice', { invoice: inv }).then(function (d) {
        inv.number = d.number; document.querySelector('[data-f="number"]').value = d.number;
        state.saved = true; state.used = d.used; state.limit = d.limit; state.pro = d.pro; store(DRAFT, inv); preview();
        toast(t('saved') + ' ' + d.number);
        // The server numbers invoices; if it differs from the PDF already downloaded, keep the form open.
        if (state.downloaded && d.number !== state.pdfNumber) { state.downloaded = false; toast(t('saved') + ' ' + d.number + '. ' + t('spAgain')); showSaved(d.number, true); return; }
        state.fresh = true; clearIfDone(); showSaved(d.number);
      }).catch(function (e) { if (String(e.code).indexOf('resource-exhausted') >= 0) openPlans(); toast(why(e)); })
        .finally(function () { setSaving(false); });
    });
  }
  function setSaving(on) { state.saving = on; paintPlan(); }
  function paintPlan() {
    document.querySelectorAll('[data-act="save"]').forEach(function (b) { b.disabled = !!state.saving || state.saved; b.textContent = state.saving ? t('saving') : state.saved ? t('savedBtn') : t('save'); });
    var lim = state.limit || 5;
    $('usage').textContent = state.pro ? t('proActive') : state.used == null ? t('freePlan') : state.used + ' / ' + lim + ' ' + t('usedMonth');
    $('usebar').style.width = state.pro ? '100%' : Math.min(100, (state.used || 0) / lim * 100) + '%';
    $('who').textContent = state.user ? state.user.phoneNumber : '';
    document.querySelectorAll('[data-act="logout"]').forEach(function (b) { b.hidden = !state.user; });
    $('logoRow').hidden = !state.pro;
    if ($('logoLock')) $('logoLock').hidden = state.pro;
  }
  function renderList() {
    $('list').innerHTML = state.invoices.length ? state.invoices.map(function (v, i) {
      return '<div class="card inv"><div><b>' + esc(v.number) + '</b> · ' + esc(v.inv.buyer.name || t('cashCustomer')) + '<div class="muted">' + esc(v.inv.date) + '</div></div><b>' + inr(v.grand) + '</b>' +
        '<div class="row"><button class="btn2" data-open="' + i + '">' + esc(t('open')) + '</button><button class="btn2" data-copy="' + i + '">' + esc(t('duplicate')) + '</button></div></div>';
    }).join('') : '<p class="muted">' + esc(t('noInvoices')) + '</p>';
  }
  function view(name) {
    $('editor').hidden = name !== 'editor'; $('history').hidden = name !== 'history';
    document.querySelectorAll('.nav[data-view]').forEach(function (n) { n.classList.toggle('on', n.getAttribute('data-view') === name); });
    document.body.classList.remove('showprev');
  }
  function openHistory() { needLogin(function (f) { view('history'); $('list').textContent = t('loading'); return refresh(f).catch(function (e) { $('list').textContent = why(e); }); }); }
  function openPlans() { hidePrompt(); $('plansModal').hidden = false; }
  function buy(cycle) {
    $('plansModal').hidden = true;
    needLogin(function (f) {
      toast(t('opening'));
      return f.call('ftCreateOrder', { cycle: cycle }).then(function (d) {
        var form = document.createElement('form'); form.method = 'POST'; form.action = d.paymentUrl;
        Object.keys(d.params).forEach(function (k) { var i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = d.params[k]; form.appendChild(i); });
        document.body.appendChild(form); form.submit();
      }).catch(function () { toast(t('payOff')); });
    });
  }
  function start(data) {
    hidePrompt(); inv = data; state.saved = false; state.fresh = false; state.downloaded = false; fill(); store(DRAFT, inv); preview(); paintPlan(); view('editor'); toTop();
  }
  var embedded = !$('landing');
  function toTop() { if (embedded) $('app').scrollIntoView(); else window.scrollTo(0, 0); }
  function account() { firebase().then(function (f) { if (state.user) return refresh(f); }).catch(function () {}); }
  function openApp(scroll) {
    if (!embedded) { $('landing').hidden = true; $('app').hidden = false; }
    if (scroll) toTop();
    account();
  }
  if (embedded) $('app').addEventListener('focusin', account, { once: true });

  document.addEventListener('input', onInput);
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'logo') return onInput(e);
    var file = e.target.files[0]; if (!file) return;
    if (file.size > 300 * 1024) return toast(t('logoBig'));
    var rd = new FileReader(); rd.onload = function () { store(LOGO, rd.result); preview(); }; rd.readAsDataURL(file);
  });
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act],[data-del],[data-open],[data-copy],[data-view]'); if (!el) return;
    var a = el.getAttribute('data-act');
    if (el.hasAttribute('data-del')) { inv.items.splice(el.getAttribute('data-del'), 1); if (!inv.items.length) inv.items.push(blankItem()); renderItems(); return changed(); }
    if (el.hasAttribute('data-open')) { var v = state.invoices[el.getAttribute('data-open')]; start(JSON.parse(JSON.stringify(v.inv))); state.saved = true; return paintPlan(); }
    if (el.hasAttribute('data-copy')) { var c = JSON.parse(JSON.stringify(state.invoices[el.getAttribute('data-copy')].inv)); c.number = ''; c.date = today(); return start(c); }
    if (el.getAttribute('data-view') === 'history') return openHistory();
    if (el.getAttribute('data-view') === 'editor') return view('editor');
    if (a === 'create') { e.preventDefault(); openApp(true); history.replaceState(null, '', '#create'); }
    else if (a === 'login') { e.preventDefault(); openApp(true); openHistory(); }
    else if (a === 'gstin') { var g = document.querySelector('[data-f="seller.gstin"]'); g.closest('details').open = true; g.scrollIntoView({ block: 'center' }); g.focus(); }
    else if (a === 'add') { inv.items.push(blankItem()); renderItems(); changed(); }
    else if (a === 'new') start(blank());
    else if (a === 'save') save();
    else if (a === 'pdf') download();
    else if (a === 'share') share();
    else if (a === 'print') printInvoice();
    else if (a === 'preview') { document.body.classList.toggle('showprev'); toTop(); }
    else if (a === 'plans') openPlans();
    else if (a === 'buy-monthly') buy('monthly');
    else if (a === 'buy-annual') buy('annual');
    else if (a === 'send') sendOtp();
    else if (a === 'sp-save') promptSave();
    else if (a === 'sp-close') hidePrompt();
    else if (a === 'sv-next') { hidePrompt(); if (state.saved) download(); }
    else if (a === 'verify') verifyOtp();
    else if (a === 'close') { $('login').hidden = true; $('plansModal').hidden = true; }
    else if (a === 'logout') firebase().then(function (f) { f.sdk.signOut(f.auth); view('editor'); });
  });

  fill(); preview(); paintPlan();
  if (window.innerWidth <= 860) document.querySelectorAll('.form details').forEach(function (d, i) { d.open = i !== 3; });
  var payu = new URLSearchParams(location.search).get('payu');
  if (location.hash === '#create' || payu) openApp(false);
  if (payu) toast(t('pay_' + (/^(success|failed|pending)$/.test(payu) ? payu : 'failed')));
})();
