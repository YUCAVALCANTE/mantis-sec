// Mantis.sec: regras puras (sem tela), testadas no Node em testes/logica.test.mjs.
// Sorteio reproduzível, leitura de números, conferência de respostas, calibração das previsões, nível e XP.
// As regras das bancadas de segurança (permissões, controles, logs) ficam em js/jogo/regras-sec.js.

// ---------- sorteio reproduzível ----------
// mulberry32: a mesma semente gera sempre a mesma sequência (as simulações podem ser refeitas e testadas).
export function rng(semente = 1) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const soma = v => v.reduce((s, x) => s + x, 0);

export function fmt(x, casas = 1, lang = 'pt') {
  if (x == null || Number.isNaN(x)) return '—';
  const s = (Math.round(x * 10 ** casas) / 10 ** casas).toFixed(casas).replace(/\.0+$|(\.\d*?)0+$/, '$1');
  return lang === 'en' ? s : s.replace('.', ',');
}
// Lê um número digitado em PT ou EN ("12,5", "12.5", " 3 ")
export function lerNumero(txt) {
  const s = String(txt ?? '').trim().replace(/\s/g, '').replace(',', '.');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  return Number(s);
}


// Valor esperado de uma resposta numérica: fixo ({ valor }) ou proporção ({ parte, total }).
export function valorEsperado(resp) {
  if (resp.valor != null) return resp.valor;
  if (resp.parte != null && resp.total) return resp.parte / resp.total;
  return NaN;
}
// Confere um número digitado: tolerância absoluta (tol) em torno do esperado
export function conferirNumero(txt, resp) {
  const x = lerNumero(txt);
  if (x == null) return { ok: false, motivo: 'invalido' };
  const alvo = valorEsperado(resp);
  const tol = resp.tol ?? 0.05;
  if (Math.abs(x - alvo) <= tol + 1e-9) return { ok: true, x, alvo };
  const erro = (resp.erros || []).find(e => Math.abs(x - e.valor) <= (e.tol ?? tol) + 1e-9);
  return { ok: false, motivo: erro ? 'conhecido' : 'longe', erro, x, alvo };
}

// ---------- calibração das previsões ----------
// previsoes: lista de { conf: 1 | 2 | 3, certa: bool }. Devolve, por nível de certeza, quantas e quantas certas.
export function calibracao(previsoes) {
  const niveis = [1, 2, 3].map(conf => {
    const l = previsoes.filter(p => p.conf === conf);
    return { conf, total: l.length, certas: l.filter(p => p.certa).length };
  });
  const surpresas = previsoes.filter(p => p.conf === 3 && !p.certa).length;
  return { niveis, surpresas, total: previsoes.length };
}

// ---------- nível e XP (como no Sepia.lab e no Mole.sql) ----------
// 1 Reconhecer: concluiu, mas abriu algum exemplo resolvido; 2 Aplicar: sem exemplo; 3 Transferir: e resolveu a transferência sem exemplo.
export function nivel(reg, totalEtapas) {
  if (!reg || !reg.concluida) return 0;
  const etapas = Object.values(reg.etapas || {});
  if (etapas.length < totalEtapas) return 0;
  if (etapas.some(e => e.demo)) return 1;
  return reg.transf && !reg.transf.demo ? 3 : 2;
}
export function xp(reg) {
  if (!reg) return 0;
  return Object.keys(reg.etapas || {}).length * 10 + (reg.transf ? 20 : 0);
}

// ---------- probabilidade e modelos (mundos 05 a 08) ----------
// log Γ por Lanczos (para binomial, Poisson e beta com números grandes)
