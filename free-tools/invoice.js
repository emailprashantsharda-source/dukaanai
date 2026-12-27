/* The "free invoice generator" page (any business, GST optional), English and Hindi.
   Run, in this order: node free-tools/invoice.js && node free-tools/embed.js && node free-tools/banner.js */
const fs = require('fs');
const path = require('path');
const BASE = 'https://hisaabnow.com';
const SLUG = '/free-tools/invoice-generator';
const T = [{
  lang: 'en-IN', title: 'Free Invoice Generator: Make a Bill & Download PDF | HisaabNow',
  desc: 'Free invoice generator for any business. Make an invoice or bill on your phone and download the PDF. No signup. Add GST only if you are registered.',
  badge: 'Free · No signup · Works on phone', h1: 'Free Invoice Generator',
  lead: 'Make an invoice or bill for any business and download it as a PDF. Add GST only if you are registered.',
  login: 'Log in', other: 'हिंदी', limit: '5 saved invoices a month free', pdf: 'Download PDF', more: '+ More options (address, UPI, due date, discount)',
  proH: 'Do all your invoice work in one place', price: 'Pro · ₹99/month or ₹950/year', proText: 'Unlimited saved invoices, your logo, no HisaabNow branding and WhatsApp share.', getPro: 'Get Pro',
  whoH: 'Who can use it', who: 'Freelancers, shops, service providers and small businesses.', gst: 'Need a GST tax invoice or Excel format?', faqH: 'Frequently asked questions',
  faq: [['Is this invoice generator free?', 'Yes. You can create an invoice and download the PDF without an account. The free plan saves 5 invoices a month.'],
    ['Can I make an invoice without GST?', 'Yes. Leave the GSTIN blank and no tax is added. If you are GST-registered, enter your GSTIN and the tax is calculated for you.']],
  tools: 'Free tools', privacy: 'Privacy',
  app: { createT: 'Create Invoice', nInvoice: 'Invoice', billTitle: 'Invoice' },
}, {
  lang: 'hi-IN', title: 'फ्री इनवॉइस जनरेटर: बिल बनाएं और PDF डाउनलोड करें | HisaabNow',
  desc: 'किसी भी कारोबार के लिए फ्री इनवॉइस जनरेटर। फ़ोन पर बिल बनाएं और PDF डाउनलोड करें। साइन-अप नहीं। GST तभी जोड़ें जब आप रजिस्टर्ड हों।',
  badge: 'फ्री · साइनअप नहीं · फ़ोन पर चलता है', h1: 'फ्री इनवॉइस जनरेटर',
  lead: 'किसी भी कारोबार के लिए इनवॉइस या बिल बनाएं और PDF डाउनलोड करें। GST तभी जोड़ें जब आप रजिस्टर्ड हों।',
  login: 'लॉग इन', other: 'English', limit: 'हर महीने 5 सेव बिल फ्री', pdf: 'PDF डाउनलोड', more: '+ और विकल्प (पता, UPI, भुगतान तारीख, छूट)',
  proH: 'बिल का सारा काम एक जगह', price: 'Pro · ₹99/महीना या ₹950/साल', proText: 'अनलिमिटेड सेव बिल, आपका लोगो, HisaabNow ब्रांडिंग नहीं और WhatsApp शेयर।', getPro: 'Pro लें',
  whoH: 'किसके काम का है', who: 'फ्रीलांसर, दुकानदार, सर्विस देने वाले और छोटे कारोबार।', gst: 'GST टैक्स इनवॉइस या Excel फ़ॉर्मेट चाहिए?', faqH: 'अक्सर पूछे जाने वाले सवाल',
  faq: [['क्या यह इनवॉइस जनरेटर फ्री है?', 'हाँ। बिना अकाउंट के इनवॉइस बनाएं और PDF डाउनलोड करें। फ्री प्लान में महीने के 5 बिल सेव होते हैं।'],
    ['क्या GST के बिना इनवॉइस बना सकते हैं?', 'हाँ। GSTIN खाली छोड़ें, कोई टैक्स नहीं जुड़ेगा। GST में रजिस्टर्ड हैं तो GSTIN डालें, टैक्स अपने आप निकलेगा।']],
  tools: 'फ्री टूल्स', privacy: 'प्राइवेसी',
  app: { createT: 'इनवॉइस बनाएं', nInvoice: 'इनवॉइस', billTitle: 'इनवॉइस' },
}];

const root = path.join(__dirname, '..');
T.forEach((t, l) => {
  const pre = l ? '/hi' : '';
  const url = BASE + pre + SLUG;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: t.h1, url, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', inLanguage: t.lang, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  const html = `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t.title.replace(/&/g, '&amp;')}</title>
<meta name="description" content="${t.desc}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en-in" href="${BASE + SLUG}">
<link rel="alternate" hreflang="hi-in" href="${BASE}/hi${SLUG}">
<link rel="alternate" hreflang="x-default" href="${BASE + SLUG}">
<meta property="og:title" content="${t.h1}">
<meta property="og:description" content="${t.desc}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}/og-image.jpg">
<link rel="icon" href="/favicon.ico">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Devanagari:wght@400;600;700;800&display=swap">
<link rel="stylesheet" href="/free-tools/gst-embed.css?v=2">
<link rel="stylesheet" href="/free-tools/invoice.css?v=1">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script src="/hn-analytics.js" defer></script>
</head>
<body>
<div class="gstx">
<header class="wrap top"><a class="logo" href="${pre}/"><i>H</i>HisaabNow</a><div class="acts"><a class="link" href="${l ? SLUG : '/hi' + SLUG}">${t.other}</a><button class="btn2" data-act="login">${t.login}</button></div></header>
</div>
<main>
<div class="gstx"><section class="wrap intro"><span class="badge">${t.badge}</span><h1>${t.h1}</h1><p class="lead">${t.lead}</p></section></div>
<div class="simple" id="simple">
<!--gstx:app-->
<!--/gstx:app-->
<div class="gstx under"><button type="button" class="link" id="moreBtn">${t.more}</button><button type="button" class="btn" data-act="pdf">${t.pdf}</button><p class="muted">${t.limit}</p></div>
</div>
<div class="gstx"><section class="wrap info">
<h2>${t.proH}</h2><div class="card pro"><b>${t.price}</b><p>${t.proText}</p><button class="btn" data-act="plans">${t.getPro}</button></div>
<h2>${t.whoH}</h2><p>${t.who}</p><p><a class="link" href="${pre}/tools/gst-invoice-generator">${t.gst} →</a></p>
<h2>${t.faqH}</h2>${t.faq.map(([q, a]) => `<details class="card"><summary>${q}</summary><p>${a}</p></details>`).join('')}
</section></div>
</main>
<div class="gstx"><footer><div class="wrap">© HisaabNow · <a href="${pre}/tools/">${t.tools}</a> · <a href="/legal/privacy.html">${t.privacy}</a></div></footer></div>
<!--gstx:foot-->
<!--/gstx:foot-->
<script>
(function () {
  var box = document.getElementById('simple'), more = document.getElementById('moreBtn');
  function v(f) { var e = box.querySelector('[data-f="' + f + '"]'); return e && e.value.trim(); }
  function sync() { box.classList.toggle('reg', !!v('seller.gstin')); }
  if (['seller.address', 'seller.upi', 'buyer.phone', 'buyer.address', 'due', 'disc', 'notes', 'terms'].some(v)) box.classList.add('more');
  more.hidden = box.classList.contains('more');
  more.addEventListener('click', function () { box.classList.add('more'); more.hidden = true; });
  box.addEventListener('input', sync); box.addEventListener('click', function () { setTimeout(sync); }); sync();
})();
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(root, l ? 'hi/free-tools' : 'free-tools', 'invoice-generator.html'), html);
});
module.exports = { T };
console.log('invoice pages written');
