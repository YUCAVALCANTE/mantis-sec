// Mantis.sec: insígnias. Celebram competências que o próprio jogo consegue observar (concluir um mundo,
// prever bem com certeza, resolver casos novos sem ajuda, revisar). Não liberam nada (GDD: XP não substitui domínio).
import { L } from './i18n.js';
import { h } from './ui.js';

const doMundo = (no, cor, icone, nome, desc) => ({
  id: `mundo-${no}`, cor, icone, nome, desc,
  medir: (C, st) => {
    const m = C.mundos.find(x => x.numero === no);
    const ids = m?.missoes || [];
    return { feitos: ids.filter(id => st.missoes[id]?.concluida).length, total: ids.length };
  },
});
const previsoes = st => Object.values(st.missoes).flatMap(r => Object.values(r.previsoes || {})).filter(p => p && typeof p === 'object');

export const CONQUISTAS = [
  doMundo('01', '#77A83D', 'M4 20V9h5v11M10 20V4h6v16M17 20v-8h3v8M3 20h18',
    { pt: 'Mapa da cidade', en: 'City map' },
    { pt: 'Concluiu o Mundo 01: ativos, criticidade e impacto.', en: 'Completed World 01: assets, criticality and impact.' }),
  doMundo('02', '#8C75B7', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6',
    { pt: 'Quem é quem', en: 'Who is who' },
    { pt: 'Concluiu o Mundo 02: autenticar, autorizar e perfis.', en: 'Completed World 02: authentication, authorisation and roles.' }),
  doMundo('03', '#43AEB0', 'M8 14a4 4 0 1 1 3.5-6H21v3h-2v3h-3v-3h-4.5A4 4 0 0 1 8 14z',
    { pt: 'Guardião das chaves', en: 'Keeper of keys' },
    { pt: 'Concluiu o Mundo 03: segredos, cifra e hash.', en: 'Completed World 03: secrets, encryption and hashing.' }),
  doMundo('04', '#5E8F2E', 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    { pt: 'Menor privilégio', en: 'Least privilege' },
    { pt: 'Concluiu o Mundo 04: confiança, acessos mínimos e segmentação.', en: 'Completed World 04: trust, minimal access and segmentation.' }),
  doMundo('05', '#7A63A8', 'M3 12h4l3-7 4 14 3-7h4',
    { pt: 'Leitor de sinais', en: 'Signal reader' },
    { pt: 'Concluiu o Mundo 05: logs, linha do tempo e evidência.', en: 'Completed World 05: logs, timelines and evidence.' }),
  doMundo('06', '#2F8F91', 'M3 6h18v12H3zM3 6l9 7 9-7',
    { pt: 'Olho para iscas', en: 'Eye for lures' },
    { pt: 'Concluiu o Mundo 06: engenharia social e canais de confirmação.', en: 'Completed World 06: social engineering and verification channels.' }),
  doMundo('07', '#77A83D', 'M4 5h16v14H4zM8 9l3 3-3 3M13 15h3',
    { pt: 'Escudos de pé', en: 'Shields up' },
    { pt: 'Concluiu o Mundo 07: validação, atualização e cabeçalhos.', en: 'Completed World 07: validation, updates and headers.' }),
  doMundo('08', '#8C75B7', 'M5 4h14v16H5zM8 8h8M8 12h5M8 16h3',
    { pt: 'Só o necessário', en: 'Only what is needed' },
    { pt: 'Concluiu o Mundo 08: privacidade e minimização de dados.', en: 'Completed World 08: privacy and data minimisation.' }),
  doMundo('09', '#43AEB0', 'M12 3v6M12 15v6M3 12h6M15 12h6',
    { pt: 'Resposta serena', en: 'Calm response' },
    { pt: 'Concluiu o Mundo 09: conter, erradicar e recuperar.', en: 'Completed World 09: contain, eradicate and recover.' }),
  doMundo('10', '#5E8F2E', 'M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4',
    { pt: 'Cidade resiliente', en: 'Resilient city' },
    { pt: 'Concluiu o Mundo 10: continuidade, backup e plano.', en: 'Completed World 10: continuity, backups and planning.' }),
  {
    id: 'calibrado', cor: '#5E7FA0', icone: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    nome: { pt: 'Intuição calibrada', en: 'Calibrated instinct' },
    desc: { pt: 'Acertou 8 previsões antes de ver o resultado.', en: 'Got 8 predictions right before seeing the result.' },
    medir: (C, st) => ({ feitos: Math.min(previsoes(st).filter(p => p.certa).length, 8), total: 8 }),
  },
  {
    id: 'surpresa', cor: '#8A6A9E', icone: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18',
    nome: { pt: 'Mudou de ideia', en: 'Changed your mind' },
    desc: { pt: 'Teve certeza, viu que não era bem assim e seguiu até o fim da missão. Duas vezes.', en: 'Was sure, saw it was not quite so, and carried on to the end of the mission. Twice.' },
    medir: (C, st) => ({ feitos: Math.min(Object.values(st.missoes).filter(r => r.concluida && Object.values(r.previsoes || {}).some(p => p?.conf === 3 && !p.certa)).length, 2), total: 2 }),
  },
  {
    id: 'autonomia', cor: '#85562A', icone: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z',
    nome: { pt: 'Por conta própria', en: 'On your own' },
    desc: { pt: 'Resolveu 3 casos novos sem abrir nenhuma pista.', en: 'Solved 3 new cases without opening any hint.' },
    medir: (C, st) => ({ feitos: Math.min(Object.values(st.missoes).filter(r => r.transf && !r.transf.pista).length, 3), total: 3 }),
  },
  {
    id: 'memoria', cor: '#4F8069', icone: 'M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4M12 8v4l3 2',
    nome: { pt: 'Ronda em dia', en: 'Rounds done' },
    desc: { pt: 'Fez a revisão em 3 dias diferentes.', en: 'Did the review on 3 different days.' },
    medir: (C, st) => ({ feitos: Math.min((st.revisoes || []).length, 3), total: 3 }),
  },
];

export function calcularConquistas(C, st) {
  return CONQUISTAS.map(c => {
    const { feitos, total } = c.medir(C, st);
    return { ...c, feitos, total, ganha: total > 0 && feitos >= total };
  }).filter(c => c.total > 0); // mundos que ainda não estão no jogo não mostram insígnia
}
export const idsGanhas = (C, st) => new Set(calcularConquistas(C, st).filter(c => c.ganha).map(c => c.id));
export const novasDesde = (C, st, antes) => calcularConquistas(C, st).filter(c => c.ganha && !antes.has(c.id));

export function seloSVG(c, ganha = true) {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 48 48'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'selo-svg');
  const el = (pai, tag, attrs) => { const e = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); pai.append(e); return e; };
  const claro = '#F7F4EA';
  el(s, 'path', { d: 'M24 2l19 11v22L24 46 5 35V13z', fill: ganha ? c.cor : 'none', stroke: ganha ? c.cor : 'currentColor', 'stroke-width': 2, 'stroke-dasharray': ganha ? '' : '4 4', opacity: ganha ? 1 : 0.5 });
  el(s, 'path', { d: 'M24 7l15 8.7v16.6L24 41 9 32.3V15.7z', fill: 'none', stroke: ganha ? claro : 'currentColor', 'stroke-width': 1, opacity: ganha ? 0.55 : 0.3 });
  const g = el(s, 'g', { transform: 'translate(12 12)', fill: 'none', stroke: ganha ? claro : 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: ganha ? 1 : 0.5 });
  el(g, 'path', { d: c.icone });
  return s;
}

const rotuloProgresso = c => c.ganha ? L('Conquistada', 'Earned') : L(`${c.feitos} de ${c.total}`, `${c.feitos} of ${c.total}`);

// Seção do mapa com todas as conquistas e quanto falta para cada uma
export function secaoConquistas(C, st) {
  const lista = calcularConquistas(C, st);
  const n = lista.filter(c => c.ganha).length;
  return h('section', { class: 'conquistas', 'aria-labelledby': 'conq-t' },
    h('div', { class: 'conq-cab' }, h('h2', { id: 'conq-t' }, L('Conquistas', 'Achievements')),
      h('p', { class: 'small' }, L(`${n} de ${lista.length}. Marcam o caminho; não liberam nada.`, `${n} of ${lista.length}. They mark the path; they don't unlock anything.`))),
    h('ul', { class: 'conq-lista' }, lista.map(c => h('li', { class: `conq ${c.ganha ? 'ganha' : ''}` },
      seloSVG(c, c.ganha),
      h('div', {}, h('b', {}, L(c.nome.pt, c.nome.en)), h('p', {}, L(c.desc.pt, c.desc.en)),
        h('p', { class: 'conq-prog' }, rotuloProgresso(c),
          c.ganha ? null : h('progress', { class: 'barra', max: c.total, value: c.feitos, 'aria-hidden': 'true' })))))));
}

// Cartão que aparece quando uma conquista nova chega (fim de missão ou de revisão)
export function avisoNovas(novas) {
  if (!novas.length) return null;
  return h('div', { class: 'conq-nova', role: 'status' },
    ...novas.map(c => h('div', { class: 'conq-nova-item' }, seloSVG(c, true),
      h('div', {}, h('p', { class: 'kicker' }, L('Nova conquista', 'New achievement')), h('b', {}, L(c.nome.pt, c.nome.en)), h('p', {}, L(c.desc.pt, c.desc.en))))));
}
