// Testes das regras puras das bancadas (js/jogo/regras-sec.js), sem navegador: node testes/regras.test.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import * as R from '../js/jogo/regras-sec.js';

let n = 0;
const caso = (nome, fn) => { fn(); n++; console.log('✓', nome); };

caso('matriz: falta e sobra', () => {
  const r = R.conferirMatriz({ aluno: ['ver', 'editar'] }, { aluno: ['ver'], prof: ['lancar'] });
  assert.deepEqual(r.sobra, [{ papel: 'aluno', acao: 'editar' }]);
  assert.deepEqual(r.falta, [{ papel: 'prof', acao: 'lancar' }]);
  assert.equal(r.ok, false);
  assert.equal(R.conferirMatriz({ a: ['x'] }, { a: ['x'] }).ok, true);
});

caso('controles: exagero quebra trabalho, proporcional passa', () => {
  const def = { maximo: 2, ataques: [{ id: 'a1' }, { id: 'a2' }], tarefas: [{ id: 't1' }],
    controles: [{ id: 'c1', bloqueia: ['a1'] }, { id: 'c2', bloqueia: ['a2'] }, { id: 'c3', bloqueia: ['a1', 'a2'], quebra: ['t1'] }] };
  assert.deepEqual(R.simularControles(def, ['c3']).quebram, ['t1']);
  assert.deepEqual(R.simularControles(def, ['c1']).passam, ['a2']);
  assert.equal(R.simularControles(def, ['c1', 'c2', 'c3']).excesso, true);
  assert.equal(R.simularControles(def, ['c1', 'c2']).ok, true);
});

caso('marcar e ordenar', () => {
  const itens = [{ certo: true }, { certo: false }, { certo: true }];
  assert.equal(R.conferirMarcas(itens, [0, 2]).ok, true);
  assert.deepEqual(R.conferirMarcas(itens, [0, 1]).sobrou, [1]);
  assert.equal(R.conferirOrdem(['b', 'a'], ['a', 'b']).noLugar, 0);
  assert.equal(R.conferirOrdem(['a', 'b'], ['a', 'b']).ok, true);
});

caso('risco = chance × impacto', () => {
  assert.equal(R.nivelRisco(3, 3), 'alto');
  assert.equal(R.nivelRisco(1, 3), 'medio');
  assert.equal(R.nivelRisco(1, 1), 'baixo');
});

caso('SHA-256 igual ao do Node, efeito avalanche', () => {
  for (const s of ['', 'abc', 'senha123', 'Cidade Digital · ação', 'x'.repeat(200)]) {
    assert.equal(R.sha256(s), createHash('sha256').update(s, 'utf8').digest('hex'));
  }
  assert.ok(R.diferencaHex(R.sha256('senha123'), R.sha256('senha124')) > 40);
});

caso('cifra de brinquedo volta com a senha certa', () => {
  const c = R.cifrar('reuniao as 9', 'lumen');
  assert.notEqual(c, 'reuniao as 9');
  assert.equal(R.decifrar(c, 'lumen'), 'reuniao as 9');
  assert.notEqual(R.decifrar(c, 'outra'), 'reuniao as 9');
});

caso('conteúdo: bancadas de matriz e controles têm solução que passa nas regras', () => {
  for (const f of readdirSync(new URL('../conteudo/missoes/', import.meta.url))) {
    const d = JSON.parse(readFileSync(new URL(`../conteudo/missoes/${f}`, import.meta.url), 'utf8'));
    for (const et of d.etapas) {
      const b = et.bancada;
      if (b?.tipo === 'controles') assert.equal(R.simularControles(b, b.solucao).ok, true, f);
      if (b?.tipo === 'matriz') assert.equal(R.conferirMatriz(b.precisa, b.precisa).ok, true, f);
    }
  }
});

console.log(`\n${n} grupos de testes ok`);
