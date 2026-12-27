/* The invoice layout, PDF and account settings, shared by the generator and My Invoices. */
(function () {
  'use strict';
  var C = window.GSTCore, T = window.HN_T || {};
  var CONFIG = { apiKey: 'AIzaSyB8v9gYxCg4qBfLl2J08D9TeUVygKVAqC8', authDomain: 'panshopmanager.firebaseapp.com', projectId: 'panshopmanager',
    appId: '1:448042777087:web:9b4c4a0bd4dbc425bccfca', messagingSenderId: '448042777087' };
  var APPCHECK_KEY = '6LfZQcYsAAAAAL9TGObuIHv-SllzTi_aHkmNdlnH';
  var SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  function t(k) { return T[k] || k; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inr(n) { return '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function logoData() { try { return JSON.parse(localStorage.getItem('hn_gst_logo') || 'null'); } catch (e) { return null; } }

  function html(data, o) {
    o = o || {};
    var forFile = o.forFile;
    var r = C.compute(data), s = data.seller, b = data.buyer;
    var logo = o.pro ? logoData() : null;
    var rows = r.lines.map(function (l, i) {
      return '<tr><td>' + (i + 1) + '</td><td>' + esc(l.desc) + (l.hsn ? '<br><small>HSN/SAC ' + esc(l.hsn) + '</small>' : '') + '</td><td class="r">' + l.qty + ' ' + esc(l.unit) + '</td><td class="r">' + inr(l.price) + '</td>' +
        (r.registered ? '<td class="r">' + l.rate + '%</td>' : '') + '<td class="r">' + inr(l.total) + '</td></tr>';
    }).join('');
    function line(label, v, cls) { return '<div class="' + (cls || '') + '"><span>' + esc(label) + '</span><span>' + inr(v) + '</span></div>'; }
    function who(p) { return esc(p.address) + (p.phone ? '<br>' + esc(t('phone')) + ': ' + esc(p.phone) : '') + (p.gstin ? '<br>GSTIN: ' + esc(p.gstin.toUpperCase()) : ''); }
    return (o.stamp ? '<div class="wm stamp">' + esc(o.stamp) + '</div>' : forFile && !o.loggedIn ? '<div class="wm">HisaabNow</div>' : '') +
      '<div class="two"><div>' + (logo ? '<img class="logoimg" alt="" src="' + logo + '">' : '') + '<h4>' + esc(s.name || t('yourBusiness')) + '</h4>' + who(s) + '</div><div class="r"><h4>' + esc(r.title === 'Bill' && T.billTitle || r.title) + '</h4>' +
      '# ' + esc(data.number || 'INV-000001') + '<br>' + esc(data.date) + (data.due ? '<br>' + esc(t('due')) + ': ' + esc(data.due) : '') + (data.ref ? '<br>' + esc(t('refT')) + ': ' + esc(data.ref) : '') + '</div></div>' +
      '<div class="two"><div><b>' + esc(t('billTo')) + '</b><br>' + esc(b.name || t('cashCustomer')) + '<br>' + who(b) + '</div>' +
      (r.registered && C.STATES[data.pos] ? '<div class="r"><b>' + esc(t('pos')) + '</b><br>' + data.pos + ' – ' + C.STATES[data.pos] + '</div>' : '') + '</div>' +
      '<table><thead><tr><th>#</th><th>' + esc(t('item')) + '</th><th class="r">' + esc(t('qty')) + '</th><th class="r">' + esc(t('price')) + '</th>' + (r.registered ? '<th class="r">GST</th>' : '') + '<th class="r">' + esc(t('amount')) + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="tot">' + (r.discount ? line(t('discount'), r.discount) : '') + (r.registered ? line(t('taxable'), r.taxable) + (r.inter ? line('IGST', r.igst) : line('CGST', r.cgst) + line('SGST', r.sgst)) : '') +
      (r.roundOff ? line(t('roundOff'), r.roundOff) : '') + line(t('total'), r.grand, 'g') + '</div>' +
      '<p>' + esc(C.amountInWords(r.grand)) + '</p>' + (r.registered ? '<p>' + esc(t('reverse')) + '</p>' : '') + (data.payTerms || data.payTerms === 0 ? '<p><b>' + esc(t('payTerms')) + ':</b> ' + esc(Number(data.payTerms) ? t('ptDays').replace('{n}', Number(data.payTerms)) : t('pt0')) + '</p>' : '') +
      (s.accNo || s.ifsc ? '<p><b>' + esc(t('bankT')) + ':</b><br>' + [s.bankName, s.accNo && 'A/c ' + s.accNo, s.ifsc && 'IFSC ' + s.ifsc].filter(Boolean).map(esc).join('<br>') + '</p>' : '') +
      (data.notes ? '<p><b>' + esc(t('notes')) + ':</b> ' + esc(data.notes) + '</p>' : '') + (data.terms ? '<p><b>' + esc(t('terms')) + ':</b> ' + esc(data.terms) + '</p>' : '') +
      (s.upi && r.grand ? '<div class="two"><div class="qr" data-upi="upi://pay?pa=' + encodeURIComponent(s.upi) + '&pn=' + encodeURIComponent(s.name) + '&am=' + r.grand + '&cu=INR"></div><div class="r">UPI: ' + esc(s.upi) + '</div></div>' : '') +
      '<div class="sign">' + esc(t('signFor')) + ' ' + esc(s.name || t('yourBusiness')) + '<div>' + esc(t('signatory')) + '</div></div>' +
      (o.pro ? '' : '<div class="brand">Made with HisaabNow · hisaabnow.com</div>');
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
  function pdf(data, o) {
    var box = document.createElement('div');
    box.className = 'paper';
    box.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px;border:0;border-radius:0;padding:36px;font-size:13px';
    box.innerHTML = o && o.body || html(data, Object.assign({}, o, { forFile: true }));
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
  window.GSTPaper = { html: html, pdf: pdf, load: load, drawQr: drawQr, esc: esc, inr: inr, CONFIG: CONFIG, APPCHECK_KEY: APPCHECK_KEY, SDK: SDK };
})();
