/* GST maths shared by the browser and the Cloud Function (copied to functions/freetools/gst-core.js). */
(function (root) {
  'use strict';
  var RATES = [0, 5, 18, 40];
  var STATES = { '01': 'Jammu & Kashmir', '02': 'Himachal Pradesh', '03': 'Punjab', '04': 'Chandigarh', '05': 'Uttarakhand', '06': 'Haryana', '07': 'Delhi', '08': 'Rajasthan', '09': 'Uttar Pradesh', '10': 'Bihar', '11': 'Sikkim', '12': 'Arunachal Pradesh', '13': 'Nagaland', '14': 'Manipur', '15': 'Mizoram', '16': 'Tripura', '17': 'Meghalaya', '18': 'Assam', '19': 'West Bengal', '20': 'Jharkhand', '21': 'Odisha', '22': 'Chhattisgarh', '23': 'Madhya Pradesh', '24': 'Gujarat', '26': 'Dadra & Nagar Haveli and Daman & Diu', '27': 'Maharashtra', '29': 'Karnataka', '30': 'Goa', '31': 'Lakshadweep', '32': 'Kerala', '33': 'Tamil Nadu', '34': 'Puducherry', '35': 'Andaman & Nicobar Islands', '36': 'Telangana', '37': 'Andhra Pradesh', '38': 'Ladakh', '97': 'Other Territory' };

  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[,\s₹]/g, '')); return isFinite(n) && n > 0 ? n : 0; }
  function r2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  var CP = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function gstinCheckChar(g) {
    var f = 2, s = 0;
    for (var i = g.length - 1; i >= 0; i--) { var d = CP.indexOf(g[i]) * f; f = f === 2 ? 1 : 2; s += Math.floor(d / 36) + d % 36; }
    return CP[(36 - s % 36) % 36];
  }
  /* '' = fine (blank is allowed), otherwise a code the page translates */
  function gstinError(g) {
    g = String(g || '').trim().toUpperCase();
    if (!g) return '';
    if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g)) return 'format';
    if (gstinCheckChar(g.slice(0, 14)) !== g[14]) return 'checksum';
    return STATES[g.slice(0, 2)] ? '' : 'state';
  }

  function compute(inv) {
    var registered = !!String((inv.seller && inv.seller.gstin) || '').trim();
    var inter = registered && !!inv.seller.state && !!inv.pos && inv.seller.state !== inv.pos;
    var incl = registered && !!inv.inclusive;
    var items = (inv.items || []).filter(function (i) { return i && (String(i.desc || '').trim() || num(i.price)); });
    var nets = items.map(function (i) {
      var gross = r2(num(i.qty) * num(i.price));
      var d = i.discType === 'amt' ? num(i.disc) : gross * Math.min(num(i.disc), 100) / 100;
      return r2(gross - Math.min(d, gross));
    });
    var netSum = r2(nets.reduce(function (a, b) { return a + b; }, 0));
    var invDisc = inv.discType === 'amt' ? num(inv.disc) : netSum * Math.min(num(inv.disc), 100) / 100;
    invDisc = r2(Math.min(invDisc, netSum));
    var left = invDisc;
    var lines = items.map(function (i, k) {
      var share = k === items.length - 1 ? left : (netSum ? Math.min(left, r2(invDisc * nets[k] / netSum)) : 0);
      left = r2(left - share);
      var net = r2(nets[k] - share);
      var rate = registered && RATES.indexOf(Number(i.gst)) >= 0 ? Number(i.gst) : 0;
      var taxable = incl ? r2(net * 100 / (100 + rate)) : net;
      var tax = incl ? r2(net - taxable) : r2(taxable * rate / 100);
      var cgst = inter ? 0 : r2(tax / 2);
      return {
        desc: String(i.desc || ''), hsn: String(i.hsn || ''), qty: num(i.qty), unit: String(i.unit || ''), price: num(i.price), rate: rate,
        discount: r2(r2(num(i.qty) * num(i.price)) - net), taxable: taxable, tax: tax,
        cgst: cgst, sgst: inter ? 0 : r2(tax - cgst), igst: inter ? tax : 0, total: r2(taxable + tax)
      };
    });
    function sum(k) { return r2(lines.reduce(function (a, l) { return a + l[k]; }, 0)); }
    var gross = sum('total'), grand = Math.round(gross);
    var exempt = lines.length > 0 && lines.every(function (l) { return l.rate === 0; });
    return {
      registered: registered, inter: inter, inclusive: incl, lines: lines,
      taxable: sum('taxable'), cgst: sum('cgst'), sgst: sum('sgst'), igst: sum('igst'), tax: sum('tax'),
      discount: sum('discount'), gross: gross, roundOff: r2(grand - gross), grand: grand,
      title: !registered ? 'Bill' : (exempt ? 'Bill of Supply' : 'Tax Invoice')
    };
  }

  var ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  var TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  function two(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : ''); }
  function words(n) {
    var o = [], c = Math.floor(n / 1e7); n %= 1e7;
    var l = Math.floor(n / 1e5); n %= 1e5;
    var t = Math.floor(n / 1e3); n %= 1e3;
    var h = Math.floor(n / 100); n %= 100;
    if (c) o.push(words(c) + ' Crore');
    if (l) o.push(two(l) + ' Lakh');
    if (t) o.push(two(t) + ' Thousand');
    if (h) o.push(ONES[h] + ' Hundred');
    if (n) o.push(two(n));
    return o.join(' ');
  }
  function amountInWords(a) { return 'Rupees ' + (words(Math.round(a)) || 'Zero') + ' Only'; }

  var api = { RATES: RATES, STATES: STATES, compute: compute, gstinError: gstinError, gstinCheckChar: gstinCheckChar, amountInWords: amountInWords, r2: r2 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GSTCore = api;
})(this);
