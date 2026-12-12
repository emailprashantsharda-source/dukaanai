/* HisaabNow free template download with a WhatsApp number.
   Any <form data-tpl-file="/tools/x.xlsx" data-business="restaurant"> on a tools page:
   asks for a mobile number, saves it as a lead through window.hnSaveLead (hn-lead.js, same
   endpoint and Admin > Chat Leads view as the product pages), then starts the download.
   If hn-lead.js did not load or the network is slow, the download still starts. Never throws. */
(function () {
  'use strict';
  function valid(v) {
    var d = String(v || '').replace(/\D/g, '');
    if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return /^[6-9]\d{9}$/.test(d);
  }
  function start(file) {
    var a = document.createElement('a');
    a.href = file;
    a.setAttribute('download', '');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
  var forms = document.querySelectorAll('form[data-tpl-file]');
  Array.prototype.forEach.call(forms, function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = f.querySelector('input[name="phone"]');
      var box = f.parentNode;
      var err = box.querySelector('.tpl-err');
      var ok = box.querySelector('.tpl-ok');
      var btn = f.querySelector('button');
      if (!valid(input && input.value)) {
        if (err) err.textContent = 'Enter a valid 10-digit mobile number.';
        return;
      }
      if (err) err.textContent = '';
      btn.disabled = true;
      var file = f.getAttribute('data-tpl-file');
      var saved;
      try {
        saved = typeof window.hnSaveLead === 'function'
          ? window.hnSaveLead({ phone: input.value, business: f.getAttribute('data-business') || 'other', kind: 'template', shopName: '' })
          : Promise.resolve();
      } catch (x) { saved = Promise.resolve(); }
      saved.then(function () {
        start(file);
        if (ok) ok.hidden = false;
        btn.disabled = false;
      });
    });
  });
})();
