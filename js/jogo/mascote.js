// Mantis.sec: o louva-a-deus Mantis animado, no mesmo desenho da página do curso
// (cabeça triangular em neon, olhos grandes, antenas violeta e as patas dianteiras dobradas).
// Separado em partes para ganhar vida:
//  - parado: respira, pisca, balança as antenas e acompanha o ponteiro com os olhos;
//  - reações curtas: feliz (pulinho e patas para cima), pensa (inclina a cabeça e a antena cai),
//    surpresa (olhos arregalados), fala (a boca mexe), chega (o traço se acende).
// Tudo é decorativo (aria-hidden). Com "reduzir movimento" do sistema ou animações desligadas no jogo,
// o CSS desliga as animações e os olhos não seguem o ponteiro: o Mantis fica parado e bonito.
import { s } from './ui.js';

const VERDE = '#9BD15A', VIOLETA = '#B9A6E6', CIANO = '#6FD3D5', NOITE = '#171C22', CREME = '#E9F7D2';
const vivos = new Set();
let serie = 0;

function semMovimento() {
  return document.documentElement.classList.contains('sem-movimento') || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function desenho(id) {
  const brilho = `mb-${id}`;
  const defs = s('defs', {},
    s('filter', { id: brilho, x: '-30%', y: '-30%', width: '160%', height: '160%' },
      s('feGaussianBlur', { stdDeviation: '3', result: 'b' }),
      s('feMerge', {}, s('feMergeNode', { in: 'b' }), s('feMergeNode', { in: 'SourceGraphic' }))));
  const traco = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  const antenas = s('g', { class: 'm-antenas', ...traco, stroke: VIOLETA, 'stroke-width': 7 },
    s('path', { class: 'm-antena m-antena-e', d: 'M168 116C150 72 120 54 86 52' }),
    s('path', { class: 'm-antena m-antena-d', d: 'M232 116C250 72 280 54 314 52' }));
  const pupilas = s('g', { class: 'm-pupila' },
    s('ellipse', { cx: 152, cy: 152, rx: 9, ry: 11, fill: CREME }),
    s('ellipse', { cx: 248, cy: 152, rx: 9, ry: 11, fill: CREME }));
  const olhos = s('g', { class: 'm-olhos' },
    s('ellipse', { class: 'm-olho', cx: 146, cy: 154, rx: 31, ry: 25, fill: 'rgba(155,209,90,.22)', stroke: VERDE, 'stroke-width': 6 }),
    s('ellipse', { class: 'm-olho', cx: 254, cy: 154, rx: 31, ry: 25, fill: 'rgba(155,209,90,.22)', stroke: VERDE, 'stroke-width': 6 }),
    pupilas);
  const boca = s('path', { class: 'm-boca', d: 'M184 248L200 260L216 248', ...traco, stroke: VERDE, 'stroke-width': 6 });
  const cabeca = s('g', { class: 'm-cabeca' },
    antenas,
    s('path', { class: 'm-rosto', d: 'M110 128L290 128Q300 128 295 137L213 272Q200 292 187 272L105 137Q100 128 110 128Z', fill: NOITE, stroke: VERDE, 'stroke-width': 8, 'stroke-linejoin': 'round' }),
    s('ellipse', { class: 'm-bochecha', cx: 200, cy: 214, rx: 34, ry: 10, fill: VERDE, opacity: 0 }),
    olhos, boca);
  const patas = s('g', { class: 'm-patas', ...traco, stroke: CIANO, 'stroke-width': 6 },
    s('path', { class: 'm-pata m-pata-e', d: 'M156 300L122 334L154 352' }),
    s('path', { class: 'm-pata m-pata-d', d: 'M244 300L278 334L246 352' }),
    s('path', { d: 'M200 292V336' }));
  const sombra = s('ellipse', { class: 'm-sombra', cx: 200, cy: 366, rx: 78, ry: 8, fill: VERDE, opacity: '.12' });
  const corpo = s('g', { class: 'm-corpo', filter: `url(#${brilho})` }, patas, cabeca);
  return { nos: [defs, sombra, s('g', { class: 'm-mantis' }, s('g', { class: 'm-pulo' }, corpo))], pupilas };
}

// Cria o Mantis. tamanho: 'cena' (início), 'medio' (resultado), 'mini' (retorno) ou 'retrato' (conversa).
export function mantisAnimado({ tamanho = 'medio', classe = '', chegar = false } = {}) {
  const { nos, pupilas } = desenho(++serie);
  const svg = s('svg', { viewBox: '70 36 260 340', class: `mantis-vivo mantis-${tamanho} ${classe}`, 'aria-hidden': 'true', focusable: 'false' }, ...nos);
  if (chegar) svg.classList.add('m-chega');
  const api = {
    el: svg,
    pupila: pupilas,
    reagir(estado, ms = 1300) {
      if (!svg.isConnected) return;
      svg.classList.remove('m-feliz', 'm-pensa', 'm-surpresa', 'm-chega');
      void svg.getBoundingClientRect(); // reinicia a animação se a mesma reação vier duas vezes
      svg.classList.add(`m-${estado}`);
      clearTimeout(api._t);
      api._t = setTimeout(() => svg.classList.remove(`m-${estado}`), ms);
    },
    falar(ms = 1600) {
      svg.classList.add('m-fala');
      clearTimeout(api._f);
      api._f = setTimeout(() => svg.classList.remove('m-fala'), ms);
    },
  };
  vivos.add(api);
  return api;
}

// Retrato redondo do Mantis que respira e pisca (nas conversas das missões)
export function retratoVivo(classe = '') {
  const a = mantisAnimado({ tamanho: 'retrato' });
  a.el.setAttribute('viewBox', '78 40 244 244');
  const el = document.createElement('span');
  el.className = `retrato retrato-vivo ${classe}`;
  el.setAttribute('aria-hidden', 'true');
  el.append(a.el);
  requestAnimationFrame(() => a.falar(1400));
  return el;
}

// Reação de todos os Mantis visíveis (por exemplo, ao acertar ou errar uma etapa)
export function reagirTodos(estado) {
  for (const a of [...vivos]) {
    if (!a.el.isConnected) { vivos.delete(a); continue; }
    a.reagir(estado);
  }
}

// Os olhos acompanham o ponteiro (só com movimento permitido); um único ouvinte para todos
let quadro = 0, px = 0, py = 0;
function olhar() {
  quadro = 0;
  if (semMovimento()) return;
  for (const a of [...vivos]) {
    if (!a.el.isConnected) { vivos.delete(a); continue; }
    const r = a.el.getBoundingClientRect();
    if (!r.width) continue;
    // centro entre os olhos no desenho: (200,154) dentro do viewBox
    const vb = a.el.viewBox.baseVal;
    const esc = Math.min(r.width / vb.width, r.height / vb.height);
    const ox = r.left + (r.width - vb.width * esc) / 2 + (200 - vb.x) * esc, oy = r.top + (r.height - vb.height * esc) / 2 + (154 - vb.y) * esc;
    const dx = px - ox, dy = py - oy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260) * 9;
    a.pupila.setAttribute('transform', `translate(${(dx / d * k).toFixed(2)} ${(dy / d * k * 0.7).toFixed(2)})`);
  }
}
addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (!quadro) quadro = requestAnimationFrame(olhar); }, { passive: true });
