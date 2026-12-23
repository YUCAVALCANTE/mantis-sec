// Pinta a Cidade Digital (ferramentas/arte/neon.js) no Chromium e grava img/cidade/*.webp.
// Uso: node ferramentas/arte/gerar_cidade.cjs [nome ...]   (precisa do Playwright)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const SAIDA = path.join(__dirname, '..', '..', 'img', 'cidade');
const so = process.argv.slice(2);
const pecas = [
  ...Array.from({ length: 10 }, (_, i) => ({ nome: `distrito-${String(i + 1).padStart(2, '0')}`, fn: 'distrito', a: [i + 1, 1.3] })),
  { nome: 'rua', fn: 'rua', a: [1280, 860, 1.25] },
  { nome: 'horizonte', fn: 'horizonte', a: [1600, 260, 1] },
].filter(p => !so.length || so.includes(p.nome));
(async () => {
  fs.mkdirSync(SAIDA, { recursive: true });
  const b = await chromium.launch();
  await Promise.all([0, 1, 2, 3].map(async r => {
    const pg = await b.newPage();
    pg.on('pageerror', e => console.error(e.message));
    await pg.addScriptTag({ path: path.join(__dirname, 'neon.js') });
    for (const p of pecas.filter((_, i) => i % 4 === r)) {
      const url = await pg.evaluate(o => window.Neon[o.fn](...o.a).toDataURL('image/webp', .82), p);
      fs.writeFileSync(path.join(SAIDA, `${p.nome}.webp`), Buffer.from(url.split(',')[1], 'base64'));
    }
  }));
  await b.close();
  console.log(`${pecas.length} imagens em img/cidade/`);
})();
