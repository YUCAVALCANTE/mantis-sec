// Checagem rápida do site, sem dependências: node scripts/verificar.mjs
// 1. Todo arquivo local citado no HTML (jogo, ementa e 404) existe.
// 2. Todo texto com data-pt tem data-en (e vice-versa).
// 3. A ementa tem 10 mundos, com PT e EN completos.
// 4. Nenhuma linha do painel de eventos contém IP, e-mail ou URL (só dados fictícios).
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import vm from 'node:vm';

const raiz = join(dirname(new URL(import.meta.url).pathname), '..');
const erros = [];

for (const pagina of ['index.html', 'ementa/index.html', '404.html']) {
  const html = readFileSync(join(raiz, pagina), 'utf8');
  for (const [, ref] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
    if (/^(https?:|mailto:|data:)/.test(ref)) continue;
    if (ref.startsWith('/code-fauna/')) continue; // arquivos comuns servidos pelo hub (ex.: medicao.js)
    const arquivo = ref.split('?')[0];
    if (!arquivo || arquivo.startsWith('#')) continue;
    const local = arquivo.startsWith('/mantis-sec/') ? join(raiz, arquivo.slice('/mantis-sec/'.length)) : join(raiz, dirname(pagina), arquivo);
    if (!existsSync(local)) erros.push(`${pagina}: arquivo não encontrado: ${arquivo}`);
  }
  for (const [tag] of html.matchAll(/<[^>]+data-(?:pt|en)="[^>]*>/g)) {
    if (tag.includes('data-pt="') !== tag.includes('data-en="')) erros.push(`${pagina}: tradução faltando em ${tag.slice(0, 80)}…`);
  }
}

const ctx = { window: {} };
vm.runInNewContext(readFileSync(join(raiz, 'conteudo/ementa.js'), 'utf8'), ctx);
const ementa = ctx.window.MANTIS_EMENTA || [];
if (ementa.length !== 10) erros.push(`ementa: esperados 10 mundos, encontrados ${ementa.length}`);
for (const m of ementa) {
  for (const l of ['pt', 'en']) for (const c of ['comp', 'missao', 'dominio']) {
    if (!m[l]?.[c]) erros.push(`ementa: mundo ${m.n} sem ${l}.${c}`);
  }
}
const eventos = ctx.window.MANTIS_EVENTOS || {};
if ((eventos.pt || []).length !== (eventos.en || []).length) erros.push('painel: PT e EN com quantidades diferentes de eventos');
for (const l of Object.keys(eventos)) for (const ev of eventos[l]) {
  if (/\b\d{1,3}(\.\d{1,3}){3}\b|@|https?:/.test(ev[2])) erros.push(`painel: evento parece usar dado real: ${ev[2]}`);
}

if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
console.log('Tudo certo: links locais, traduções, 10 mundos e eventos fictícios.');
