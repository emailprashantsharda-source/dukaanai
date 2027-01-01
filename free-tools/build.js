/* Builds the English and Hindi invoice landing pages:  node free-tools/build.js && node free-tools/embed.js && node free-tools/banner.js */
const fs = require('fs');
const path = require('path');
const BASE = 'https://hisaabnow.com';
const SLUG = '/free-tools/gst-invoice-generator';

// key: [English, Hindi]
const S = {
  title: ['Free GST Invoice Generator: Create & Download PDF | HisaabNow', 'फ्री GST बिल जनरेटर: बिल बनाएं और PDF डाउनलोड करें | HisaabNow'],
  desc: ['Create a GST invoice free, without signup. CGST, SGST and IGST calculated for you, live preview and PDF download. Verify your mobile only to save invoices.', 'बिना साइन-अप के फ्री GST बिल बनाएं। CGST, SGST, IGST का हिसाब अपने आप, लाइव प्रीव्यू और PDF डाउनलोड। बिल सेव करने के लिए ही मोबाइल वेरिफ़ाई करें।'],
  badge: ['Free GST Invoice Generator', 'फ्री GST बिल जनरेटर'],
  h1: ['Create Professional GST Invoices in Seconds', 'कुछ ही सेकंड में प्रोफ़ेशनल GST बिल बनाएं'],
  lead: ['Generate GST invoices and download the PDF. Made for small businesses, shops and MSMEs.', 'GST बिल बनाएं और PDF डाउनलोड करें। छोटे व्यापार, दुकानों और MSME के लिए।'],
  t1: ['GST calculation (CGST, SGST, IGST)', 'GST का हिसाब (CGST, SGST, IGST)'],
  t2: ['Clean, professional invoice', 'साफ़-सुथरा प्रोफ़ेशनल बिल'],
  t3: ['Live preview and PDF download', 'लाइव प्रीव्यू और PDF डाउनलोड'],
  t4: ['No mandatory registration', 'रजिस्ट्रेशन ज़रूरी नहीं'],
  cta: ['Create GST Invoice Free', 'फ्री GST बिल बनाएं'],
  how: ['See How It Works', 'कैसे काम करता है'],
  login: ['Login', 'लॉगिन'], start: ['Get Started Free', 'फ्री में शुरू करें'],
  tools: ['Free Tools', 'फ्री टूल्स'], pricing: ['Pricing', 'प्लान और कीमत'], blog: ['Blog', 'ब्लॉग'],
  f1: ['Fast & Easy', 'तेज़ और आसान'], f1d: ['Fill the form and watch the invoice build.', 'फ़ॉर्म भरें, बिल साथ-साथ बनता दिखे।'],
  f2: ['GST Aware', 'GST के हिसाब से'], f2d: ['Tax split by place of supply, GSTIN check, amount in words.', 'सप्लाई की जगह से टैक्स, GSTIN जांच, राशि शब्दों में।'],
  f3: ['Mobile Friendly', 'मोबाइल पर आसान'], f3d: ['Make a bill from your phone at the counter.', 'काउंटर पर फ़ोन से ही बिल बनाएं।'],
  f4: ['Save & Reuse', 'सेव करें, दोबारा बनाएं'], f4d: ['Verify your mobile to keep invoices and copy them.', 'बिल सेव रखने और कॉपी करने के लिए मोबाइल वेरिफ़ाई करें।'],
  howTitle: ['How it works', 'कैसे काम करता है'],
  h1s: ['1. Fill your business, customer and items.', '1. अपना व्यापार, ग्राहक और सामान भरें।'],
  h2s: ['2. Check the live preview.', '2. लाइव प्रीव्यू देखें।'],
  h3s: ['3. Download the PDF, or verify your mobile and save it.', '3. PDF डाउनलोड करें, या मोबाइल वेरिफ़ाई करके सेव करें।'],
  free: ['Free', 'फ्री'], pro: ['Pro', 'Pro'], biz: ['Business', 'Business'],
  mo: ['/month', '/महीना'], yr: ['or ₹950 a year (save 20%)', 'या ₹950 सालाना (20% बचत)'],
  p1a: ['5 saved invoices a month', 'हर महीने 5 सेव बिल'], p1b: ['PDF download', 'PDF डाउनलोड'], p1c: ['HisaabNow branding on invoices', 'बिल पर HisaabNow ब्रांडिंग'],
  p2a: ['Unlimited saved invoices', 'अनलिमिटेड सेव बिल'], p2b: ['No HisaabNow branding', 'HisaabNow ब्रांडिंग नहीं'], p2c: ['Your logo on invoices', 'बिल पर आपका लोगो'], p2d: ['Share PDF on WhatsApp', 'WhatsApp पर PDF भेजें'],
  bizH: ['Your own billing app, in your brand', 'आपके ब्रांड में आपका अपना बिलिंग ऐप'], bizL: ['Your shop’s name and logo on the app. Download it on your phone and start billing.', 'ऐप पर आपकी दुकान का नाम और लोगो। फ़ोन में डाउनलोड करें और बिलिंग शुरू करें।'],
  bizApp: ['Your app · Android download', 'आपका ऐप · Android डाउनलोड'], priceAsk: ['Price on request', 'कीमत पूछने पर'], req: ['Request on WhatsApp', 'WhatsApp पर पूछें'],
  bizMsg: ['Hi, I want my own branded billing app (Business plan). My business name is: ', 'नमस्ते, मुझे अपने ब्रांड का बिलिंग ऐप चाहिए (Business प्लान)। मेरे व्यापार का नाम: '],
  p3c: ['App with your name and logo', 'आपके नाम और लोगो वाला ऐप'], p3d: ['Set up for you by our team', 'हमारी टीम सेट करके देगी'],
  p3a: ['Team logins and multiple GSTIN', 'टीम लॉगिन और कई GSTIN'], p3b: ['GST reports and export', 'GST रिपोर्ट और एक्सपोर्ट'], soon: ['Coming soon', 'जल्द आ रहा है'],
  upPro: ['Get Pro', 'Pro लें'], monthly: ['Pay ₹99 monthly', '₹99 महीना दें'], annual: ['Pay ₹950 yearly (save 20%)', '₹950 सालाना दें (20% बचत)'],
  moreTools: ['More free tools', 'और फ्री टूल्स'],
  tool1: ['GST Calculator', 'GST कैलकुलेटर'], tool2: ['Profit Margin Calculator', 'प्रॉफ़िट मार्जिन कैलकुलेटर'], tool3: ['Discount Calculator', 'डिस्काउंट कैलकुलेटर'], tool4: ['All free tools', 'सभी फ्री टूल्स'],
  faq: ['Common questions', 'आम सवाल'],
  q1: ['Is it really free?', 'क्या यह सच में फ्री है?'], a1: ['Yes. Creating and downloading needs no account. The free plan saves 5 invoices a month.', 'हाँ। बिल बनाने और डाउनलोड करने के लिए अकाउंट नहीं चाहिए। फ्री प्लान में महीने के 5 बिल सेव होते हैं।'],
  q2: ['I do not have a GSTIN. Can I use it?', 'मेरे पास GSTIN नहीं है, क्या इस्तेमाल कर सकते हैं?'], a2: ['Yes. Leave GSTIN blank: no tax is added and the document is titled Bill.', 'हाँ। GSTIN खाली छोड़ें: टैक्स नहीं जुड़ेगा और दस्तावेज़ पर Bill लिखा होगा।'],
  q3: ['Does this file my GST return?', 'क्या इससे GST रिटर्न भरता है?'], a3: ['No. It makes invoices only and is not connected to the GST portal.', 'नहीं। यह सिर्फ़ बिल बनाता है, GST पोर्टल से जुड़ा नहीं है।'],
  guide: ['Read the GST invoice format guide', 'GST बिल फ़ॉर्मेट गाइड पढ़ें'],
  nInvoice: ['GST Invoice', 'GST बिल'], nList: ['My Invoices', 'मेरे बिल'],
  pay_d: ['Payment details on invoice', 'बिल पर भुगतान की जानकारी'], bankName: ['Bank account name', 'खाताधारक का नाम'], accNo: ['Account number', 'खाता नंबर'], ifsc: ['IFSC', 'IFSC'], bankT: ['Bank details', 'बैंक की जानकारी'],
  payTerms: ['Payment terms', 'भुगतान की शर्त'], ptNone: ['Not set', 'तय नहीं'], pt0: ['Due on receipt', 'बिल मिलते ही'], ptDays: ['Due in {n} days', '{n} दिन में'], refL: ['Reference / PO number', 'रेफ़रेंस / PO नंबर'], refT: ['Ref', 'रेफ़रेंस'],
  useNew: ['+ Use “{x}” as new customer', '+ “{x}” को नया ग्राहक रखें'], due_amt: ['Due', 'बाकी'], noDues: ['No dues', 'कुछ बाकी नहीं'],
  navInstall: ['Install app', 'ऐप इंस्टॉल करें'], appMenu: ['Open your browser menu and choose “Install app” or “Add to Home screen”.', 'ब्राउज़र मेन्यू खोलें और “ऐप इंस्टॉल करें” या “होम स्क्रीन पर जोड़ें” चुनें।'], appSub: ['Free · takes very little space', 'फ्री · बहुत कम जगह लेता है'], appWhy: ['Make bills from your home screen, like an app.', 'होम स्क्रीन से ऐप की तरह बिल बनाएं।'], appInstall: ['Install app', 'ऐप इंस्टॉल करें'], appLater: ['Not now', 'अभी नहीं'], appGot: ['Got it', 'समझ गया'],
  ios1: ['Tap the Share button in Safari', 'Safari में Share बटन दबाएं'], ios2: ['Choose “Add to Home Screen”', '“Add to Home Screen” चुनें'], ios3: ['Tap “Add”', '“Add” दबाएं'],
  gstOff: ['GST is off because your GSTIN is blank.', 'GSTIN खाली है, इसलिए GST बंद है।'], addGstin: ['Add GSTIN', 'GSTIN जोड़ें'],
  done: ['saved and downloaded. Find it in My Invoices.', 'सेव और डाउनलोड हो गया। मेरे बिल में देखें।'], nPlan: ['Upgrade to Pro', 'Pro लें'],
  draft: ['Save as draft', 'ड्राफ़्ट सेव करें'], draftSaved: ['Draft saved. Find it in My Invoices.', 'ड्राफ़्ट सेव हुआ। मेरे बिल में देखें।'],
  print: ['Print', 'प्रिंट'], createT: ['GST Invoice Generator', 'GST बिल बनाएं'], createS: ['Fill the details and preview in real time', 'जानकारी भरें, प्रीव्यू साथ-साथ देखें'],
  newInv: ['New', 'नया बिल'], save: ['Save Invoice', 'बिल सेव करें'], savedBtn: ['Saved ✓', 'सेव हो गया ✓'], saving: ['Saving…', 'सेव हो रहा है…'], pdf: ['Download PDF', 'PDF डाउनलोड'], wa: ['WhatsApp (Pro)', 'WhatsApp (Pro)'],
  prevBtn: ['Preview / Edit', 'प्रीव्यू / बदलें'],
  biz_d: ['Business Details', 'आपका व्यापार'], cust_d: ['Customer Details', 'ग्राहक'], items_d: ['Items', 'सामान'], inv_d: ['Invoice Details', 'बिल की जानकारी'],
  name: ['Business name', 'व्यापार का नाम'], cname: ['Customer name', 'ग्राहक का नाम'], phone: ['Phone', 'फ़ोन'], address: ['Address', 'पता'], gstin: ['GSTIN (leave blank if unregistered)', 'GSTIN (न हो तो खाली छोड़ें)'], cgstin: ['Customer GSTIN (optional)', 'ग्राहक का GSTIN (वैकल्पिक)'], stateL: ['State', 'राज्य'], upi: ['UPI ID (shows a payment QR)', 'UPI ID (पेमेंट QR दिखेगा)'], logoL: ['Your logo (under 300 KB)', 'आपका लोगो (300 KB से कम)'],
  number: ['Invoice number (blank = automatic)', 'बिल नंबर (खाली = अपने आप)'], date: ['Invoice date', 'बिल की तारीख'], due: ['Due date', 'भुगतान की तारीख'], pos: ['Place of supply', 'सप्लाई की जगह'], incl: ['Rates include GST', 'रेट में GST शामिल है'], discL: ['Invoice discount', 'बिल पर छूट'], discType: ['Discount type', 'छूट का प्रकार'], notes: ['Notes', 'नोट'], terms: ['Terms', 'शर्तें'],
  item: ['Item', 'सामान'], qty: ['Qty', 'मात्रा'], price: ['Rate', 'रेट'], hsn: ['HSN/SAC', 'HSN/SAC'], unit: ['Unit', 'इकाई'], itemDisc: ['Discount %', 'छूट %'], remove: ['Remove', 'हटाएं'], add: ['+ Add item', '+ सामान जोड़ें'],
  selectState: ['Select state', 'राज्य चुनें'], yourBusiness: ['Your business', 'आपका व्यापार'], cashCustomer: ['Cash customer', 'नकद ग्राहक'], billTo: ['Bill to', 'ग्राहक'], amount: ['Amount', 'राशि'], discount: ['Discount', 'छूट'], taxable: ['Taxable value', 'टैक्स योग्य राशि'], roundOff: ['Round off', 'राउंड ऑफ़'], total: ['Total', 'कुल'],
  loginT: ['Verify your mobile to save', 'सेव करने के लिए मोबाइल वेरिफ़ाई करें'], mobileL: ['Mobile number', 'मोबाइल नंबर'], sendOtp: ['Send OTP', 'OTP भेजें'], otpL: ['6-digit OTP', '6 अंकों का OTP'], verify: ['Verify', 'वेरिफ़ाई करें'], close: ['Close', 'बंद करें'], logout: ['Log out', 'लॉग आउट'],
  otpNote: ['We use your number to keep your saved invoices.', 'आपके सेव बिल रखने के लिए नंबर इस्तेमाल होता है।'],
  open: ['Open', 'खोलें'], duplicate: ['Duplicate', 'कॉपी करें'], noInvoices: ['No saved invoices yet.', 'अभी कोई बिल सेव नहीं है।'], loading: ['Loading…', 'लोड हो रहा है…'],
  spDone: ['✓ PDF downloaded', '✓ PDF डाउनलोड हो गया'],
  spTitle: ['Save this invoice?', 'यह बिल सेव करें?'],
  spSub: ['Find it again, copy it for the next bill. 5 saved invoices a month free.', 'बाद में फिर देखें, अगले बिल के लिए कॉपी करें। महीने के 5 सेव बिल फ्री।'],
  spMobile: ['Mobile number', 'मोबाइल नंबर'],
  spSave: ['Verify & save', 'वेरिफ़ाई करके सेव करें'],
  spLater: ['Not now', 'अभी नहीं'],
  spAgain: ['Download the PDF again to get this number on it.', 'PDF पर यह नंबर पाने के लिए दोबारा डाउनलोड करें।'],
  svSaved: ['saved', 'सेव हो गया'],
  svLeft: ['{n} of {m} free saves left this month', 'इस महीने {m} में से {n} फ्री सेव बाकी'],
  svPro: ['Unlimited saves, your logo, no HisaabNow branding, WhatsApp share.', 'अनलिमिटेड सेव, आपका लोगो, HisaabNow ब्रांडिंग नहीं, WhatsApp शेयर।'],
  svNext: ['Make next invoice', 'अगला बिल बनाएं'],
  svPdf: ['Download PDF', 'PDF डाउनलोड'],
  svSee: ['See Pro plans', 'Pro प्लान देखें'],
  logoAdd: ['+ Add your logo', '+ अपना लोगो जोड़ें'],
  proPrice: ['Pro · ₹99/month', 'Pro · ₹99/महीना'],
  freePlan: ['Free: 5 saved invoices a month', 'फ्री: महीने के 5 सेव बिल'], usedMonth: ['free invoices used this month', 'फ्री बिल इस महीने इस्तेमाल'], proActive: ['Pro is active', 'Pro चालू है'],
  needName: ['Enter your business name.', 'व्यापार का नाम लिखें।'], needItem: ['Add at least one item with a rate.', 'रेट के साथ कम से कम एक सामान जोड़ें।'], needDate: ['Enter the invoice date.', 'बिल की तारीख डालें।'], needPos: ['Select the place of supply.', 'सप्लाई की जगह चुनें।'],
  gstin_format: ['GSTIN should be 15 characters.', 'GSTIN 15 अक्षरों का होता है।'], gstin_checksum: ['Check the GSTIN, it has a typo.', 'GSTIN जांचें, उसमें गलती है।'], gstin_state: ['Unknown state code in GSTIN.', 'GSTIN में राज्य कोड गलत है।'],
  reverse: ['Reverse charge: No', 'रिवर्स चार्ज: नहीं'], signFor: ['For', 'वास्ते'], signatory: ['Authorised signatory', 'अधिकृत हस्ताक्षरकर्ता'],
  making: ['Making your PDF…', 'PDF बन रहा है…'], downloaded: ['PDF downloaded.', 'PDF डाउनलोड हो गया।'], pdfFail: ['Could not make the PDF. Check your internet and try again.', 'PDF नहीं बन पाया। इंटरनेट जांचकर दोबारा करें।'],
  waText: ['Invoice', 'बिल'], attach: ['PDF downloaded. Attach it in WhatsApp.', 'PDF डाउनलोड हो गया, WhatsApp में जोड़ें।'],
  saved: ['Invoice saved:', 'बिल सेव हुआ:'], cloudFail: ['Not saved: could not reach the server. Please try again.', 'सेव नहीं हुआ: सर्वर से जुड़ नहीं पाए। दोबारा कोशिश करें।'],
  badMobile: ['Enter a 10-digit mobile number.', '10 अंकों का मोबाइल नंबर डालें।'], otpFail: ['Could not send the OTP. Try again in a minute.', 'OTP नहीं भेजा जा सका। एक मिनट बाद कोशिश करें।'], badOtp: ['That OTP did not match.', 'OTP सही नहीं है।'],
  logoBig: ['The logo must be under 300 KB.', 'लोगो 300 KB से छोटा होना चाहिए।'], opening: ['Opening payment…', 'पेमेंट खुल रहा है…'], payOff: ['Online payment is not available yet. Please try later.', 'ऑनलाइन पेमेंट अभी उपलब्ध नहीं है। बाद में कोशिश करें।'],
  pay_success: ['Payment received. Pro is active.', 'पेमेंट मिल गया। Pro चालू है।'], pay_failed: ['Payment did not go through.', 'पेमेंट पूरा नहीं हुआ।'], pay_pending: ['Payment is being checked. Refresh in a few minutes.', 'पेमेंट की जांच हो रही है। कुछ मिनट बाद रिफ़्रेश करें।'],
};

function page(l, o = {}) {
  const hi = l === 1;
  const all = { ...S, ...o.s };
  const slug = o.slug || SLUG;
  const t = (k) => { if (!all[k]) throw new Error('missing string ' + k); return all[k][l]; };
  const pre = hi ? '/hi' : '';
  const url = BASE + pre + slug;
  const input = (f, label, extra = '') => `<label>${t(label)}<input data-f="${f}" ${extra}></label>`;
  const stateSel = (f, label) => `<label>${t(label)}<select data-f="${f}" data-states></select></label>`;
  const li = (...k) => '<ul>' + k.map((x) => `<li>${t(x)}</li>`).join('') + '</ul>';
  const faq = [1, 2, 3].map((n) => ({ '@type': 'Question', name: t('q' + n), acceptedAnswer: { '@type': 'Answer', text: t('a' + n) } }));
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: o.slug ? t('h1') : t('badge'), url, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq },
  ];
  const js = Object.fromEntries(Object.keys(all).map((k) => [k, all[k][l]]));
  return `<!doctype html>
<html lang="${hi ? 'hi-IN' : 'en-IN'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t('title').replace(/&/g, '&amp;')}</title>
<meta name="description" content="${t('desc')}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en-in" href="${BASE + slug}">
<link rel="alternate" hreflang="hi-in" href="${BASE}/hi${slug}">
<link rel="alternate" hreflang="x-default" href="${BASE + slug}">
${APP(l)}
<meta property="og:title" content="${t('h1')}">
<meta property="og:description" content="${t('desc')}">
<meta property="og:url" content="${url}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Devanagari:wght@400;600;700;800&display=swap">
<link rel="stylesheet" href="/free-tools/gst.css?v=9">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script src="/hn-analytics.js" defer></script>
</head>
<body>

<div id="landing">
<header class="wrap top">
  <a class="logo" href="${pre}/"><i>H</i>HisaabNow</a>
  <nav><a href="${pre}/tools/">${t('tools')}</a><a href="#pricing">${t('pricing')}</a><a href="${pre}/blog/">${t('blog')}</a><a href="${hi ? BASE + slug : BASE + '/hi' + slug}">${hi ? 'English' : 'हिंदी'}</a></nav>
  <div class="acts"><button class="btn2" data-act="login">${t('nList')}</button><button class="btn" type="button" data-install>${t('navInstall')}</button></div>
</header>
<main>
<section class="wrap hero">
  <div>
    <span class="badge">${t('badge')}</span>
    <h1>${t('h1')}</h1>
    <p class="lead">${t('lead')}</p>
    <ul class="ticks"><li>${t('t1')}</li><li>${t('t2')}</li><li>${t('t3')}</li><li>${t('t4')}</li></ul>
    <div class="row"><button class="btn" data-act="create">${t('cta')} →</button><a class="btn2" href="#how">${t('how')}</a></div>
  </div>
  <div aria-hidden="true">
    <div class="card sample">${o.sample ? o.sample(t('total')) : `
      <b>Tiwari Electronics</b><div class="muted">GSTIN 09ABCDE1234F1Z5</div>
      <div class="l"><span>LED TV 32" × 1</span><span>₹14,000</span></div>
      <div class="l"><span>Table Fan × 2</span><span>₹5,000</span></div>
      <div class="l"><span>CGST 9% + SGST 9%</span><span>₹3,420</span></div>
      <div class="t"><span>${t('total')}</span><span>₹22,420</span></div>
`}
    </div>
  </div>
</section>
<section class="wrap grid">${[1, 2, 3, 4].map((n) => `<div class="card feat"><b>${t('f' + n)}</b><span>${t('f' + n + 'd')}</span></div>`).join('')}</section>
<section class="wrap" id="how"><h2>${t('howTitle')}</h2><div class="grid">${['h1s', 'h2s', 'h3s'].map((k) => `<div class="card feat">${t(k)}</div>`).join('')}</div></section>
<section class="wrap" id="pricing"><h2>${t('pricing')}</h2><div class="grid">
  <div class="card plan"><b>${t('free')}</b><div class="price">₹0</div>${li('p1a', 'p1b', 'p1c')}<button class="btn2" data-act="create">${t('start')}</button></div>
  <div class="card plan hot"><b>${t('pro')}</b><div class="price">₹99<small>${t('mo')}</small></div><span class="muted">${t('yr')}</span>${li('p2a', 'p2b', 'p2c', 'p2d')}<button class="btn" data-act="plans">${t('upPro')}</button></div>
  <div class="card plan biz"><b>${t('biz')}</b><h3>${t('bizH')}</h3><span class="muted">${t('bizL')}</span><div class="appdemo"><i>TE</i><span><b>Tiwari Electronics</b><small>${t('bizApp')}</small></span></div>${li('p3c', 'p3a', 'p3b', 'p3d')}<div class="ask">${t('priceAsk')}</div><a class="btn wabtn" target="_blank" rel="noopener" href="https://wa.me/917838361200?text=${encodeURIComponent(t('bizMsg'))}">${t('req')}</a></div>
</div></section>
<section class="wrap tools"><h2>${t('moreTools')}</h2><div class="grid">
  <a class="card" href="${pre}/tools/gst-calculator">${t('tool1')}</a><a class="card" href="${pre}/tools/profit-margin-calculator">${t('tool2')}</a><a class="card" href="/tools/discount-calculator">${t('tool3')}</a><a class="card" href="${pre}/tools/">${t('tool4')}</a>
</div></section>
<section class="wrap prose"><h2>${t('faq')}</h2>${[1, 2, 3].map((n) => `<h3>${t('q' + n)}</h3><p>${t('a' + n)}</p>`).join('')}<p><a class="link" href="${pre}/blog/gst-invoice-format">${t('guide')} →</a></p>${o.slug ? `<p><a class="link" href="${pre}/tools/gst-invoice-generator">${t('gstPage')} →</a></p>` : ''}</section>
</main>
<footer><div class="wrap">© HisaabNow · <a href="${pre}/">hisaabnow.com</a></div></footer>
</div>

<div id="app" class="app" hidden>
<aside class="side">
  <a class="logo" href="${url}"><i>H</i>HisaabNow</a>
  <button class="nav on" data-view="editor">${t('nInvoice')}</button>
  <button class="nav" data-view="history">${t('nList')}</button>
  <button class="link" data-act="logout" hidden>${t('logout')}</button>
  <div class="upbox"><b>${t('nPlan')}</b><div id="usage"></div><div class="bar"><i id="usebar"></i></div><button class="btn" data-act="plans">${t('upPro')}</button></div>
</aside>
<div class="main">
  <div class="mbar"><span id="who"></span></div>
  <div class="pad" id="editor">
    <div class="head"><div><h2>${t('createT')}</h2><div class="muted">${t('createS')}</div></div>
      <div class="row"><button class="btn2" data-act="new">${t('newInv')}</button><button class="btn2" data-act="save">${t('save')}</button><button class="btn2" data-act="share">${t('wa')}</button><button class="btn" data-act="pdf">${t('pdf')}</button><button class="btn2" data-act="print">${t('print')}</button></div></div>
    <div class="cols">
      <div class="form">
        <details class="card" open><summary>${t('biz_d')}</summary><div class="f">
          ${input('seller.name', 'name', 'maxlength="120" autocomplete="organization"')}${input('seller.gstin', 'gstin', 'maxlength="15"')}${stateSel('seller.state', 'stateL')}${input('seller.phone', 'phone', 'maxlength="15" inputmode="tel"')}${input('seller.address', 'address', 'maxlength="300"')}
          <label id="logoRow" hidden>${t('logoL')}<input type="file" id="logo" accept="image/png,image/jpeg"></label>
          <button type="button" id="logoLock" class="logolock" data-act="plans"><span>${t('logoAdd')}</span><i>PRO</i></button>
        </div><div class="err" id="err-seller"></div></details>
        <details class="card" open><summary>${t('cust_d')}</summary><div class="f">
          <label class="ac">${t('cname')} <i class=\"probadge\" data-act=\"plans\">PRO</i><input data-f="buyer.name" maxlength="120" autocomplete="off"></label>${input('buyer.phone', 'phone', 'maxlength="15" inputmode="tel"')}${input('buyer.gstin', 'cgstin', 'maxlength="15"')}${stateSel('buyer.state', 'stateL')}${input('buyer.address', 'address', 'maxlength="300"')}
        </div><div class="err" id="err-buyer"></div></details>
        <details class="card" open><summary>${t('items_d')}</summary><div class="err" id="gstOff" hidden>${t('gstOff')} <button type="button" class="link" data-act="gstin">${t('addGstin')}</button></div><div id="items"></div><button type="button" class="link" data-act="add">${t('add')}</button>
          <div><label class="muted"><input type="checkbox" data-f="inclusive">${t('incl')}</label></div></details>
        <details class="card" open><summary>${t('pay_d')}</summary><div class="f">
          ${input('seller.bankName', 'bankName', 'maxlength="100"')}${input('seller.accNo', 'accNo', 'maxlength="34" autocomplete="off"')}${input('seller.ifsc', 'ifsc', 'maxlength="11"')}${input('seller.upi', 'upi', 'maxlength="100"')}
        </div></details>
        <details class="card" open><summary>${t('inv_d')}</summary><div class="f">
          ${input('number', 'number', 'maxlength="16"')}${input('date', 'date', 'type="date"')}<label>${t('payTerms')}<select data-f="payTerms"><option value="">${t('ptNone')}</option><option value="0">${t('pt0')}</option>${[7, 15, 30].map((n) => `<option value="${n}">${t('ptDays').replace('{n}', n)}</option>`).join('')}</select></label>${input('due', 'due', 'type="date"')}${stateSel('pos', 'pos')}${input('disc', 'discL', 'inputmode="decimal"')}
          <label>${t('discType')}<select data-f="discType"><option value="pct">%</option><option value="amt">₹</option></select></label>
          ${input('ref', 'refL', 'maxlength="60"')}${input('notes', 'notes', 'maxlength="500"')}${input('terms', 'terms', 'maxlength="200"')}
        </div></details>
        <div><button type="button" class="link" data-act="draft">${t('draft')}</button></div>
      </div>
      <div class="prev"><div class="paper" id="paper"></div></div>
    </div>
    <div class="mob"><button class="btn2" data-act="preview">${t('prevBtn')}</button><button class="btn2" data-act="save">${t('save')}</button><button class="btn" data-act="pdf">PDF</button><button class="btn2" data-act="print">${t('print')}</button><button class="btn2" data-act="share">WhatsApp</button></div>
  </div>
</div>
</div>

<div class="modal" id="login" hidden><div class="card">
  <b>${t('loginT')}</b><p class="muted">${t('otpNote')}</p>
  <div id="otpStep1"><label>${t('mobileL')}<input id="mobile" inputmode="numeric" maxlength="10" autocomplete="tel-national"></label><p><button class="btn" id="sendOtp" data-act="send">${t('sendOtp')}</button></p></div>
  <div id="otpStep2" hidden><label>${t('otpL')}<input id="otp" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></label><p><button class="btn" id="verifyOtp" data-act="verify">${t('verify')}</button></p></div>
  <div class="err" id="otpErr" role="alert"></div><div id="recaptcha"></div>
  <button class="link" data-act="close">${t('close')}</button>
</div></div>
<div class="modal" id="plansModal" hidden><div class="card">
  <b>${t('nPlan')}</b>${li('p2a', 'p2b', 'p2c', 'p2d')}
  <p class="row"><button class="btn" data-act="buy-monthly">${t('monthly')}</button><button class="btn2" data-act="buy-annual">${t('annual')}</button></p>
  <button class="link" data-act="close">${t('close')}</button>
</div></div>
<div class="toast" id="toast" role="status" hidden></div>
<div class="saveprompt" id="savePrompt" role="dialog" aria-label="${t('spTitle')}" hidden><div class="sp-top"><span>${t('spDone')}</span><button type="button" class="sp-x" data-act="sp-close" aria-label="${t('spLater')}">×</button></div><h3>${t('spTitle')}</h3><p>${t('spSub')}</p><label class="sp-num"><b>+91</b><input id="spMobile" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="14" placeholder="${t('spMobile')}"></label><div id="spErr"></div><button type="button" class="sp-go" data-act="sp-save">${t('spSave')}</button><button type="button" class="sp-later" data-act="sp-close">${t('spLater')}</button></div>
<div class="saveprompt" id="savedPrompt" role="dialog" hidden><div class="sp-top"><span id="svTitle"></span><button type="button" class="sp-x" data-act="sp-close" aria-label="${t('close')}">×</button></div><h3 id="svLeftText"></h3><div class="sv-bar"><i id="svBar"></i></div><p id="svAgain" hidden>${t('spAgain')}</p><div class="sv-pro"><b>${t('proPrice')}</b><br>${t('svPro')}</div><button type="button" class="sp-go" id="svNext" data-act="sv-next">${t('svNext')}</button><button type="button" class="sp-later" data-act="plans"><b>${t('svSee')}</b></button></div>

<script>window.HN_T=${JSON.stringify(js).replace(/</g, '\\u003c')};</script>
<script src="/free-tools/gst-core.js"></script>
<script src="/free-tools/gst-paper.js?v=2"></script>
<script src="/free-tools/pwa.js?v=6"></script>
<script src="/free-tools/gst-app.js?v=14"></script>
</body>
</html>
`;
}


// ── My Invoices (signed-in workspace, not for search engines) ────────────
const W = {
  wsTitle: ['My Invoices | HisaabNow', 'मेरे बिल | HisaabNow'], newInvoice: ['New invoice', 'नया बिल'], customers: ['Customers', 'ग्राहक'], reports: ['Reports', 'रिपोर्ट'], account: ['Account', 'अकाउंट'], invoices: ['Invoices', 'बिल'], invoicesWord: ['invoices', 'बिल'],
  wsLoginT: ['Verify your mobile to see your invoices', 'अपने बिल देखने के लिए मोबाइल वेरिफ़ाई करें'],
  pd_today: ['Today', 'आज'], pd_week: ['Week', 'हफ़्ता'], pd_month: ['This month', 'इस महीने'], pd_lastmonth: ['Last month', 'पिछले महीने'], pd_custom: ['Custom', 'तारीख चुनें'], from: ['From', 'कब से'], to: ['To', 'कब तक'],
  billed: ['Billed', 'बिल की रकम'], received: ['Received', 'मिला'], outstanding: ['Outstanding', 'बाकी'], gstSales: ['GST on sales', 'बिक्री पर GST'],
  search: ['Search number, customer or GSTIN', 'नंबर, ग्राहक या GSTIN खोजें'],
  st_all: ['All', 'सभी'], st_unpaid: ['Unpaid', 'बाकी'], st_partial: ['Part paid', 'कुछ मिला'], st_overdue: ['Overdue', 'तारीख निकल गई'], st_paid: ['Paid', 'मिल गया'], st_draft: ['Draft', 'ड्राफ़्ट'], st_cancelled: ['Cancelled', 'रद्द'],
  col_inv: ['Invoice', 'बिल'], col_cust: ['Customer', 'ग्राहक'], col_date: ['Date', 'तारीख'], col_amt: ['Amount', 'रकम'], col_recd: ['Received', 'मिला'], col_bal: ['Balance', 'बाकी'], col_status: ['Status', 'स्थिति'],
  noMatch: ['No invoices for this period or search.', 'इस अवधि या खोज में कोई बिल नहीं।'], latestOnly: ['Showing your latest 500 invoices. Reports cover all of them.', 'आपके नए 500 बिल दिख रहे हैं। रिपोर्ट में सभी शामिल हैं।'],
  payHint: ['Record payments received with Pro.', 'Pro में मिली रकम दर्ज करें।'],
  back: ['Back', 'वापस'], invAmount: ['Invoice amount', 'बिल की रकम'], credited: ['Credit notes', 'क्रेडिट नोट'], balance: ['Balance', 'बाकी'], refund: ['To refund', 'लौटाना है'],
  recordPay: ['Record payment', 'पेमेंट दर्ज करें'], payDate: ['Date', 'तारीख'], payRef: ['Reference (optional)', 'रेफ़रेंस (वैकल्पिक)'], savePay: ['Save payment', 'पेमेंट सेव करें'], paySaved: ['Payment saved.', 'पेमेंट सेव हो गया।'], badAmount: ['Enter an amount up to the balance.', 'बाकी रकम तक की राशि लिखें।'],
  m_cash: ['Cash', 'नकद'], m_upi: ['UPI', 'UPI'], m_bank: ['Bank', 'बैंक'], m_card: ['Card', 'कार्ड'], m_other: ['Other', 'अन्य'],
  payPro: ['Record part and full payments and see what is still due.', 'पूरा या कुछ पेमेंट दर्ज करें और बाकी रकम देखें।'],
  editDraft: ['Edit draft', 'ड्राफ़्ट बदलें'], deleteDraft: ['Delete draft', 'ड्राफ़्ट हटाएं'], askDelete: ['Delete this draft? This cannot be undone.', 'यह ड्राफ़्ट हटाएं? यह वापस नहीं आएगा।'],
  cancelInv: ['Cancel invoice', 'बिल रद्द करें'], askCancel: ['Cancel {n}? It stays in your history as cancelled. This cannot be undone.', '{n} रद्द करें? यह इतिहास में रद्द दिखेगा। इसे वापस नहीं कर सकते।'], cancelled: ['Invoice cancelled.', 'बिल रद्द हो गया।'],
  creditNote: ['Credit note', 'क्रेडिट नोट'], creditFor: ['Credit note for', 'क्रेडिट नोट:'], cnNumber: ['The credit note number is given when you issue it.', 'क्रेडिट नोट नंबर जारी करने पर मिलेगा।'], reason: ['Reason', 'कारण'], r_return: ['Goods returned', 'सामान वापस आया'], r_order: ['Order cancelled', 'ऑर्डर रद्द'], r_other: ['Other', 'अन्य'],
  comingBack: ['What is coming back?', 'क्या वापस आ रहा है?'], sold: ['Sold', 'बेचा'], leftQty: ['left', 'बचा'], returnQty: ['Return qty', 'वापसी मात्रा'], creditTotal: ['Credit total', 'कुल क्रेडिट'], newBalance: ['New balance', 'नया बाकी'], issueCn: ['Issue credit note', 'क्रेडिट नोट जारी करें'], issued: ['issued.', 'जारी हुआ।'], chooseQty: ['Enter the quantity coming back.', 'वापस आने वाली मात्रा लिखें।'], askCredit: ['Issue a credit note of {a}? This cannot be undone.', '{a} का क्रेडिट नोट जारी करें? इसे वापस नहीं कर सकते।'], cnKeep: ['The original invoice is not changed. Both stay in history with date and time.', 'मूल बिल नहीं बदलता। दोनों तारीख और समय के साथ इतिहास में रहते हैं।'], against: ['Against', 'बिल'],
  taxableSales: ['Taxable sales', 'टैक्स योग्य बिक्री'], download: ['Download (CSV, opens in Excel)', 'डाउनलोड (CSV, Excel में खुलता है)'], pickDates: ['Choose both dates.', 'दोनों तारीख चुनें।'],
  rp_sales: ['Sales register', 'बिक्री रजिस्टर'], rp_monthly: ['Monthly GST summary', 'महीनेवार GST सारांश'], rp_hsn: ['HSN / SAC summary', 'HSN / SAC सारांश'], rp_customers: ['Customer-wise sales', 'ग्राहकवार बिक्री'], rp_credits: ['Credit notes', 'क्रेडिट नोट'],
  repPro: ['GST summaries and CSV downloads for your accountant.', 'अपने अकाउंटेंट के लिए GST सारांश और CSV डाउनलोड।'],
  disclaimer: ['Management reports only. Check with your accountant before GST filing. HisaabNow does not file returns.', 'सिर्फ़ आपके हिसाब के लिए। GST भरने से पहले अकाउंटेंट से जांच लें। HisaabNow रिटर्न नहीं भरता।'],
  remind: ['Send reminder on WhatsApp', 'WhatsApp पर याद दिलाएं'], remPreview: ['Message preview', 'मैसेज ऐसा दिखेगा'],
  remNote: ['WhatsApp opens with this message. You check it and press send. Nothing is sent automatically.', 'WhatsApp में यह मैसेज खुलेगा। आप देखकर भेजें। अपने आप कुछ नहीं जाता।'],
  remWas: ['Hello {c}, a payment of {a} for invoice {n} from {s} was due on {d}.', 'नमस्ते {c}, {s} के बिल {n} के {a} की तारीख {d} थी।'],
  remIs: ['Hello {c}, a payment of {a} for invoice {n} from {s} is due on {d}.', 'नमस्ते {c}, {s} के बिल {n} के {a} {d} तक देने हैं।'],
  remOpen: ['Hello {c}, a payment of {a} for invoice {n} from {s} is pending.', 'नमस्ते {c}, {s} के बिल {n} के {a} बाकी हैं।'],
  payUpi: ['Pay by UPI: {x}', 'UPI से भुगतान: {x}'], payBank: ['Bank transfer: A/c {a}, IFSC {i}', 'बैंक ट्रांसफ़र: खाता {a}, IFSC {i}'], thanks: ['Thank you.', 'धन्यवाद।'],
  plan: ['Plan', 'प्लान'], till: ['till', 'तक'], sharePro: ['WhatsApp sharing is a Pro feature.', 'WhatsApp पर भेजना Pro में है।'],
  loadFail: ['Could not load your invoices. Check your internet and try again.', 'बिल लोड नहीं हुए। इंटरनेट जांचकर दोबारा करें।'], retry: ['Try again', 'दोबारा करें'], actFail: ['Not saved: could not reach the server. Please try again.', 'सेव नहीं हुआ: सर्वर से जुड़ नहीं पाए। दोबारा कोशिश करें।'],
};
function listPage(l) {
  const all = { ...S, ...require('./invoice').s, ...W };
  const t = (k) => all[k][l];
  const js = Object.fromEntries(Object.keys(all).map((k) => [k, all[k][l]]));
  const pre = l ? '/hi' : '';
  return `<!doctype html>
<html lang="${l ? 'hi-IN' : 'en-IN'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
${APP(l)}
<title>${t('wsTitle')}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Devanagari:wght@400;600;700;800&display=swap">
<link rel="stylesheet" href="/free-tools/gst.css?v=9">
<link rel="stylesheet" href="/free-tools/my-invoices.css?v=2">
<script src="/hn-analytics.js" defer></script>
</head>
<body>
<header class="mi-top"><a class="logo" href="${pre}/free-tools/invoice-generator"><i>H</i>HisaabNow</a><div class="right"><a class="link" href="${l ? '' : '/hi'}/free-tools/my-invoices">${l ? 'English' : 'हिंदी'}</a><span id="plan"></span></div></header>
<nav class="tabs">${['invoices', 'customers', 'reports', 'account'].map((k, i) => `<button type="button" data-tab="${k}"${i ? '' : ' class="on"'}>${t(k)}</button>`).join('')}</nav>
<main id="view"></main>
<div class="modal" id="login" hidden><div class="card">
  <b>${t('wsLoginT')}</b><p class="muted">${t('otpNote')}</p>
  <div id="otpStep1"><label>${t('mobileL')}<input id="mobile" inputmode="numeric" maxlength="10" autocomplete="tel-national"></label><p><button class="btn" id="sendOtp" data-act="send">${t('sendOtp')}</button></p></div>
  <div id="otpStep2" hidden><label>${t('otpL')}<input id="otp" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></label><p><button class="btn" id="verifyOtp" data-act="verify">${t('verify')}</button></p></div>
  <div class="err" id="otpErr" role="alert"></div><div id="recaptcha"></div>
  <a class="link" href="${pre}/free-tools/invoice-generator">${t('close')}</a>
</div></div>
<div class="toast" id="toast" role="status" hidden></div>
<script>window.HN_T=${JSON.stringify(js).replace(/</g, '\\u003c')};</script>
<script src="/free-tools/gst-core.js"></script>
<script src="/free-tools/gst-paper.js?v=2"></script>
<script src="/free-tools/pwa.js?v=6"></script>
<script src="/free-tools/my-invoices.js?v=6"></script>
</body>
</html>
`;
}

const root = path.join(__dirname, '..');
// ── installable app: one manifest and service worker per language folder ──
const APP = (l) => `<link rel="manifest" href="${l ? '/hi' : ''}/free-tools/app.webmanifest">
<meta name="theme-color" content="#5B25C9">
<meta name="apple-mobile-web-app-title" content="HisaabNow Bill">
<link rel="apple-touch-icon" href="/free-tools/app-icon-180.png">`;
for (const [l, dir] of [[0, 'free-tools'], [1, 'hi/free-tools']]) {
  const base = `/${dir}/`;
  fs.mkdirSync(path.join(root, dir), { recursive: true });
  fs.writeFileSync(path.join(root, dir, 'app.webmanifest'), JSON.stringify({
    name: 'HisaabNow Bill', short_name: 'HisaabNow Bill', description: S.desc[l], lang: l ? 'hi-IN' : 'en-IN',
    id: base, scope: base, start_url: base + 'my-invoices?app=1', display: 'standalone', background_color: '#F8F7FD', theme_color: '#5B25C9',
    icons: [{ src: '/free-tools/app-icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/free-tools/app-icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/free-tools/app-icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
  }, null, 2) + '\n');
  fs.writeFileSync(path.join(root, dir, 'sw.js'), `/* generated by build.js */\nself.HN_BASE = '${base}';\nimportScripts('/free-tools/sw-core.js?v=1');\n`);
}

// The page moved to /free-tools/invoice-generator; page() is still the template embed.js cuts the app from.
for (const [l, dir] of [[0, 'free-tools'], [1, 'hi/free-tools']]) {
  const to = (l ? '/hi' : '') + '/free-tools/invoice-generator';
  fs.mkdirSync(path.join(root, dir), { recursive: true });
  fs.writeFileSync(path.join(root, dir, 'gst-invoice-generator.html'), `<!doctype html>
<html lang="${l ? 'hi-IN' : 'en-IN'}">
<head>
<meta charset="utf-8">
<title>${S.badge[l]}</title>
<link rel="canonical" href="${BASE + to}">
<script>location.replace('${to}' + location.search + location.hash);</script>
<noscript><meta http-equiv="refresh" content="0;url=${to}"></noscript>
</head>
<body><a href="${to}">${BASE + to}</a></body>
</html>
`);
}
const invoice = require('./invoice');
for (const [l, dir] of [[0, 'free-tools'], [1, 'hi/free-tools']]) {
  fs.writeFileSync(path.join(root, dir, 'invoice-generator.html'), page(l, invoice));
}
for (const [l, dir] of [[0, 'free-tools'], [1, 'hi/free-tools']]) {
  fs.writeFileSync(path.join(root, dir, 'my-invoices.html'), listPage(l));
}
module.exports = { page };
