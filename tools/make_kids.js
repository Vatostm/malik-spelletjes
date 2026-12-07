// Builds a copy of the app for every extra child in js/kid.js (e.g. rayan/index.html).
// Run after changing index.html:  node tools/make_kids.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/kid.js'), 'utf8') + ';globalThis.KIDS=KIDS;', ctx);
const src = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const mani = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
for (const [id, kid] of Object.entries(ctx.KIDS)) {
  if (id === 'malik') continue;
  const dir = path.join(root, id);
  fs.mkdirSync(dir, { recursive: true });
  let html = src
    .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  <base href="../">')
    .replace("window.KID = 'malik';", `window.KID = '${id}';`)
    .replace(/<link rel="manifest" href="[^"]*">/, `<link rel="manifest" href="${id}/manifest.webmanifest">`)
    .replace(/<meta name="apple-mobile-web-app-title" content="[^"]*">/, `<meta name="apple-mobile-web-app-title" content="${kid.call}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${kid.call}'s Spelletjes</title>`)
    .replace(/Malik's spelletjes/g, `${kid.call}'s spelletjes`);
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  const m = Object.assign({}, mani, {
    name: `${kid.call}'s Spelletjes`, short_name: kid.call, start_url: './', scope: './',
    icons: mani.icons.map(i => Object.assign({}, i, { src: '../' + i.src }))
  });
  fs.writeFileSync(path.join(dir, 'manifest.webmanifest'), JSON.stringify(m, null, 2));
  console.log('built', id);
}
