// Auditoria automática de acessibilidade do Mantis.sec com axe-core (regras WCAG 2.0, 2.1 e 2.2 A/AA e boas práticas).
// Audita o jogo (início, lição em tela focada, cada bancada de missão, diagnóstico, relatório de defesa, revisão,
// certificado e ajustes), a ementa em português e inglês e a página 404, no computador, no celular emulado e numa
// tela de 320 px. Confere também rolagem horizontal (reflow), alvos de toque menores que 24 px (links no meio do
// texto são exceção da WCAG 2.5.8), foco visível no teclado e animações paradas com "reduzir movimento".
// Não substitui teste com leitor de tela nem com pessoas. Detalhes em ACESSIBILIDADE.md.
//
// Uso, com o repositório servido localmente (python3 -m http.server 8000):
//   npm i --no-save playwright axe-core
//   node testes/acessibilidade.mjs [http://localhost:8000/]
// PRINTS=pasta guarda uma imagem de cada tela auditada.
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = (process.argv[2] || 'http://localhost:8000/').replace(/\/?$/, '/');
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const CHAVE = 'mantis-sec:v1';
const ler = f => JSON.parse(readFileSync(join(RAIZ, f), 'utf8'));
const IDS = ler('conteudo/mundos.json').mundos.flatMap(m => m.missoes);
const DEF = Object.fromEntries(IDS.map(id => [id, ler(`conteudo/missoes/${id}.json`)]));

let problemas = 0, modoAtual = '';
async function auditar(p, nome) {
  await p.waitForTimeout(300);
  await p.addScriptTag({ content: AXE });
  const v = await p.evaluate(async tags => {
    // Durante a leitura do axe, topo e botão presos voltam ao fluxo: ele mede o alvo parado, sem a sobreposição da rolagem (coberta pelo teste de foco abaixo)
    const presas = [...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).position === 'sticky');
    presas.forEach(e => { e.style.position = 'static'; });
    const r = await axe.run(document, { runOnly: { type: 'tag', values: tags } });
    presas.forEach(e => { e.style.position = ''; });
    return r.violations.map(x => `${x.impact} ${x.id}: ${x.nodes.slice(0, 3).map(n => n.target.join(' ')).join(', ')}`);
  }, TAGS);
  const sobra = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const pequenos = await p.evaluate(() => [...document.querySelectorAll('button,a,summary,input,select,[role=button],[role=tab]')].filter(e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && s.visibility !== 'hidden' && (r.width < 24 || r.height < 24) && !e.closest('p, li, td, dd, figcaption') && !(e.tagName === 'INPUT' && e.closest('label')); }).map(e => (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30)));
  // Foco à vista (WCAG 2.4.11): o que recebe foco não pode ficar atrás do topo nem do botão preso embaixo.
  const cobertos = await p.evaluate(() => {
    const presas = [...document.querySelectorAll('body *')].filter(e => ['sticky', 'fixed'].includes(getComputedStyle(e).position) && getComputedStyle(e).pointerEvents !== 'none' && e.getBoundingClientRect().height > 0);
    const antes = document.activeElement, y = scrollY, out = [];
    document.documentElement.style.scrollBehavior = 'auto';
    for (const e of document.querySelectorAll('main a[href], main button, main input, main select, main textarea, main summary, main [tabindex="0"]')) {
      if (e.disabled || !e.getClientRects().length) continue;
      e.focus();
      if (document.activeElement !== e) continue;
      const q = e.getBoundingClientRect(), m = q.top + q.height / 2, x = q.left + q.width / 2;
      if (presas.some(b => { const k = b.getBoundingClientRect(); return !b.contains(e) && !e.contains(b) && m > k.top && m < k.bottom && x > k.left && x < k.right; })) out.push((e.getAttribute('aria-label') || e.textContent || e.tagName).trim().slice(0, 30));
    }
    antes?.focus?.({ preventScroll: true }); scrollTo(0, y); document.documentElement.style.scrollBehavior = '';
    return out;
  });
  const erros = [...v, ...cobertos.map(x => `foco coberto: ${x}`), ...(sobra > 0 ? [`rolagem horizontal de ${sobra}px`] : []), ...pequenos.map(x => `alvo menor que 24px: ${x}`)];
  problemas += erros.length;
  console.log(`${erros.length ? '✗' : '✓'} ${nome}`); erros.forEach(e => console.log('    ' + e));
  if (process.env.PRINTS) await p.screenshot({ path: `${process.env.PRINTS}/${modoAtual}-${nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase()}.png`, fullPage: true });
}

// Foco visível: cada elemento que o Tab alcança tem contorno ou sombra de foco
async function focoVisivel(p, nome, passos = 14) {
  const sem = [];
  for (let i = 0; i < passos; i++) {
    await p.keyboard.press('Tab');
    const r = await p.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body) return null;
      const st = getComputedStyle(e);
      const visivel = (st.outlineStyle !== 'none' && parseFloat(st.outlineWidth) >= 2) || (st.boxShadow && st.boxShadow !== 'none');
      return visivel ? null : (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30);
    });
    if (r) sem.push(r);
  }
  problemas += sem.length;
  console.log(`${sem.length ? '✗' : '✓'} teclado: foco visível em ${nome}`);
  sem.forEach(x => console.log(`    sem foco visível: ${x}`));
}

// Progresso de quem já passou por tudo (para abrir qualquer tela) e de quem está numa missão
const feita = () => ({ etapas: {}, transf: null, concluida: true, concluidaEm: Date.now() - 2 * 86400000, passo: 0, previsoes: { 0: { op: 0, conf: 2, certa: false } }, erros: [] });
const TUDO = { v: 1, missoes: Object.fromEntries(IDS.map(id => [id, feita()])), licoes: Object.fromEntries(IDS.map(id => [id, true])), dias: [], meta: { porSemana: 0 }, revisao: {}, revisoes: [], antesVisto: true, diagnostico: false };
function naMissao(id) {
  const s = JSON.parse(JSON.stringify(TUDO));
  const passo = DEF[id].etapas.findIndex(e => e.bancada);
  const prev = {}; DEF[id].etapas.forEach((e, i) => { if (e.previsao) prev[i] = { op: 0, conf: 2, certa: false }; });
  s.missoes[id] = { etapas: {}, transf: null, concluida: false, passo, previsoes: prev, erros: [] };
  return s;
}
const gravar = (p, s) => p.evaluate(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [CHAVE, s]);
const abrir = async (p, rota, sel) => { await p.goto(`${BASE}?t=${Date.now()}${rota}`); await p.waitForSelector(sel); };

const b = await chromium.launch();
const MODOS = [['computador', { viewport: { width: 1280, height: 900 } }], ['celular', devices['iPhone 13']], ['320 px', { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true }]];
for (const [modo, opts] of MODOS.filter(m => !process.env.MODO || m[0] === process.env.MODO)) {
  console.log(`\n== ${modo}`); modoAtual = modo.replace(/\s+/g, '');
  const ctx = await b.newContext({ ...opts, locale: 'pt-BR', bypassCSP: true });
  // sem rede de terceiros (Supabase, contador): como quem joga sem conta
  await ctx.route(u => !u.href.startsWith(new URL(BASE).origin), r => r.abort());
  const p = await ctx.newPage();
  p.on('pageerror', e => { problemas++; console.log('    erro de JavaScript: ' + e.message); });

  await p.goto(BASE); await p.waitForSelector('.painel-jornada'); await auditar(p, 'início, primeira visita');
  if (modo === 'computador') await focoVisivel(p, 'início');
  await gravar(p, TUDO); await p.reload(); await p.waitForSelector('.missao-link.concluida'); await auditar(p, 'início com progresso (mapa da cidade)');

  // lição em tela focada, passo a passo
  const id0 = IDS[0], L0 = DEF[id0].licao;
  const semLicao = JSON.parse(JSON.stringify(TUDO)); delete semLicao.licoes[id0]; semLicao.missoes[id0] = undefined;
  await gravar(p, semLicao);
  await abrir(p, `#/licao/${id0}`, '.licao-ideia'); await auditar(p, 'lição: ideia');
  if (modo === 'computador') await focoVisivel(p, 'lição', 4);
  await p.click('.foco-rodape .btn.primario'); await p.waitForSelector('.licao-termo'); await auditar(p, 'lição: palavra nova');
  for (let k = 0; k < L0.termos.length; k++) await p.click('.foco-rodape .btn.primario');
  await p.waitForSelector('.licao-exemplo'); await auditar(p, 'lição: exemplo resolvido');
  await p.click('.foco-rodape .btn.primario'); await p.waitForSelector('.licao-confira');
  const certa = L0.confira.opcoes.findIndex(o => o.ok);
  await p.locator(`.licao-confira .opcao[data-op="${certa === 0 ? 1 : 0}"]`).click(); await auditar(p, 'lição: conferência com erro');
  await p.locator(`.licao-confira .opcao[data-op="${certa}"]`).click(); await auditar(p, 'lição: conferência certa');

  // missões: a primeira com a previsão aberta, depois cada bancada já liberada
  const s0 = naMissao(IDS[0]); s0.missoes[IDS[0]].previsoes = {};
  await gravar(p, s0); await abrir(p, `#/missao/${IDS[0]}`, '.etapa-rotulo'); await auditar(p, 'missão: previsão com grau de certeza');
  for (const id of IDS) {
    await gravar(p, naMissao(id)); await abrir(p, `#/missao/${id}`, '.bancada-corpo');
    const tipo = DEF[id].etapas.find(e => e.bancada).bancada.tipo;
    const corpo = p.locator('.bancada-corpo').last();
    if (await corpo.locator('[data-conferir]').count()) await corpo.locator('[data-conferir]').first().click();
    await auditar(p, `missão ${id}: bancada ${tipo} com retorno`);
  }

  // diagnóstico
  await p.evaluate(k => localStorage.removeItem(k), CHAVE);
  await abrir(p, '#/diagnostico', '.pergunta-diag'); await auditar(p, 'diagnóstico: pergunta');
  for (let k = 0; k < IDS.length && !(await p.locator('.resultado-diag').count()); k++) {
    await p.locator('.foco .opcao').first().click(); await p.locator('.foco-rodape .btn').click();
    if (k === 0) await auditar(p, 'diagnóstico: retorno');
    await p.locator('.foco-rodape .btn').click();
  }
  await p.waitForSelector('.resultado-diag'); await auditar(p, 'diagnóstico: resultado');

  // relatório de defesa, revisão, certificado, ajustes, inglês
  await gravar(p, TUDO);
  await abrir(p, '#/diario', '.calibracao'); await auditar(p, 'relatório de defesa');
  await abrir(p, '#/revisao', '.rev-item, .revisao'); await auditar(p, 'revisão espaçada');
  await abrir(p, '#/certificado', '.certificado, h1'); await auditar(p, 'certificado');
  if (existsSync(join(RAIZ, 'conteudo/projeto.json'))) {
    await abrir(p, '#/projeto', '.proj-pergunta'); await auditar(p, 'projeto final');
    for (const g of await p.locator('.proj-pergunta [role=radiogroup]').all()) await g.locator('.opcao').first().click();
    if (await p.locator('.proj-pergunta input').count()) await p.locator('.proj-pergunta input').first().fill('1');
    await p.locator('.proj-enviar').click(); await p.waitForSelector('.proj-nota'); await auditar(p, 'projeto final: nota e retornos');
  }
  await abrir(p, '#/', '.painel-jornada');
  await p.locator('.topo .botao-icone').first().click(); await p.waitForSelector('dialog[open]'); await auditar(p, 'ajustes');
  await p.keyboard.press('Escape');
  await p.goto(`${BASE}?lang=en`); await p.waitForSelector('.painel-jornada'); await auditar(p, 'início em inglês');

  // ementa e 404. A 404 usa caminhos absolutos (/mantis-sec/...): se o servidor serve a raiz do repositório, desvia para BASE.
  if (!new URL(BASE).pathname.startsWith('/mantis-sec/')) {
    await p.route(u => u.pathname.startsWith('/mantis-sec/'), rt => rt.continue({ url: BASE + new URL(rt.request().url()).pathname.slice('/mantis-sec/'.length) }));
  }
  await p.goto(BASE + 'ementa/'); await p.waitForTimeout(800); await auditar(p, 'ementa (português)');
  const idioma = p.locator('button[data-set-lang=en]:visible').first();
  if (await idioma.count()) { await idioma.click(); await p.waitForTimeout(400); await auditar(p, 'ementa (inglês)'); }
  await p.goto(BASE + '404.html'); await p.waitForTimeout(400); await auditar(p, 'página 404');
  await ctx.close();
}

// Movimento reduzido: o Mantis e a chuva da cidade ficam parados
const rm = await (await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'pt-BR', reducedMotion: 'reduce' })).newPage();
await rm.goto(BASE); await rm.waitForSelector('.cena-reserva .m-corpo');
const anima = await rm.evaluate(() => [...document.querySelectorAll('.cena-reserva *, .missao-link *')].filter(e => { const s = getComputedStyle(e); return s.animationName !== 'none' && s.animationPlayState !== 'paused' && parseFloat(s.animationDuration) > 0.02; }).length);
problemas += anima ? 1 : 0;
console.log(`\n${anima ? '✗' : '✓'} reduzir movimento: animações paradas (${anima} animando)`);

await b.close();
console.log(problemas ? `\n${problemas} problema(s) de acessibilidade.` : '\nNenhum problema encontrado.');
process.exit(problemas ? 1 : 0);
