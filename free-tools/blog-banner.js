/* Puts the invoice app install banner on every HisaabNow blog page: a small one before the first
   section and a card at the end of the article. The two blocks are copied from the GST bill format
   post, so edit them there and re-run: node free-tools/blog-banner.js */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
for (const dir of ['blog', 'hi/blog']) {
  const lines = fs.readFileSync(path.join(root, dir, 'gst-invoice-format.html'), 'utf8').split('\n');
  const pick = (cta) => { const l = lines.filter((x) => x.includes(`data-hn-cta="${cta}"`)); if (l.length !== 1) throw new Error('banner not on one line: ' + dir + ' ' + cta); return l[0]; };
  // "this bill" only makes sense on the bill format post.
  const head = dir === 'blog' ? 'Make GST bills on your phone' : 'अपने फ़ोन पर GST बिल बनाएं';
  const top = `<!--invtop-->\n${pick('blog_install_top').replace(/(<b style="font-size:14.5px">)[^<]*/, '$1' + head)}\n<!--/invtop-->`, end = `<!--invend-->\n${pick('blog_install')}\n<!--/invend-->`;
  for (const name of fs.readdirSync(path.join(root, dir))) {
    const p = path.join(root, dir, name);
    if (!name.endsWith('.html') || name === 'index.html' || name === 'gst-invoice-format.html') continue;
    let s = fs.readFileSync(p, 'utf8');
    if (/http-equiv="refresh"/.test(s)) continue;
    if (s.includes('<!--invtop-->')) s = s.replace(/<!--invtop-->[\s\S]*?<!--\/invtop-->/, () => top).replace(/<!--invend-->[\s\S]*?<!--\/invend-->/, () => end);
    else {
      const a = s.indexOf('<article'), h = s.indexOf('<h2', a), z = s.indexOf('</article>');
      if (a < 0 || h < 0 || z < h) throw new Error('unexpected layout: ' + dir + '/' + name);
      s = s.slice(0, h) + top + '\n' + s.slice(h, z) + end + '\n' + s.slice(z);
    }
    fs.writeFileSync(p, s);
    console.log(dir + '/' + name);
  }
}
