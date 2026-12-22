// Mantis.sec: regras puras das bancadas de segurança (sem tela), testadas no Node em testes/regras.test.mjs.
// Tudo opera sobre sistemas fictícios descritos no conteúdo: nada aqui toca rede, conta ou serviço real.

// ---------- permissões (matriz papéis × ações) ----------
// concedido e precisa: { papel: [ações] }. Devolve o que quebra (falta) e o que sobra (excesso).
export function conferirMatriz(concedido, precisa) {
  const falta = [], sobra = [];
  const papeis = new Set([...Object.keys(concedido || {}), ...Object.keys(precisa || {})]);
  for (const p of papeis) {
    const tem = new Set(concedido?.[p] || []), quer = new Set(precisa?.[p] || []);
    for (const a of quer) if (!tem.has(a)) falta.push({ papel: p, acao: a });
    for (const a of tem) if (!quer.has(a)) sobra.push({ papel: p, acao: a });
  }
  return { falta, sobra, ok: !falta.length && !sobra.length };
}

// ---------- controles proporcionais ----------
// controles: [{ id, bloqueia: [ataques], quebra: [tarefas] }]; escolhidos: [ids].
// Devolve quais ataques passam e quais tarefas legítimas quebram com essa combinação.
export function simularControles(def, escolhidos) {
  const ativos = def.controles.filter(c => escolhidos.includes(c.id));
  const bloqueados = new Set(ativos.flatMap(c => c.bloqueia || []));
  const quebradas = new Set(ativos.flatMap(c => c.quebra || []));
  const passam = def.ataques.filter(a => !bloqueados.has(a.id)).map(a => a.id);
  const quebram = def.tarefas.filter(t => quebradas.has(t.id)).map(t => t.id);
  const excesso = def.maximo != null && ativos.length > def.maximo;
  return { passam, quebram, excesso, ok: !passam.length && !quebram.length && !excesso };
}

// ---------- marcar (logs, mensagens, campos) ----------
export function conferirMarcas(itens, marcados) {
  const sel = new Set(marcados);
  const faltou = [], sobrou = [];
  itens.forEach((it, i) => {
    if (it.certo && !sel.has(i)) faltou.push(i);
    if (!it.certo && sel.has(i)) sobrou.push(i);
  });
  return { faltou, sobrou, ok: !faltou.length && !sobrou.length, certos: itens.filter(i => i.certo).length };
}

// ---------- ordenar ----------
export function conferirOrdem(atual, correta) {
  const noLugar = atual.filter((id, i) => correta[i] === id).length;
  return { noLugar, total: correta.length, ok: noLugar === correta.length };
}

// ---------- riscos (probabilidade × impacto) ----------
export const nivelRisco = (prob, impacto) => {
  const n = prob * impacto;
  return n >= 6 ? 'alto' : n >= 3 ? 'medio' : 'baixo';
};

// ---------- hash e cifra (para ver a diferença, não para proteger nada) ----------
// SHA-256 em JS puro: funciona igual em qualquer navegador e no Node, sem depender de contexto seguro.
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
export function sha256(texto) {
  const bytes = new TextEncoder().encode(String(texto));
  const len = bytes.length, total = ((len + 9 + 63) >> 6) << 6;
  const m = new Uint8Array(total);
  m.set(bytes); m[len] = 0x80;
  const bits = len * 8;
  const dv = new DataView(m.buffer);
  dv.setUint32(total - 4, bits >>> 0); dv.setUint32(total - 8, Math.floor(bits / 2 ** 32));
  const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const W = new Uint32Array(64);
  const rot = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < total; o += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rot(W[i - 15], 7) ^ rot(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rot(W[i - 2], 17) ^ rot(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (hh + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) >>> 0;
      const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += hh;
  }
  return [...H].map(x => x.toString(16).padStart(8, '0')).join('');
}
// Quantos caracteres mudaram entre dois resumos (efeito avalanche)
export const diferencaHex = (a, b) => [...a].filter((c, i) => c !== b[i]).length;

// Cifra de brinquedo (deslocamento por senha): reversível com a senha. Serve só para mostrar a ideia de "volta".
const ALFA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function desloc(texto, senha, sinal) {
  const ks = [...String(senha).toUpperCase()].filter(c => ALFA.includes(c)).map(c => ALFA.indexOf(c));
  if (!ks.length) return texto;
  let j = 0;
  return [...String(texto)].map(ch => {
    const up = ch.toUpperCase(), i = ALFA.indexOf(up);
    if (i < 0) return ch;
    const n = ALFA[(i + sinal * ks[j++ % ks.length] + 26 * 4) % 26];
    return ch === up ? n : n.toLowerCase();
  }).join('');
}
export const cifrar = (texto, senha) => desloc(texto, senha, 1);
export const decifrar = (texto, senha) => desloc(texto, senha, -1);
