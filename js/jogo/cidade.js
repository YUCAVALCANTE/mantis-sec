// Mantis.sec: a cidade digital à noite (neon noir).
// A rua e os prédios são imagens pintadas por ferramentas/arte/neon.js; aqui entram a chuva e o Mantis.
// Tudo é ilustração (aria-hidden): nenhum texto importante mora só no desenho. Nada pisca,
// e a chuva para com "reduzir movimento" ou com as animações desligadas no jogo.
import { s, h } from './ui.js';

const RUA = new URL('../../img/cidade/rua.webp', import.meta.url).href;
const VERDE = '#9BD15A';

// Cena do início: a rua molhada e, no meio dela, o Mantis
export function cenaCidade(mantis) {
  return h('div', { class: 'cena-cidade' },
    h('img', { class: 'rua', src: RUA, alt: '', width: 1600, height: 1075, draggable: 'false' }),
    h('div', { class: 'chuva', 'aria-hidden': 'true' }), h('div', { class: 'cena-mantis' }, mantis));
}

// Vinheta de cada ato no mapa: um desenho pequeno em neon
const VINHETAS = [
  // 0 · Inventário: prédios com etiquetas (o que existe na cidade)
  g => { g.append(s('path', { d: 'M10 54V24h16v30M30 54V14h18v40M52 54V30h12v24M6 54h62' }), s('path', { d: 'M15 30h6M15 38h6M35 22h8M35 30h8M35 38h8', 'stroke-width': 2.4 }), s('circle', { cx: 58, cy: 20, r: 6, stroke: '#F0C674' }), s('path', { d: 'M58 17v3l2 2', stroke: '#F0C674', 'stroke-width': 2 })); },
  // 1 · Proteção: escudo com fechadura
  g => { g.append(s('path', { d: 'M36 8L60 16V32C60 46 50 56 36 62C22 56 12 46 12 32V16Z' }), s('circle', { cx: 36, cy: 32, r: 6 }), s('path', { d: 'M36 38v8' })); },
  // 2 · Investigação: lupa sobre um pulso de log
  g => { g.append(s('path', { d: 'M6 40h10l5-12 7 20 6-14h8' }), s('circle', { cx: 46, cy: 26, r: 13, stroke: '#B9A6E6' }), s('path', { d: 'M56 36l10 10', stroke: '#B9A6E6', 'stroke-width': 5 })); },
  // 3 · Resiliência: o prédio que volta a acender, dentro da seta de recomeço
  g => { g.append(s('path', { d: 'M29 48V28h14v20M25 48h22M34 35h4' }), s('path', { d: 'M14 27A24 24 0 1 1 13 43', stroke: '#6FD3D5' }), s('path', { d: 'M12 13V28H27', stroke: '#6FD3D5' })); },
];
export function vinhetaAto(k) {
  const g = s('g', { fill: 'none', stroke: VERDE, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  (VINHETAS[k] || VINHETAS[0])(g);
  return s('svg', { viewBox: '0 0 72 68', class: `vinheta vinheta-${k}`, 'aria-hidden': 'true', focusable: 'false' }, g);
}
