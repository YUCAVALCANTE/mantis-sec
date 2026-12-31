// Mantis.sec: os sons do jogo, calculados na hora com Web Audio, sem nenhum arquivo. Trancas e teclado da cidade de neon.
// Dois controles nos ajustes: os sons do jogo e a voz do bicho. Nada toca antes do primeiro toque da pessoa.
let ligado = true, voz = true, a = null, ultimo = 0;
export const somLigado = () => ligado;
export const vozLigada = () => voz;
export function ligarSons(sons, bicho) { ligado = !!sons; voz = !!bicho; }

const vezes = (n, f) => { for (let i = 0; i < n; i++) f(i); };
const mesa = (a, saida) => {
  const tom = (f, t, d, v, tipo = 'sine', { ate = f, ataque = 0.006, meio = 0 } = {}) => {
    const o = a.createOscillator(), g = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (meio) o.frequency.exponentialRampToValueAtTime(meio, t + d * 0.4);
    o.frequency.exponentialRampToValueAtTime(ate, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(saida); o.start(t); o.stop(t + d + 0.03);
  };
  const sopro = (t, d, v, f, { ate = f, q = 1, ataque = 0.01, tipo = 'bandpass' } = {}) => {
    const n = Math.ceil(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(), k = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; k.type = tipo; k.Q.value = q; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(ate, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(k).connect(g).connect(saida); s.start(t);
  };
  const batida = (f, t, d, v, tipo = 'triangle', cai = 0.55) => tom(f, t, d, v, tipo, { ate: f * cai, ataque: 0.003 });
  return { tom, sopro, batida, a, saida };
};
const VOLUME = {certo: 0.53, erro: 1.12, pagina: 0.48, fim: 0.55, bicho: 0.38};
const SONS = {
  pagina: ({ tom, sopro }, t) => { sopro(t, .03, .5, 5200); tom(1480, t + .04, .06, .2, 'square', { ate: 740 }); return .15; },
  certo: ({ tom, batida, sopro }, t) => { batida(240, t, .05, .6, 'square'); sopro(t + .05, .03, .7, 3000); [370, 554, 740].forEach((f, i) => { tom(f, t + .1 + i * .05, .4, .13, 'sawtooth'); tom(f * 1.006, t + .1 + i * .05, .4, .13, 'sawtooth'); }); return .7; },
  erro: ({ tom }, t) => { vezes(2, i => { tom(311, t + i * .2, .1, .2, 'square'); tom(233, t + .1 + i * .2, .1, .2, 'square'); }); return .5; },
  fim: ({ tom, batida }, t) => { [370, 554, 740, 554, 740, 1109, 740, 1109, 1480].forEach((f, i) => { tom(f, t + i * .085, i > 7 ? .9 : .14, .16, 'sawtooth'); if (i % 3 === 0) batida(120, t + i * .085, .12, .5); }); return 1.7; },
  bicho: ({ sopro, batida }, t) => { vezes(22, i => sopro(t + i * .028, .022, .5 * Math.sin(Math.PI * (i + 1) / 23), 5200 - i * 50, { q: 3, ataque: .003 })); vezes(2, i => { sopro(t + .85 + i * .22, .07, .6, 900, { ate: 3600, ataque: .05 }); batida(700, t + .92 + i * .22, .04, .7); sopro(t + .92 + i * .22, .03, .7, 4000); }); return 1.3; } 
};
function tocar(nome) {
  if (document.hidden || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
  try {
    a ||= new (window.AudioContext || window.webkitAudioContext)();
    if (a.state === 'suspended') a.resume();
    const g = a.createGain(); g.gain.value = VOLUME[nome]; g.connect(a.destination);
    SONS[nome](mesa(a, g), a.currentTime + 0.02);
  } catch { /* sem áudio, sem problema */ }
}
/** certo, erro, pagina ou fim. Dois sons no mesmo instante viram um só. */
export function som(nome) {
  if (!ligado || performance.now() - ultimo < 250) return;
  ultimo = performance.now(); tocar(nome);
}
let falou = 0;
export function vozDoBicho() {
  if (!voz || performance.now() - falou < 900) return;
  falou = performance.now(); tocar('bicho');
}
