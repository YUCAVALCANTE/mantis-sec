// Grava no ementa/index.html a ementa em português e os dados estruturados Course,
// a partir de conteudo/ementa.js. Rode depois de mudar a ementa: node scripts/gerar-ementa.mjs
// Com --checar, só confere se o index.html está em dia (usado no GitHub Actions).
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import vm from 'node:vm';

const raiz = join(dirname(new URL(import.meta.url).pathname), '..');
const ctx = { window: {} };
ctx.globalThis = ctx.window;
vm.createContext(ctx);
vm.runInContext(readFileSync(join(raiz, 'conteudo/ementa.js'), 'utf8'), ctx);
vm.runInContext(readFileSync(join(raiz, 'js/ementa-html.js'), 'utf8'), ctx);
const ementa = ctx.window.MANTIS_EMENTA;

const course = {
  '@context': 'https://schema.org',
  '@type': 'Course',
  name: 'Curso de cibersegurança grátis, do zero · Mantis.sec',
  description: 'Curso grátis de segurança da informação para iniciantes, jogando: 10 mundos de cibersegurança defensiva, de senhas e permissões a resposta a incidentes.',
  url: 'https://yucavalcante.com/mantis-sec/',
  inLanguage: ['pt-BR', 'en'],
  isAccessibleForFree: true,
  educationalLevel: 'Iniciante',
  teaches: ['segurança da informação', 'cibersegurança defensiva', 'autenticação e autorização', 'criptografia', 'resposta a incidentes', 'privacidade de dados'],
  image: 'https://yucavalcante.com/mantis-sec/img/capa.png',
  provider: { '@type': 'Organization', name: 'Code Fauna', url: 'https://yucavalcante.com/code-fauna/' },
  author: { '@type': 'Person', name: 'Yury Cavalcante', url: 'https://yucavalcante.com/' },
  offers: { '@type': 'Offer', price: 0, priceCurrency: 'BRL', category: 'Free' },
  hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online' },
  syllabusSections: ementa.map(m => ({ '@type': 'Syllabus', name: `Mundo ${m.n}: ${m.nome}`, description: m.pt.comp }))
};

const blocos = {
  ementa: ctx.window.MANTIS_HTML_EMENTA(ementa, 'pt'),
  course: '\n<script type="application/ld+json">\n' + JSON.stringify(course, null, 2) + '\n</script>\n'
};

const arquivo = join(raiz, 'ementa', 'index.html');
const atual = readFileSync(arquivo, 'utf8');
let novo = atual;
for (const [nome, conteudo] of Object.entries(blocos)) {
  const re = new RegExp(`(<!-- ${nome}:inicio -->)[\\s\\S]*?(<!-- ${nome}:fim -->)`);
  if (!re.test(novo)) { console.error(`Marcador ${nome} não encontrado no ementa/index.html`); process.exit(1); }
  novo = novo.replace(re, (_, a, b) => a + conteudo + b);
}

if (process.argv.includes('--checar')) {
  if (novo !== atual) { console.error('ementa/index.html desatualizado: rode node scripts/gerar-ementa.mjs'); process.exit(1); }
  console.log('ementa/index.html em dia com conteudo/ementa.js.');
} else {
  writeFileSync(arquivo, novo);
  console.log('Ementa e dados estruturados gravados no ementa/index.html.');
}
