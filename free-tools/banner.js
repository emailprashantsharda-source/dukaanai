/* The one HisaabNow banner at the bottom of the GST invoice pages (generator + blog, EN and HI).
   Re-run after editing: node free-tools/banner.js. The "request a callback" form is handled by
   /hn-blog-cta.js, which saves the number as a chat lead. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

const T = {
  en: {
    head: 'Are you a small business running your own shop?',
    sub: 'Bill faster, track stock and see your real profit with the HisaabNow App. In English or Hindi.',
    shops: ['Grocery / Kirana', 'Restaurant', 'Café', 'Sweet shop', 'Salon'],
    trial: 'Start 7-day free trial', dl: 'Download App Now', dlA: 'Download from Google Play', dlI: 'Install on iPhone', dlD: 'Download for Computer', wa: 'Chat with us on WhatsApp', waText: 'Hi, I run a shop and want to know about HisaabNow.',
    call: 'Request a callback', phone: 'Your mobile number', send: 'Call me',
    bad: 'Please enter a valid 10-digit mobile number.', ok: 'Thanks! Our team will contact you on this number.', privacy: 'Privacy',
  },
  hi: {
    head: 'क्या आप अपनी दुकान चलाने वाले छोटे कारोबारी हैं?',
    sub: 'HisaabNow ऐप से जल्दी बिल बनाएं, स्टॉक संभालें और असली मुनाफ़ा देखें। हिंदी या अंग्रेज़ी में।',
    shops: ['किराना / ग्रोसरी', 'रेस्टोरेंट', 'कैफ़े', 'मिठाई की दुकान', 'सैलून'],
    trial: '7 दिन का फ्री ट्रायल शुरू करें', dl: 'ऐप डाउनलोड करें', dlA: 'Google Play से डाउनलोड करें', dlI: 'iPhone पर इंस्टॉल करें', dlD: 'कंप्यूटर के लिए डाउनलोड करें', wa: 'WhatsApp पर बात करें', waText: 'नमस्ते, मेरी दुकान है और मुझे HisaabNow के बारे में जानना है।',
    call: 'कॉल-बैक चाहिए?', phone: 'आपका मोबाइल नंबर', send: 'कॉल करें',
    bad: 'कृपया सही 10 अंकों का मोबाइल नंबर डालें।', ok: 'धन्यवाद! हमारी टीम इसी नंबर पर आपसे संपर्क करेगी।', privacy: 'प्राइवेसी',
  },
};
const IMG = ['grocery', 'restaurant', 'cafe', 'sweet', 'salon'];
const LINKS = ['grocery-billing-software', 'restaurant-pos', 'cafe-billing-software', 'sweet-shop-billing-software', 'salon-billing-software'];
const PLAY = 'https://play.google.com/store/apps/details?id=com.hisaabnow.app';
const INSTALL = 'https://app.hisaabnow.com/install';
const PAGES = [
  ['tools/gst-invoice-generator.html', 'en', 'gst-invoice-generator'],
  ['hi/tools/gst-invoice-generator.html', 'hi', 'gst-invoice-generator'],
  ['free-tools/invoice-generator.html', 'en', 'free-invoice-generator'],
  ['hi/free-tools/invoice-generator.html', 'hi', 'free-invoice-generator'],
  ['blog/gst-invoice-format.html', 'en', 'gst-invoice-format'],
  ['hi/blog/gst-invoice-format.html', 'hi', 'gst-invoice-format'],
];

function banner(lang, slug) {
  const t = T[lang];
  const trial = `https://app.hisaabnow.com/?utm_source=website&utm_medium=banner&utm_campaign=${slug}${lang === 'hi' ? '-hi' : ''}`;
  const cards = IMG.map((n, i) => `<figure><a href="${lang === 'hi' ? '/hi' : ''}/${LINKS[i]}" data-hn-cta="banner_shop_${n}"><img src="/assets/banner/${n}.webp" alt="${t.shops[i]}" width="360" height="600" loading="lazy" decoding="async"><figcaption>${t.shops[i]} →</figcaption></a></figure>`).join('');
  return `<section class="hnb" data-hn-block="banner">
<p class="hnb-head">${t.head}</p>
<p class="hnb-sub">${t.sub}</p>
<div class="hnb-row">${cards}</div>
<div class="hnb-acts"><a class="hnb-btn hnb-dl" href="${INSTALL}" data-hn-cta="banner_download">⬇ ${t.dl}</a><a class="hnb-btn hnb-fill" href="${trial.replace(/&/g, '&amp;')}" data-hn-cta="banner_trial">${t.trial} →</a><a class="hnb-btn" href="https://wa.me/917838361200?text=${encodeURIComponent(t.waText)}" target="_blank" rel="noopener" data-hn-cta="banner_whatsapp">${t.wa}</a></div>
<details class="hnb-call"><summary>${t.call}</summary><div>
<form class="hn-form" data-kind="callback" data-slug="${slug}" data-cat="other" data-lang="${lang}" novalidate><input type="tel" name="phone" inputmode="numeric" autocomplete="tel-national" maxlength="14" placeholder="${t.phone}" aria-label="${t.phone}" required><button type="submit">${t.send}</button></form>
<p class="hn-err" role="alert">${t.bad}</p>
<p class="hn-ok" role="status">${t.ok}</p>
<p class="hnb-fine"><a href="/legal/privacy.html">${t.privacy}</a></p></div></details>
<script>(function(a){var u=navigator.userAgent,ios=/iPad|iPhone|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1);if(/Android/.test(u)){a.href='${PLAY}';a.textContent='⬇ ${t.dlA}'}else a.textContent='⬇ '+(ios?'${t.dlI}':'${t.dlD}')})(document.querySelector('.hnb-dl'))</script>
</section>`;
}

for (const [file, lang, slug] of PAGES) {
  const p = path.join(root, file);
  let s = fs.readFileSync(p, 'utf8');
  // the older promo boxes this banner replaces
  s = s.replace(/[ \t]*<aside class="hn-inline-cta"[\s\S]*?<\/aside>\n?/g, '').replace(/[ \t]*<aside class="cta">[\s\S]*?<\/aside>\n?/g, '');
  const block = `<!--hnb-->\n${banner(lang, slug)}\n<!--/hnb-->`;
  if (s.includes('<!--hnb-->')) s = s.replace(/<!--hnb-->[\s\S]*?<!--\/hnb-->/, () => block);
  else {
    if (s.split('</main>').length !== 2) throw new Error('no single </main> in ' + file);
    s = s.replace('</main>', () => `${block}\n</main>`);
    s = s.replace('</head>', () => '<link rel="stylesheet" href="/free-tools/banner.css?v=1">\n</head>');
  }
  s = s.replace('banner.css?v=1', 'banner.css?v=2');
  if (!s.includes('/hn-blog-cta.js')) s = s.replace('</head>', () => '<script src="/hn-blog-cta.js" defer></script>\n</head>');
  fs.writeFileSync(p, s);
}
console.log('banner placed');
