// Mantis.sec: tela focada das lições, missões e do diagnóstico (o mesmo jeito do Coral.py e do Silk.web):
// topo com "fechar", trilha e contador; barra de progresso; conteúdo no centro; botão principal fixo embaixo.
import { L } from './i18n.js';
import { h, limpar } from './ui.js';
import { mantisAnimado } from './mascote.js';
import { gestoDeEspera } from './espera.js';
import { som } from './sons.js';

const CIDADE = new URL('../../img/cidade/', import.meta.url).href;

export function abrirFoco(raiz, { trilha, contador, fechar = '#/', distrito = null }) {
  document.body.classList.add('em-foco');
  const barra = h('div', { class: 'foco-barra-int' });
  const corpo = h('div', { class: 'foco-corpo' });
  const rodape = h('div', { class: 'foco-rodape-int' });
  rodape.addEventListener('click', e => { if (e.target.closest('.btn.primario')) som('pagina'); }); // se o botão já tocou acerto, erro ou fim, este fica quieto
  const cont = h('p', { class: 'foco-contador' }, contador || '');
  // o Mantis de guarda na calçada: reage com os outros aos acertos e dá um oi para quem fica parado
  const guarda = mantisAnimado({ tamanho: 'guarda' });
  const posto = h('div', { class: 'rua-mantis' }, guarda.el);
  const vizinho = n => h('img', { class: 'rua-vizinho', src: `${CIDADE}distrito-${n}.webp`, alt: '', width: 598, height: 780, draggable: 'false' });
  limpar(raiz).append(h('div', { class: 'foco' },
    h('header', { class: 'foco-topo' },
      h('a', { class: 'foco-fechar', href: fechar, 'aria-label': L('Fechar e voltar ao início', 'Close and go back home') }, h('span', { 'aria-hidden': 'true' }, '×')),
      h('a', { class: 'voltar-cf foco-cf', href: '/code-fauna/', 'aria-label': L('Voltar para a Code Fauna', 'Back to Code Fauna') }, h('span', { 'aria-hidden': 'true' }, '<'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
      h('p', { class: 'foco-trilha' }, h('b', {}, 'Mantis.sec'), h('span', { 'aria-hidden': 'true' }, ' / '), h('span', { class: 'visualmente-oculto' }, ' · '), trilha || ''),
      cont),
    h('div', { class: 'foco-barra', role: 'progressbar', 'aria-label': L('Progresso', 'Progress'), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' }, barra),
    h('div', { class: 'foco-conteudo' }, corpo),
    // a rua do distrito fecha a tela (ilustração, depois do conteúdo: não cobre nada)
    h('div', { class: 'foco-rua', 'aria-hidden': 'true' }, distrito ? [vizinho(String((+distrito + 7) % 10 + 1).padStart(2, '0')), vizinho(String(+distrito % 10 + 1).padStart(2, '0')),
      h('img', { class: 'rua-predio', src: `${CIDADE}distrito-${distrito}.webp`, alt: '', width: 598, height: 780, draggable: 'false' })] : null, posto),
    h('footer', { class: 'foco-rodape' }, rodape)));
  gestoDeEspera(posto, () => true, () => { guarda.reagir('feliz'); guarda.falar(); });
  const caixaBarra = barra.parentElement;
  return {
    corpo, rodape,
    progresso(frac) {
      const p = Math.max(0, Math.min(1, frac));
      barra.style.width = `${(p * 100).toFixed(1)}%`;
      caixaBarra.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    },
    contador(txt) { cont.textContent = txt; },
  };
}

export function fecharFoco() { document.body.classList.remove('em-foco'); }
