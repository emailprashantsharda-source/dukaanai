/* Wording for the "free invoice generator" page (any business, GST optional).
   build.js renders it from the same landing template as the GST generator. [English, Hindi] */
const s = {
  title: ['Free Invoice Generator: Make a Bill & Download PDF | HisaabNow', 'फ्री इनवॉइस जनरेटर: बिल बनाएं और PDF डाउनलोड करें | HisaabNow'],
  desc: ['Free invoice generator for any business. Make an invoice or bill on your phone and download the PDF. No signup. Add GST only if you are registered.', 'किसी भी कारोबार के लिए फ्री इनवॉइस जनरेटर। फ़ोन पर बिल बनाएं और PDF डाउनलोड करें। साइन-अप नहीं। GST तभी जोड़ें जब आप रजिस्टर्ड हों।'],
  badge: ['Free · No signup · Works on phone', 'फ्री · साइनअप नहीं · फ़ोन पर चलता है'],
  h1: ['Free Invoice Generator', 'फ्री इनवॉइस जनरेटर'],
  lead: ['Make an invoice or bill for any business and download it as a PDF. Add GST only if you are registered.', 'किसी भी कारोबार के लिए इनवॉइस या बिल बनाएं और PDF डाउनलोड करें। GST तभी जोड़ें जब आप रजिस्टर्ड हों।'],
  t1: ['GST optional (CGST, SGST, IGST)', 'GST वैकल्पिक (CGST, SGST, IGST)'],
  cta: ['Create Invoice Free', 'फ्री इनवॉइस बनाएं'],
  f2: ['GST Optional', 'GST वैकल्पिक'], f2d: ['Leave GSTIN blank for a plain invoice, or add it and tax is calculated.', 'सादे बिल के लिए GSTIN खाली छोड़ें, या डालें और टैक्स अपने आप निकलेगा।'],
  a2: ['Yes. Leave the GSTIN blank and no tax is added. If you are GST-registered, enter your GSTIN and the tax is calculated for you.', 'हाँ। GSTIN खाली छोड़ें, कोई टैक्स नहीं जुड़ेगा। GST में रजिस्टर्ड हैं तो GSTIN डालें, टैक्स अपने आप निकलेगा।'],
  q2: ['Can I make an invoice without GST?', 'क्या GST के बिना इनवॉइस बना सकते हैं?'],
  nInvoice: ['Invoice', 'इनवॉइस'], createT: ['Create Invoice', 'इनवॉइस बनाएं'],
  spDone: ['✓ PDF downloaded', '✓ PDF डाउनलोड हो गया'],
  spTitle: ['Save this invoice?', 'यह बिल सेव करें?'],
  spSub: ['Find it again, copy it for the next bill. 5 saved invoices a month free.', 'बाद में फिर देखें, अगले बिल के लिए कॉपी करें। महीने के 5 सेव बिल फ्री।'],
  spMobile: ['Mobile number', 'मोबाइल नंबर'],
  spSave: ['Verify & save', 'वेरिफ़ाई करके सेव करें'],
  spLater: ['Not now', 'अभी नहीं'],
  spAgain: ['Download the PDF again to get this number on it.', 'PDF पर यह नंबर पाने के लिए दोबारा डाउनलोड करें।'],
  billTitle: ['Invoice', 'इनवॉइस'],
  gstPage: ['Need a GST tax invoice or Excel format?', 'GST टैक्स इनवॉइस या Excel फ़ॉर्मेट चाहिए?'],
};
const sample = (total) => `<b>Asha Design Studio</b><div class="muted">INV-000001</div>
      <div class="l"><span>Logo design × 1</span><span>₹4,000</span></div>
      <div class="l"><span>Visiting cards × 100</span><span>₹600</span></div>
      <div class="l"><span>Social media posts × 4</span><span>₹2,000</span></div>
      <div class="t"><span>${total}</span><span>₹6,600</span></div>`;
module.exports = { slug: '/free-tools/invoice-generator', s, sample };
