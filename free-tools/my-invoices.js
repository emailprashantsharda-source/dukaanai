/* My Invoices: dashboard, payments, credit notes and GST reports for saved invoices.
   The server owns every record; this page only shows it and asks for changes. */
(function () {
  'use strict';
  var P = window.GSTPaper, C = window.GSTCore, T = window.HN_T || {};
  var esc = P.esc, $ = function (id) { return document.getElementById(id); };
  var HI = /^\/hi\//.test(location.pathname);
  var MAKE = (HI ? '/hi' : '') + '/free-tools/invoice-generator';
  var LOC = HI ? 'hi-IN' : 'en-IN';
  function t(k) { return T[k] || k; }
  function r2(n) { return C.r2(n); }
  function money(n) { var v = r2(Number(n) || 0); return (v < 0 ? '−₹' : '₹') + Math.abs(v).toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: v % 1 ? 2 : 0 }); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function today() { return iso(new Date()); }
  function nice(d) { var x = new Date(d + 'T00:00:00'); return isNaN(x) ? '' : x.toLocaleDateString(LOC, { day: 'numeric', month: 'short', year: x.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function toast(m) { var el = $('toast'); el.textContent = m; el.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(function () { el.hidden = true; }, 5000); }
  function sum(list, f) { return r2(list.reduce(function (a, x) { return a + (f(x) || 0); }, 0)); }

  // ── one saved invoice ───────────────────────────────────────────────────
  function paid(v) { return sum(v.payments, function (p) { return p.amount; }); }
  function credited(v) { return sum(v.credits, function (c) { return c.total; }); }
  function balance(v) { return r2(v.totals.grand - credited(v) - paid(v)); }
  function status(v) {
    if (v.status === 'draft' || v.status === 'cancelled') return v.status;
    if (balance(v) <= 0) return 'paid';
    if (v.inv.due && v.inv.due < today()) return 'overdue';
    return paid(v) > 0 ? 'partial' : 'unpaid';
  }
  function badge(v) {
    var s = status(v), label = t('st_' + s);
    if (s === 'overdue' && paid(v) > 0) label += ' · ' + t('st_partial').toLowerCase();
    return '<span class="st ' + s + '">' + esc(label) + '</span>';
  }
  function who(v) { return v.inv.buyer.name || t('cashCustomer'); }
  function num(v) { return v.number || t('st_draft'); }

  var S = { data: null, tab: 'invoices', id: null, screen: '', period: 'month', from: '', to: '', filter: 'all', q: '', report: null, busy: false, method: 'upi', payKey: '', cnKey: '', qty: {} };
  function all() { return (S.data && S.data.invoices) || []; }
  function byId(id) { return all().filter(function (v) { return v.id === id; })[0]; }
  function range() {
    var n = new Date(), a = new Date(n), b = new Date(n);
    if (S.period === 'week') { a.setDate(n.getDate() - (n.getDay() + 6) % 7); b = new Date(a); b.setDate(a.getDate() + 6); }
    else if (S.period === 'month') { a = new Date(n.getFullYear(), n.getMonth(), 1); b = new Date(n.getFullYear(), n.getMonth() + 1, 0); }
    else if (S.period === 'custom') return [S.from || '0000-00-00', S.to || '9999-99-99'];
    return [iso(a), iso(b)];
  }
  function inPeriod() { var r = range(); return all().filter(function (v) { return v.inv.date >= r[0] && v.inv.date <= r[1]; }); }

  // ── screens ─────────────────────────────────────────────────────────────
  function chip(label, on, attr) { return '<button type="button" class="chip' + (on ? ' on' : '') + '" ' + attr + '>' + esc(label) + '</button>'; }
  function periods(list) {
    var h = '<div class="chips">' + list.map(function (p) { return chip(t('pd_' + p), S.period === p, 'data-period="' + p + '"'); }).join('') + '</div>';
    if (S.period === 'custom') h += '<div class="pair"><label>' + esc(t('from')) + '<input type="date" data-s="from" value="' + esc(S.from) + '"></label><label>' + esc(t('to')) + '<input type="date" data-s="to" value="' + esc(S.to) + '"></label></div>';
    return h;
  }
  function stat(label, value, cls) { return '<div class="card stat"><small>' + esc(label) + '</small><b class="' + (cls || '') + '">' + money(value) + '</b></div>'; }
  function proCard(text) { return '<div class="card procard"><b>' + esc(t('proPrice')) + '</b><p>' + esc(text) + '</p><button class="btn" data-act="buy-monthly">' + esc(t('monthly')) + '</button> <button class="btn2" data-act="buy-annual">' + esc(t('annual')) + '</button></div>'; }

  function matches(v) {
    var s = status(v);
    if (S.filter !== 'all' && !(s === S.filter || (S.filter === 'unpaid' && s === 'partial'))) return false;
    var q = S.q.trim().toLowerCase();
    return !q || [v.number, who(v), v.inv.buyer.gstin, v.inv.buyer.phone].join(' ').toLowerCase().indexOf(q) >= 0;
  }
  function rows() {
    var list = inPeriod().filter(matches).sort(function (a, b) { return (b.inv.date + b.number).localeCompare(a.inv.date + a.number); });
    if (!list.length) return '<p class="empty">' + esc(all().length ? t('noMatch') : t('noInvoices')) + '</p>';
    return '<div class="thead"><span>' + [t('col_inv'), t('col_cust'), t('col_date'), t('col_amt'), t('col_recd'), t('col_bal'), t('col_status')].map(esc).join('</span><span>') + '</span></div>' +
      list.map(function (v) {
        var live = v.status === 'final';
        return '<button type="button" class="row-i" data-id="' + esc(v.id) + '"><span class="c-num">' + esc(num(v)) + '</span><span class="c-who">' + esc(who(v)) + '</span><span class="c-date">' + esc(nice(v.inv.date)) + '</span>' +
          '<span class="c-amt">' + money(v.totals.grand) + '</span><span class="c-recd">' + (live ? money(paid(v)) : '—') + '</span><span class="c-bal">' + (live ? money(balance(v)) : '—') + '</span><span class="c-st">' + badge(v) + '</span></button>';
      }).join('');
  }
  function dashboard() {
    var live = inPeriod().filter(function (v) { return v.status === 'final'; });
    var filters = ['all', 'unpaid', 'overdue', 'paid', 'draft'];
    if (all().some(function (v) { return v.status === 'cancelled'; })) filters.push('cancelled');
    return '<div class="title"><h1>' + esc(t('nList')) + '</h1><a class="btn newinv" href="' + MAKE + '#create" data-act="new">+ ' + esc(t('newInvoice')) + '</a></div>' +
      periods(['today', 'week', 'month', 'custom']) +
      '<div class="stats">' + stat(t('billed'), sum(live, function (v) { return v.totals.grand - credited(v); })) + stat(t('received'), sum(live, paid), 'good') +
      stat(t('outstanding'), sum(live, function (v) { return Math.max(0, balance(v)); }), 'owed') +
      stat(t('gstSales'), sum(live, function (v) { return v.totals.tax - sum(v.credits, function (c) { return c.cgst + c.sgst + c.igst; }); })) + '</div>' +
      (S.data.pro ? '' : '<p class="hint">' + esc(t('payHint')) + '</p>') +
      '<div class="search"><input data-s="q" value="' + esc(S.q) + '" placeholder="' + esc(t('search')) + '" aria-label="' + esc(t('search')) + '"></div>' +
      '<div class="chips">' + filters.map(function (f) { return chip(t('st_' + f), S.filter === f, 'data-filter="' + f + '"'); }).join('') + '</div>' +
      '<div class="card table" id="rows">' + rows() + '</div>' + (S.data.more ? '<p class="hint">' + esc(t('latestOnly')) + '</p>' : '');
  }

  function line(label, value, cls) { return '<div class="ln ' + (cls || '') + '"><span>' + esc(label) + '</span><b>' + value + '</b></div>'; }
  function act(name, label, cls) { return '<button type="button" class="' + (cls || 'btn2') + '" data-act="' + name + '">' + esc(label) + '</button>'; }
  function back() { return '<button type="button" class="link" data-act="back">‹ ' + esc(t('back')) + '</button>'; }
  function reminderText(v) {
    var s = v.inv.seller, d = v.inv.due;
    var text = t(!d ? 'remOpen' : d < today() ? 'remWas' : 'remIs').replace('{c}', who(v)).replace('{a}', money(balance(v))).replace('{n}', v.number).replace('{s}', s.name).replace('{d}', d ? nice(d) : '');
    var pay = [s.upi && t('payUpi').replace('{x}', s.upi), s.accNo && s.ifsc && t('payBank').replace('{a}', s.accNo).replace('{i}', s.ifsc)].filter(Boolean);
    return text + '\n\n' + pay.concat(t('thanks')).join('\n');
  }
  function reminder(v) {
    var btn = '<button type="button" class="btn wide" data-act="remind">' + esc(t('remind')) + ' <span class="probadge onbtn">PRO</span></button>';
    if (!S.data.pro) return btn;
    return btn + '<div class="card pad-c rem"><small>' + esc(t('remPreview')) + '</small><p>' + esc(reminderText(v)).replace(/\n/g, '<br>') + '</p><small>' + esc(t('remNote')) + '</small></div>';
  }
  function detail(v) {
    var s = status(v), bal = balance(v), live = v.status === 'final';
    var h = back() + '<div class="title"><h1>' + esc(num(v)) + ' · ' + esc(who(v)) + '</h1>' + badge(v) + '</div>';
    h += '<div class="card pad-c">' + line(t('invAmount'), money(v.totals.grand)) + (v.credits.length ? line(t('credited'), money(credited(v))) : '') +
      (live ? line(t('received'), money(paid(v))) + line(bal < 0 ? t('refund') : t('balance') + (v.inv.due && bal > 0 ? ' · ' + t('due') + ' ' + nice(v.inv.due) : ''), money(Math.abs(bal)), bal > 0 ? 'owed' : '') : '') + '</div>';
    if (live && bal > 0) {
      h += reminder(v);
      if (!S.data.pro) h += proCard(t('payPro'));
      else h += '<h2>' + esc(t('recordPay')) + '</h2><div class="pair"><label>' + esc(t('amount')) + '<input id="pAmt" inputmode="decimal" value="' + bal + '"></label><label>' + esc(t('payDate')) + '<input id="pDate" type="date" value="' + today() + '"></label></div>' +
        '<div class="chips">' + ['cash', 'upi', 'bank', 'card', 'other'].map(function (m) { return chip(t('m_' + m), S.method === m, 'data-method="' + m + '"'); }).join('') + '</div>' +
        '<label>' + esc(t('payRef')) + '<input id="pRef" maxlength="60"></label>' + act('pay', t('savePay'), 'btn wide');
    }
    if (v.payments.length) h += '<div class="card pad-c">' + v.payments.map(function (p) { return line(nice(p.date) + ' · ' + t('m_' + p.method) + (p.ref ? ' · ' + p.ref : ''), money(p.amount)); }).join('') + '</div>';
    if (v.credits.length) h += '<div class="card pad-c">' + v.credits.map(function (c, i) { return '<div class="ln"><span>' + esc(c.number + ' · ' + nice(c.date) + (c.reason ? ' · ' + c.reason : '')) + '</span><b>' + money(c.total) + ' <button type="button" class="link" data-cnpdf="' + i + '">PDF</button></b></div>'; }).join('') + '</div>';
    if (v.status === 'draft') h += '<div class="acts">' + act('edit', t('editDraft'), 'btn') + act('delete', t('deleteDraft'), 'btn2 danger') + '</div>';
    else {
      h += '<div class="acts">' + act('pdf', 'PDF') + (live ? act('share', 'WhatsApp') : '') + act('dup', t('duplicate')) + '</div>';
      if (live) h += '<div class="acts">' + act('credit', t('creditNote')) + (!v.payments.length && !v.credits.length ? act('cancel', t('cancelInv'), 'btn2 danger') : '') + '</div>';
    }
    return h;
  }

  function returned(v, i) { return sum(v.credits, function (c) { return sum(c.lines.filter(function (l) { return l.i === i; }), function (l) { return l.qty; }); }); }
  // A preview of what the server will work out from the same saved lines.
  function creditPreview(v) {
    var out = { taxable: 0, cgst: 0, sgst: 0, igst: 0, total: 0 };
    v.totals.lines.forEach(function (l, i) {
      var q = S.qty[i] || 0; if (!q) return;
      var last = q === r2(l.qty - returned(v, i));
      ['taxable', 'cgst', 'sgst', 'igst'].forEach(function (k) {
        var prior = sum(v.credits, function (c) { return sum(c.lines.filter(function (x) { return x.i === i; }), function (x) { return x[k]; }); });
        out[k] = r2(out[k] + (last ? l[k] - prior : r2(l[k] * q / l.qty)));
      });
    });
    var exact = r2(out.taxable + out.cgst + out.sgst + out.igst), room = r2(v.totals.grand - credited(v));
    var everything = v.totals.lines.every(function (l, i) { return r2(l.qty - returned(v, i) - (S.qty[i] || 0)) <= 0; });
    out.total = everything ? room : Math.min(Math.round(exact), room);
    return out;
  }
  function creditScreen(v) {
    var c = creditPreview(v);
    return '<button type="button" class="link" data-act="detail">‹ ' + esc(num(v)) + '</button><h1>' + esc(t('creditFor')) + ' ' + esc(v.number) + '</h1><p class="hint">' + esc(t('cnNumber')) + '</p>' +
      '<label>' + esc(t('reason')) + '<select id="cnReason">' + ['r_return', 'r_order', 'r_other'].map(function (k) { return '<option' + (S.reason === t(k) ? ' selected' : '') + '>' + esc(t(k)) + '</option>'; }).join('') + '</select></label>' +
      '<h2>' + esc(t('comingBack')) + '</h2><div class="card pad-c">' + v.totals.lines.map(function (l, i) {
        var left = r2(l.qty - returned(v, i));
        return '<div class="ln"><span><b>' + esc(l.desc) + '</b><small>' + esc(t('sold')) + ' ' + l.qty + ' × ' + money(l.price) + (v.totals.registered ? ' · GST ' + l.rate + '%' : '') + (left < l.qty ? ' · ' + esc(t('leftQty')) + ' ' + left : '') + '</small></span>' +
          '<label class="qty">' + esc(t('returnQty')) + '<input data-q="' + i + '" type="number" inputmode="decimal" min="0" step="any" max="' + left + '" value="' + (S.qty[i] || 0) + '"' + (left <= 0 ? ' disabled' : '') + '></label></div>';
      }).join('') + '</div><div id="cnTotals">' + creditTotals(v, c) + '</div>' + act('issue', t('issueCn'), 'btn wide') + '<p class="hint">' + esc(t('cnKeep')) + '</p>';
  }
  function creditTotals(v, c) {
    return '<div class="card pad-c">' + line(t('taxable'), money(c.taxable)) + (v.totals.inter ? line('IGST', money(c.igst)) : v.totals.registered ? line('CGST', money(c.cgst)) + line('SGST', money(c.sgst)) : '') +
      line(t('creditTotal'), money(c.total), 'big') + line(t('newBalance'), money(balance(v) - c.total)) + '</div>';
  }

  function customers() {
    var people = {};
    all().filter(function (v) { return v.status === 'final'; }).forEach(function (v) {
      var key = (v.inv.buyer.gstin || v.inv.buyer.phone || who(v)).toLowerCase();
      var p = people[key] = people[key] || { name: who(v), find: v.inv.buyer.gstin || v.inv.buyer.phone || v.inv.buyer.name, n: 0, billed: 0, due: 0 };
      p.n++; p.billed = r2(p.billed + v.totals.grand - credited(v)); p.due = r2(p.due + Math.max(0, balance(v)));
    });
    var list = Object.keys(people).map(function (k) { return people[k]; }).sort(function (a, b) { return b.billed - a.billed; });
    return '<div class="title"><h1>' + esc(t('customers')) + '</h1></div><div class="card pad-c">' + (list.length ? list.map(function (p) {
      return '<button type="button" class="ln as" data-cust="' + esc(p.find) + '"><span><b>' + esc(p.name) + '</b><small>' + p.n + ' ' + esc(t('invoicesWord')) + (p.due ? ' · ' + esc(t('balance')) + ' ' + money(p.due) : '') + '</small></span><b>' + money(p.billed) + '</b></button>';
    }).join('') : '<p class="empty">' + esc(t('noInvoices')) + '</p>') + '</div>';
  }

  function reports() {
    var h = '<div class="title"><h1>' + esc(t('reports')) + '</h1></div>';
    if (!S.data.pro) return h + proCard(t('repPro'));
    h += periods(['month', 'lastmonth', 'custom']);
    var r = S.report;
    if (!r) return h + '<p class="empty">' + esc(S.period === 'custom' && (!S.from || !S.to) ? t('pickDates') : t('loading')) + '</p>';
    var m = r.summary;
    return h + '<div class="stats">' + stat(t('taxableSales'), m.taxable) + stat('CGST', m.cgst) + stat('SGST', m.sgst) + stat('IGST', m.igst) + '</div><h2>' + esc(t('download')) + '</h2><div class="card pad-c">' +
      ['sales', 'monthly', 'hsn', 'customers', 'credits'].map(function (k) { return '<button type="button" class="ln as" data-csv="' + k + '"><span>' + esc(t('rp_' + k)) + '</span><b class="dl">↓ CSV</b></button>'; }).join('') +
      '</div><p class="hint">' + esc(t('disclaimer')) + '</p>';
  }
  function accountScreen() {
    var d = S.data;
    return '<div class="title"><h1>' + esc(t('account')) + '</h1></div><div class="card pad-c">' + line(t('mobileL'), esc(S.phone)) +
      line(t('plan'), d.pro ? 'Pro · ' + esc(t('till')) + ' ' + esc(nice(d.expiry.slice(0, 10))) : esc(t('free'))) + (d.pro ? '' : line(t('usedMonth'), d.used + ' / ' + d.limit)) + '</div>' +
      (d.pro ? '' : proCard(t('svPro'))) + (window.HNInstall && window.HNInstall.can() ? act('install', t('appInstall'), 'btn wide') : '') + act('logout', t('logout'), 'btn2 wide');
  }

  function render() {
    if (!S.data) return;
    var v = S.id && byId(S.id);
    if (S.id && !v) { S.id = null; S.screen = ''; }
    $('view').innerHTML = v ? (S.screen === 'credit' ? creditScreen(v) : detail(v)) : { invoices: dashboard, customers: customers, reports: reports, account: accountScreen }[S.tab]();
    document.querySelectorAll('[data-tab]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-tab') === S.tab); });
    $('plan').textContent = S.data.pro ? 'Pro' : t('free');
    document.body.classList.toggle('detail', !!v);
  }

  var fromApp = /[?&]app=1\b/.test(location.search);
  function startNew() { location.replace(location.pathname.replace(/my-invoices(\.html)?$/, 'invoice-generator') + '#create'); }
  document.addEventListener('hn-install', function () { if (S.data && S.tab === 'account') render(); });

  // ── server ──────────────────────────────────────────────────────────────
  var cloud, auth, sdk, call, verifier, confirmation;
  function connect() {
    if (fromApp && !navigator.onLine) return startNew();
    cloud = cloud || Promise.all([import(P.SDK + 'firebase-app.js'), import(P.SDK + 'firebase-auth.js'), import(P.SDK + 'firebase-functions.js'), import(P.SDK + 'firebase-app-check.js')]).then(function (m) {
      var app = m[0].initializeApp(P.CONFIG);
      m[3].initializeAppCheck(app, { provider: new m[3].ReCaptchaV3Provider(P.APPCHECK_KEY), isTokenAutoRefreshEnabled: true });
      sdk = m[1]; auth = sdk.getAuth(app);
      var fns = m[2].getFunctions(app, 'us-central1');
      call = function (name, data) { return m[2].httpsCallable(fns, name)(data).then(function (r) { return r.data; }); };
      sdk.onAuthStateChanged(auth, function (u) {
        if (u && u.phoneNumber) {
          S.phone = u.phoneNumber; $('login').hidden = true; load();
          // Use of the installed app, for Admin > GST Invoice > App users.
          if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) call('ftAppOpen').catch(function () {});
        }
        else if (fromApp) startNew(); // the installed app opens on a new bill until you sign in
        else { S.data = null; S.id = null; $('view').innerHTML = ''; $('login').hidden = false; }
      });
    }).catch(function () { cloud = null; fail(); });
    return cloud;
  }
  function fail() { $('view').innerHTML = '<p class="empty">' + esc(t('loadFail')) + '</p>' + act('retry', t('retry'), 'btn wide'); }
  function load() {
    if (!S.data) $('view').innerHTML = '<p class="empty">' + esc(t('loading')) + '</p>';
    return call('ftWorkspace').then(function (d) { S.data = d; S.report = null; render(); if (S.tab === 'reports') loadReport(); }).catch(fail);
  }
  function why(e) { return /resource-exhausted|already-exists|invalid-argument|failed-precondition|permission-denied|not-found/.test(String(e && e.code)) ? e.message : t('actFail'); }
  function change(name, data, done) {
    if (S.busy) return;
    S.busy = true; document.body.classList.add('busy');
    call(name, data).then(function (d) { return load().then(function () { if (done) done(d); }); })
      .catch(function (e) { toast(why(e)); })
      .then(function () { S.busy = false; document.body.classList.remove('busy'); });
  }
  function loadReport() {
    if (!S.data.pro) return;
    var r = range(), now = new Date();
    if (S.period === 'lastmonth') r = [iso(new Date(now.getFullYear(), now.getMonth() - 1, 1)), iso(new Date(now.getFullYear(), now.getMonth(), 0))];
    if (S.period === 'custom' && (!S.from || !S.to)) return;
    var asked = r.join();
    S.report = null; S.asked = asked; render();
    call('ftReport', { from: r[0], to: r[1] }).then(function (d) { if (S.asked === asked) { S.report = d; S.range = r; render(); } }).catch(function (e) { toast(why(e)); });
  }
  function download(name, text) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }

  // ── PDF and share ───────────────────────────────────────────────────────
  function opts(v) { return { pro: S.data.pro, loggedIn: true, stamp: v.status === 'cancelled' ? t('st_cancelled') : '' }; }
  function data(v) { var d = JSON.parse(JSON.stringify(v.inv)); d.number = v.number; return d; }
  function fileName(n) { return String(n).replace(/[^A-Za-z0-9-]/g, '-') + '.pdf'; }
  function creditHtml(v, c) {
    var i = v.inv, inter = v.totals.inter, reg = v.totals.registered;
    function who2(p) { return esc(p.address) + (p.gstin ? '<br>GSTIN: ' + esc(p.gstin) : ''); }
    function ln(l, n) { return '<div><span>' + esc(l) + '</span><span>' + P.inr(n) + '</span></div>'; }
    return '<div class="two"><div><h4>' + esc(i.seller.name) + '</h4>' + who2(i.seller) + '</div><div class="r"><h4>' + esc(t('creditNote')) + '</h4># ' + esc(c.number) + '<br>' + esc(c.date) + '<br>' + esc(t('against')) + ' ' + esc(v.number) + ' · ' + esc(i.date) + '</div></div>' +
      '<div class="two"><div><b>' + esc(t('billTo')) + '</b><br>' + esc(who(v)) + '<br>' + who2(i.buyer) + '</div></div>' +
      '<table><thead><tr><th>' + esc(t('item')) + '</th><th class="r">' + esc(t('qty')) + '</th>' + (reg ? '<th class="r">GST</th>' : '') + '<th class="r">' + esc(t('amount')) + '</th></tr></thead><tbody>' +
      c.lines.map(function (l) { return '<tr><td>' + esc(l.desc) + (l.hsn ? '<br><small>HSN/SAC ' + esc(l.hsn) + '</small>' : '') + '</td><td class="r">' + l.qty + ' ' + esc(l.unit) + '</td>' + (reg ? '<td class="r">' + l.rate + '%</td>' : '') + '<td class="r">' + P.inr(l.total) + '</td></tr>'; }).join('') +
      '</tbody></table><div class="tot">' + (reg ? ln(t('taxable'), c.taxable) + (inter ? ln('IGST', c.igst) : ln('CGST', c.cgst) + ln('SGST', c.sgst)) : '') + (c.roundOff ? ln(t('roundOff'), c.roundOff) : '') + '<div class="g"><span>' + esc(t('creditTotal')) + '</span><span>' + P.inr(c.total) + '</span></div></div>' +
      '<p>' + esc(C.amountInWords(c.total)) + '</p>' + (c.reason ? '<p>' + esc(t('reason')) + ': ' + esc(c.reason) + '</p>' : '') + '<div class="sign">' + esc(t('signFor')) + ' ' + esc(i.seller.name) + '<div>' + esc(t('signatory')) + '</div></div>';
  }
  function pdf(v) { toast(t('making')); P.pdf(data(v), opts(v)).then(function (p) { p.save(fileName(v.number)); toast(t('downloaded')); call('ftCountPdf').catch(function () {}); }).catch(function () { toast(t('pdfFail')); }); }
  function share(v) {
    if (!S.data.pro) { toast(t('sharePro')); S.id = null; S.tab = 'account'; return render(); }
    toast(t('making'));
    P.pdf(data(v), opts(v)).then(function (p) {
      var file = new File([p.output('blob')], fileName(v.number), { type: 'application/pdf' });
      function viaChat() {
        p.save(file.name);
        var phone = String(v.inv.buyer.phone || '').replace(/\D/g, '').slice(-10);
        window.open('https://wa.me/' + (phone.length === 10 ? '91' + phone : '') + '?text=' + encodeURIComponent(t('waText') + ' ' + v.number + ' · ' + money(v.totals.grand)), '_blank', 'noopener');
        toast(t('attach'));
      }
      if (navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file], title: file.name }).catch(function (e) { if (e && e.name !== 'AbortError') viaChat(); });
      viaChat();
    }).catch(function () { toast(t('pdfFail')); });
  }
  // Copying or finishing a draft happens in the generator.
  function toEditor(v, draft) {
    try {
      localStorage.setItem('hn_gst_handoff', JSON.stringify({ inv: v.inv, draftId: draft ? v.id : '' }));
    } catch (e) { return toast(t('actFail')); }
    location.href = MAKE + '#create';
  }
  function buy(cycle) {
    toast(t('opening'));
    call('ftCreateOrder', { cycle: cycle }).then(function (d) {
      var form = document.createElement('form'); form.method = 'POST'; form.action = d.paymentUrl;
      Object.keys(d.params).forEach(function (k) { var i = document.createElement('input'); i.type = 'hidden'; i.name = k; i.value = d.params[k]; form.appendChild(i); });
      document.body.appendChild(form); form.submit();
    }).catch(function () { toast(t('payOff')); });
  }

  function sendOtp() {
    var n = $('mobile').value.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(n)) { $('otpErr').textContent = t('badMobile'); return; }
    $('sendOtp').disabled = true; $('otpErr').textContent = '';
    connect().then(function () {
      verifier = verifier || new sdk.RecaptchaVerifier(auth, 'recaptcha', { size: 'invisible' });
      return sdk.signInWithPhoneNumber(auth, '+91' + n, verifier);
    }).then(function (c) { confirmation = c; $('otpStep1').hidden = true; $('otpStep2').hidden = false; $('otp').focus(); })
      .catch(function () { $('otpErr').textContent = t('otpFail'); if (verifier) { verifier.clear(); verifier = null; $('recaptcha').innerHTML = ''; } })
      .then(function () { $('sendOtp').disabled = false; });
  }
  function verifyOtp() {
    if (!confirmation) return;
    $('verifyOtp').disabled = true; $('otpErr').textContent = '';
    confirmation.confirm($('otp').value.trim()).then(function () {
      // Counted once per mobile number, with the page that brought the person here.
      var src = ''; try { src = JSON.parse(localStorage.getItem('hn_inv_src')).k; } catch (e) {}
      return call('ftSignup', { source: src }).catch(function () {});
    }).catch(function () { $('otpErr').textContent = t('badOtp'); }).then(function () { $('verifyOtp').disabled = false; });
  }

  function top() { window.scrollTo(0, 0); }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act],[data-tab],[data-id],[data-period],[data-filter],[data-method],[data-csv],[data-cust],[data-cnpdf]'); if (!el) return;
    var a = el.getAttribute('data-act'), v = S.id && byId(S.id), x;
    if (a === 'send') return sendOtp();
    if (a === 'verify') return verifyOtp();
    if (a === 'retry') return call ? load() : connect();
    if (!S.data) return;
    if ((x = el.getAttribute('data-tab'))) { S.tab = x; S.id = null; S.screen = ''; if (x === 'reports') { S.period = 'month'; render(); loadReport(); } else render(); return top(); }
    if ((x = el.getAttribute('data-id'))) { S.id = x; S.screen = ''; S.method = 'upi'; S.payKey = uid(); render(); return top(); }
    if ((x = el.getAttribute('data-period'))) { S.period = x; if (S.tab === 'reports') { S.report = null; render(); loadReport(); } else render(); return; }
    if ((x = el.getAttribute('data-filter'))) { S.filter = x; return render(); }
    if ((x = el.getAttribute('data-method'))) { S.method = x; document.querySelectorAll('[data-method]').forEach(function (b) { b.classList.toggle('on', b === el); }); return; }
    if ((x = el.getAttribute('data-csv'))) return download('hisaabnow-' + x + '-' + S.range[0] + '-to-' + S.range[1] + '.csv', S.report.files[x]);
    if (el.hasAttribute('data-cust')) { S.q = el.getAttribute('data-cust'); S.tab = 'invoices'; S.filter = 'all'; S.period = 'custom'; S.from = ''; S.to = ''; render(); return top(); }
    if (el.hasAttribute('data-cnpdf')) {
      var c = v.credits[el.getAttribute('data-cnpdf')]; toast(t('making'));
      return P.pdf(null, { body: creditHtml(v, c) }).then(function (p) { p.save(fileName(c.number)); toast(t('downloaded')); }).catch(function () { toast(t('pdfFail')); });
    }
    if (a === 'install') return window.HNInstall.open();
    if (a === 'logout') return sdk.signOut(auth);
    if (a === 'buy-monthly') return buy('monthly');
    if (a === 'buy-annual') return buy('annual');
    if (a === 'new') { try { localStorage.removeItem('hn_gst_draft'); localStorage.removeItem('hn_gst_draftid'); } catch (err) {} return; }
    if (a === 'back') { S.id = null; S.screen = ''; return render(); }
    if (!v) return;
    if (a === 'detail') { S.screen = ''; render(); return top(); }
    if (a === 'credit') { S.screen = 'credit'; S.qty = {}; S.reason = ''; S.cnKey = uid(); render(); return top(); }
    if (a === 'pdf') return pdf(v);
    if (a === 'share') return share(v);
    if (a === 'remind') {
      if (!S.data.pro) { S.id = null; S.tab = 'account'; render(); return top(); }
      var mob = String(v.inv.buyer.phone || '').replace(/\D/g, '').slice(-10);
      return window.open('https://wa.me/' + (mob.length === 10 ? '91' + mob : '') + '?text=' + encodeURIComponent(reminderText(v)), '_blank', 'noopener');
    }
    if (a === 'dup') return toEditor(v, false);
    if (a === 'edit') return toEditor(v, true);
    if (a === 'delete') { if (window.confirm(t('askDelete'))) change('ftDeleteDraft', { id: v.id }, function () { S.id = null; render(); }); return; }
    if (a === 'cancel') { if (window.confirm(t('askCancel').replace('{n}', v.number))) change('ftCancelInvoice', { id: v.id }, function () { toast(t('cancelled')); }); return; }
    if (a === 'pay') {
      var amt = Number(String($('pAmt').value).replace(/[,\s₹]/g, ''));
      if (!(amt > 0) || amt > balance(v) + 0.001) return toast(t('badAmount'));
      return change('ftRecordPayment', { id: v.id, amount: amt, date: $('pDate').value, method: S.method, ref: $('pRef').value, key: S.payKey }, function () { S.payKey = uid(); toast(t('paySaved')); });
    }
    if (a === 'issue') {
      var lines = Object.keys(S.qty).filter(function (i) { return S.qty[i] > 0; }).map(function (i) { return { i: Number(i), qty: S.qty[i] }; });
      if (!lines.length) return toast(t('chooseQty'));
      if (!window.confirm(t('askCredit').replace('{a}', money(creditPreview(v).total)))) return;
      return change('ftCreditNote', { id: v.id, lines: lines, reason: $('cnReason').value, key: S.cnKey }, function (d) { S.screen = ''; render(); toast(d.number + ' ' + t('issued')); });
    }
  });
  document.addEventListener('input', function (e) {
    var el = e.target, s = el.getAttribute('data-s'), q = el.getAttribute('data-q');
    if (s === 'q') { S.q = el.value; $('rows').innerHTML = rows(); }
    else if (q != null) {
      var v = byId(S.id), left = r2(v.totals.lines[q].qty - returned(v, Number(q)));
      var n = Math.min(Math.max(Number(el.value) || 0, 0), left);
      if (Number(el.value) > left) el.value = n;
      S.qty[q] = r2(n); $('cnTotals').innerHTML = creditTotals(v, creditPreview(v));
    }
  });
  document.addEventListener('change', function (e) {
    var s = e.target.getAttribute('data-s');
    if (s === 'from' || s === 'to') { S[s] = e.target.value; if (S.tab === 'reports') { S.report = null; render(); loadReport(); } else render(); }
    if (e.target.id === 'cnReason') S.reason = e.target.value;
  });
  var payu = new URLSearchParams(location.search).get('payu');
  if (payu) toast(t('pay_' + (/^(success|failed|pending)$/.test(payu) ? payu : 'failed')));
  connect();
})();
