// Mantis.sec: a cidade digital à noite (neon noir), desenhada em SVG.
// Tudo aqui é ilustração (aria-hidden): nenhum texto importante mora só no desenho.
// O brilho é controlado e nada pisca: as janelas acendem e apagam devagar, a chuva cai fina
// e tudo para com "reduzir movimento" ou com as animações desligadas no jogo.
import { s, h } from './ui.js';

const COR = { verde: '#9BD15A', violeta: '#B9A6E6', ciano: '#6FD3D5', creme: '#F3F0E6', ambar: '#F0C674', predio: '#1F262E', predio2: '#262E37', linha: '#2E3742' };

// gerador previsível: o desenho sai igual em toda visita
function rng(semente) {
  let x = semente >>> 0 || 1;
  return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; };
}

function predios(r, { y0, alturaMin, alturaMax, larg, cor, janelas, W = 640 }) {
  const g = s('g', {});
  const jan = s('g', { class: 'janelas' });
  let x = -10;
  while (x < W + 10) {
    const w = larg[0] + r() * (larg[1] - larg[0]);
    const hgt = alturaMin + r() * (alturaMax - alturaMin);
    g.append(s('rect', { x: x.toFixed(1), y: (y0 - hgt).toFixed(1), width: w.toFixed(1), height: (hgt + 40).toFixed(1), fill: cor, stroke: COR.linha, 'stroke-width': 1 }));
    if (janelas) {
      for (let yy = y0 - hgt + 12; yy < y0 - 6; yy += 13) {
        for (let xx = x + 7; xx < x + w - 8; xx += 11) {
          if (r() < 0.2) {
            const c = [COR.verde, COR.violeta, COR.ciano, COR.creme][Math.floor(r() * 4)];
            const ja = s('rect', { x: xx.toFixed(1), y: yy.toFixed(1), width: 5, height: 7, fill: c });
            ja.style.animationDelay = `-${(r() * 9).toFixed(2)}s`; // pelo CSSOM: a CSP não permite atributo style
            jan.append(ja);
          }
        }
      }
    }
    x += w + 2 + r() * 6;
  }
  return [g, jan];
}

// Cena do início: céu noturno, prédios em duas camadas, chuva, letreiro e o telhado onde o Mantis fica.
export function cenaCidade(mantis) {
  const r = rng(21);
  const svg = s('svg', { viewBox: '0 0 640 360', class: 'cidade-svg', preserveAspectRatio: 'xMidYMax slice', 'aria-hidden': 'true', focusable: 'false' },
    s('defs', {},
      s('linearGradient', { id: 'cc-ceu', x1: 0, y1: 0, x2: 0, y2: 1 },
        s('stop', { offset: 0, 'stop-color': '#141920' }), s('stop', { offset: 0.65, 'stop-color': '#1B2129' }), s('stop', { offset: 1, 'stop-color': '#232A33' })),
      s('radialGradient', { id: 'cc-halo', cx: '50%', cy: '50%', r: '50%' },
        s('stop', { offset: 0, 'stop-color': '#8C75B7', 'stop-opacity': 0.35 }), s('stop', { offset: 1, 'stop-color': '#8C75B7', 'stop-opacity': 0 })),
      s('linearGradient', { id: 'cc-telhado', x1: 0, y1: 0, x2: 0, y2: 1 },
        s('stop', { offset: 0, 'stop-color': '#2A333D' }), s('stop', { offset: 1, 'stop-color': '#1A2027' }))),
    s('rect', { width: 640, height: 360, fill: 'url(#cc-ceu)' }),
    s('circle', { cx: 470, cy: 92, r: 120, fill: 'url(#cc-halo)' }),
    s('circle', { class: 'lua', cx: 470, cy: 92, r: 30, fill: 'none', stroke: COR.violeta, 'stroke-width': 2, opacity: 0.55 }),
    s('circle', { cx: 470, cy: 92, r: 22, fill: COR.violeta, opacity: 0.12 }));
  const [fundo] = predios(r, { y0: 268, alturaMin: 70, alturaMax: 170, larg: [26, 54], cor: '#181D24' });
  fundo.setAttribute('opacity', '0.8');
  const [frente, janelas] = predios(r, { y0: 300, alturaMin: 50, alturaMax: 150, larg: [40, 76], cor: COR.predio, janelas: true });
  svg.append(fundo, frente, janelas);
  // letreiro discreto (sem texto: só formas) e antena com farol lento
  svg.append(
    s('path', { class: 'antena', d: 'M112 196V150M106 160h12', stroke: COR.violeta, 'stroke-width': 2 }),
    s('circle', { class: 'farol', cx: 112, cy: 148, r: 3.5, fill: COR.violeta }),
    s('rect', { class: 'letreiro', x: 528, y: 210, width: 64, height: 22, rx: 4, fill: 'none', stroke: COR.ciano, 'stroke-width': 2 }),
    s('path', { class: 'letreiro', d: 'M538 221h14M558 221h10M574 221h8', stroke: COR.ciano, 'stroke-width': 3, 'stroke-linecap': 'round' }));
  // telhado em primeiro plano, com a linha de neon do cabo onde o Mantis pousa
  svg.append(
    s('path', { d: 'M0 312L640 312L640 360L0 360Z', fill: 'url(#cc-telhado)' }),
    s('path', { class: 'cabo', d: 'M0 312L640 312', stroke: COR.verde, 'stroke-width': 2, opacity: 0.55 }),
    s('path', { d: 'M28 312v-14h40v14M572 312v-22h30v22', fill: '#232A33', stroke: COR.linha }));
  const chuva = h('div', { class: 'chuva', 'aria-hidden': 'true' });
  return h('div', { class: 'cena-cidade' }, svg, chuva, h('div', { class: 'cena-mantis' }, mantis));
}

// Vinheta de cada ato no mapa: um desenho pequeno em neon
const VINHETAS = [
  // 0 · Inventário: prédios com etiquetas (o que existe na cidade)
  g => { g.append(s('path', { d: 'M10 54V24h16v30M30 54V14h18v40M52 54V30h12v24M6 54h62' }), s('path', { d: 'M15 30h6M15 38h6M35 22h8M35 30h8M35 38h8', 'stroke-width': 2.4 }), s('circle', { cx: 58, cy: 20, r: 6, stroke: '#F0C674' }), s('path', { d: 'M58 17v3l2 2', stroke: '#F0C674', 'stroke-width': 2 })); },
  // 1 · Proteção: escudo com fechadura
  g => { g.append(s('path', { d: 'M36 8L60 16V32C60 46 50 56 36 62C22 56 12 46 12 32V16Z' }), s('circle', { cx: 36, cy: 32, r: 6 }), s('path', { d: 'M36 38v8' })); },
  // 2 · Investigação: lupa sobre um pulso de log
  g => { g.append(s('path', { d: 'M6 40h10l5-12 7 20 6-14h8' }), s('circle', { cx: 46, cy: 26, r: 13, stroke: '#B9A6E6' }), s('path', { d: 'M56 36l10 10', stroke: '#B9A6E6', 'stroke-width': 5 })); },
  // 3 · Resiliência: cidade reacendendo com seta de recuperação
  g => { g.append(s('path', { d: 'M8 56V34h12v22M24 56V24h14v32M42 56V36h12v20M4 56h60' }), s('path', { d: 'M48 14a14 14 0 1 1-20 2', stroke: '#6FD3D5' }), s('path', { d: 'M24 8l4 9 9-3', stroke: '#6FD3D5' })); },
];
export function vinhetaAto(k) {
  const g = s('g', { fill: 'none', stroke: COR.verde, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  (VINHETAS[k] || VINHETAS[0])(g);
  return s('svg', { viewBox: '0 0 72 68', class: `vinheta vinheta-${k}`, 'aria-hidden': 'true', focusable: 'false' }, g);
}

// Trilha de circuito que liga os distritos de um ato (decorativa)
export function trilhaAto() {
  return s('svg', { viewBox: '0 0 20 400', class: 'trilha-circuito', preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false' },
    s('path', { d: 'M10 0V400', stroke: 'currentColor', 'stroke-width': 2, 'stroke-dasharray': '6 8', fill: 'none' }));
}
