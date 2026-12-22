// Mantis.sec: as bancadas interativas das missões. Cada uma devolve { el, pronta() }:
// - pronta(): a meta da bancada foi cumprida (a tabela só serve para observar e já nasce pronta);
// - ctx.aoMeta() é chamado quando a meta é cumprida pela primeira vez; ctx.aoErro(detalhe) a cada tentativa errada.
// Tudo funciona com teclado e leitor de tela, com controles nativos (checkbox, rádio, botão) e retorno em texto.
// Os sistemas são fictícios: empresas, pessoas, endereços e chaves foram inventados para ensinar.
import { t, tx, L } from './i18n.js';
import { h, limpar, rico, tabelaDados, anunciar } from './ui.js';
import * as R from './regras-sec.js';

let serial = 0;
const novoId = p => `${p}${++serial}`;
export const seloSim = () => h('p', { class: 'selo-sim' }, h('span', { 'aria-hidden': 'true' }, '◇ '), L('Simulação: sistema fictício, nada aqui é real.', 'Simulation: a fictional system, nothing here is real.'));
const areaRetorno = () => h('div', { class: 'retorno-area', 'aria-live': 'polite' });
const botaoConferir = (aoClicar, rotulo) => h('button', { class: 'btn alt', type: 'button', 'data-conferir': '', onclick: aoClicar }, rotulo || t('conferir'));
const okMsg = txt => h('p', { class: 'ok' }, h('span', { 'aria-hidden': 'true' }, '✓ '), txt);

// =====================================================================
// 1. Tabela (só leitura): inventários, logs, listas de acesso
// =====================================================================
function tabela(def) {
  return { el: h('div', { class: 'bancada-tabela' }, tabelaDados(def)), pronta: () => true };
}

// =====================================================================
// 2. Classificar: cada item recebe uma categoria (rádios nativos)
// =====================================================================
function classificar(def, ctx) {
  const id = novoId('cl');
  let feita = false;
  const linhas = def.itens.map((it, i) => {
    const nome = `${id}-${i}`;
    const fb = h('p', { class: 'cl-fb', 'aria-live': 'polite' });
    const fs = h('fieldset', { class: 'cl-item' },
      h('legend', {}, rico(it.texto, 'span')),
      h('div', { class: 'cl-opcoes' }, def.categorias.map(c => h('label', { class: 'cl-op' },
        h('input', { type: 'radio', name: nome, value: c.id, 'data-certa': c.id === it.certa ? '1' : null }), h('span', {}, tx(c.texto))))),
      fb);
    return { it, fs, fb, nome };
  });
  const ret = areaRetorno();
  const conferir = botaoConferir(() => {
    let certas = 0, vazias = 0;
    linhas.forEach(({ it, fs, fb, nome }) => {
      const v = fs.querySelector(`input[name="${nome}"]:checked`)?.value;
      fs.classList.remove('certo', 'errado');
      fb.textContent = '';
      if (!v) { vazias++; return; }
      if (v === it.certa) { certas++; fs.classList.add('certo'); }
      else { fs.classList.add('errado'); fb.textContent = tx(it.fb) || L('Releia o que cada categoria quer dizer no caderno.', 'Reread what each category means in the notebook.'); }
    });
    const total = linhas.length;
    if (certas === total) {
      limpar(ret).append(okMsg(L(`Todas as ${total} certas.`, `All ${total} correct.`)));
      if (!feita) { feita = true; ctx.aoMeta(); }
    } else {
      limpar(ret).append(h('p', {}, vazias ? L(`${certas} de ${total} certas; faltam ${vazias} sem resposta.`, `${certas} of ${total} correct; ${vazias} still unanswered.`)
        : L(`${certas} de ${total} certas. As marcadas em vermelho têm uma explicação embaixo.`, `${certas} of ${total} correct. The ones marked in red have an explanation underneath.`)));
      ctx.aoErro?.(`classificar:${certas}/${total}`);
    }
  });
  return { el: h('div', { class: 'bancada-classificar' }, def.legenda ? rico(def.legenda, 'p', { class: 'small' }) : null, ...linhas.map(l => l.fs), h('div', { class: 'acoes esq' }, conferir), ret), pronta: () => feita };
}

// =====================================================================
// 3. Ordenar: prioridades, etapas de resposta, linha do tempo (botões subir/descer)
// =====================================================================
function ordenar(def, ctx) {
  let feita = false;
  let ordem = def.inicial ? [...def.inicial] : [...def.itens.map(i => i.id)];
  const porId = Object.fromEntries(def.itens.map(i => [i.id, i]));
  const lista = h('ol', { class: 'ord-lista' });
  const ret = areaRetorno();
  const mover = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= ordem.length) return;
    [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
    desenhar();
    const alvo = lista.children[j]?.querySelector(d < 0 ? '.ord-sobe' : '.ord-desce') || lista.children[j]?.querySelector('button');
    alvo?.focus();
    anunciar(L(`${tx(porId[ordem[j]].texto)}: posição ${j + 1} de ${ordem.length}`, `${tx(porId[ordem[j]].texto)}: position ${j + 1} of ${ordem.length}`));
  };
  function desenhar() {
    limpar(lista).append(...ordem.map((id, i) => {
      const it = porId[id];
      return h('li', { class: 'ord-item', 'data-id': id },
        h('span', { class: 'ord-pos', 'aria-hidden': 'true' }, String(i + 1).padStart(2, '0')),
        h('span', { class: 'ord-texto' }, rico(it.texto, 'b'), it.detalhe ? rico(it.detalhe, 'small') : null),
        h('span', { class: 'ord-botoes' },
          h('button', { class: 'botao-icone ord-sobe', type: 'button', disabled: i === 0, 'aria-label': L(`Subir: ${tx(it.texto)}`, `Move up: ${tx(it.texto)}`), onclick: () => mover(i, -1) }, '↑'),
          h('button', { class: 'botao-icone ord-desce', type: 'button', disabled: i === ordem.length - 1, 'aria-label': L(`Descer: ${tx(it.texto)}`, `Move down: ${tx(it.texto)}`), onclick: () => mover(i, 1) }, '↓')));
    }));
  }
  desenhar();
  const conferir = botaoConferir(() => {
    const r = R.conferirOrdem(ordem, def.ordem);
    [...lista.children].forEach((li, i) => { li.classList.toggle('certo', def.ordem[i] === ordem[i]); li.classList.toggle('errado', def.ordem[i] !== ordem[i]); });
    if (r.ok) {
      limpar(ret).append(okMsg(def.fbOk ? tx(def.fbOk) : L('Ordem certa.', 'Right order.')));
      if (!feita) { feita = true; ctx.aoMeta(); }
    } else {
      limpar(ret).append(h('p', {}, L(`${r.noLugar} de ${r.total} no lugar certo.`, `${r.noLugar} of ${r.total} in the right place.`), def.dica ? h('br') : null, def.dica ? tx(def.dica) : null));
      ctx.aoErro?.(`ordenar:${r.noLugar}/${r.total}`);
    }
  });
  return { el: h('div', { class: 'bancada-ordenar' }, def.legenda ? rico(def.legenda, 'p', { class: 'small' }) : null,
    h('p', { class: 'ord-eixo' }, h('span', {}, tx(def.topo || { pt: 'Primeiro', en: 'First' })), h('span', { 'aria-hidden': 'true' }, ' ⟶ '), h('span', {}, tx(def.fim || { pt: 'Por último', en: 'Last' }))),
    lista, h('div', { class: 'acoes esq' }, conferir), ret), pronta: () => feita, ordem: () => [...ordem] };
}

// =====================================================================
// 4. Matriz de permissões: papéis × ações. Meta: cada tarefa funciona e nada sobra (menor privilégio).
// =====================================================================
function matriz(def, ctx) {
  let feita = false;
  const id = novoId('mx');
  const concedido = Object.fromEntries(def.papeis.map(p => [p.id, [...(def.inicial?.[p.id] || [])]]));
  const nomePapel = Object.fromEntries(def.papeis.map(p => [p.id, tx(p.nome)]));
  const nomeAcao = Object.fromEntries(def.acoes.map(a => [a.id, tx(a.texto)]));
  const ret = areaRetorno();
  const tab = h('table', { class: 'tab-dados tab-matriz' },
    h('caption', {}, tx(def.legendaTabela || { pt: 'Quem pode fazer o quê', en: 'Who can do what' })),
    h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, L('Ação', 'Action')), def.papeis.map(p => h('th', { scope: 'col' }, tx(p.nome))))),
    h('tbody', {}, def.acoes.map(a => h('tr', { class: a.sensivel ? 'sensivel' : null },
      h('th', { scope: 'row' }, tx(a.texto), a.sensivel ? h('span', { class: 'tag-sensivel' }, L(' · sensível', ' · sensitive')) : null),
      def.papeis.map(p => h('td', { class: 'mx-cel' }, h('input', {
        type: 'checkbox', id: `${id}-${p.id}-${a.id}`, 'data-papel': p.id, 'data-acao': a.id, checked: concedido[p.id].includes(a.id),
        'aria-label': `${tx(p.nome)}: ${tx(a.texto)}`,
        onchange: e => {
          const l = concedido[p.id];
          if (e.target.checked && !l.includes(a.id)) l.push(a.id);
          if (!e.target.checked) concedido[p.id] = l.filter(x => x !== a.id);
        },
      })))))));
  const conferir = botaoConferir(() => {
    const r = R.conferirMatriz(concedido, def.precisa);
    tab.querySelectorAll('input').forEach(i => {
      const p = i.dataset.papel, a = i.dataset.acao;
      i.closest('td').classList.toggle('falta', r.falta.some(x => x.papel === p && x.acao === a));
      i.closest('td').classList.toggle('sobra', r.sobra.some(x => x.papel === p && x.acao === a));
    });
    if (r.ok) {
      limpar(ret).append(okMsg(def.fbOk ? tx(def.fbOk) : L('Cada perfil faz o próprio trabalho e nada além disso.', 'Each role does its own job and nothing more.')));
      if (!feita) { feita = true; ctx.aoMeta(); }
      return;
    }
    const itens = [
      ...r.falta.map(x => h('li', { class: 'falta' }, h('span', { 'aria-hidden': 'true' }, '⚠ '), L(`Tarefa quebrada: ${nomePapel[x.papel]} precisa de “${nomeAcao[x.acao]}”.`, `Broken task: ${nomePapel[x.papel]} needs “${nomeAcao[x.acao]}”.`))),
      ...(def.mostrarSobra === false ? [] : r.sobra.map(x => h('li', { class: 'sobra' }, h('span', { 'aria-hidden': 'true' }, '◆ '), L(`Acesso sobrando: ${nomePapel[x.papel]} pode “${nomeAcao[x.acao]}” sem precisar.`, `Extra access: ${nomePapel[x.papel]} can “${nomeAcao[x.acao]}” without needing to.`)))),
    ];
    limpar(ret).append(h('p', {}, L(`${r.falta.length} tarefa(s) quebrada(s) e ${r.sobra.length} acesso(s) sobrando.`, `${r.falta.length} broken task(s) and ${r.sobra.length} extra access(es).`)), h('ul', { class: 'lista-alertas' }, itens));
    ctx.aoErro?.(`matriz:falta${r.falta.length}:sobra${r.sobra.length}`);
  });
  const tarefas = def.tarefas ? h('ul', { class: 'mx-tarefas' }, def.tarefas.map(tf => h('li', {}, h('b', {}, nomePapel[tf.papel]), ': ', rico(tf.texto, 'span')))) : null;
  return { el: h('div', { class: 'bancada-matriz' }, seloSim(), tarefas, h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': L('Matriz de permissões', 'Permission matrix') }, tab), h('div', { class: 'acoes esq' }, conferir), ret), pronta: () => feita };
}

// =====================================================================
// 5. Marcar: escolher as linhas certas (logs suspeitos, sinais numa mensagem, campos desnecessários)
// =====================================================================
function marcar(def, ctx) {
  let feita = false;
  const id = novoId('mk');
  const ret = areaRetorno();
  const caixas = def.itens.map((it, i) => h('input', { type: 'checkbox', id: `${id}-${i}`, 'data-certo': it.certo ? '1' : null }));
  let corpo;
  if (def.estilo === 'logs') {
    corpo = h('div', { class: 'tab-rolagem', tabindex: '0', role: 'region', 'aria-label': tx(def.legendaTabela || { pt: 'Registros', en: 'Log' }) },
      h('table', { class: 'tab-dados tab-logs' },
        h('caption', {}, tx(def.legendaTabela || { pt: 'Registros', en: 'Log' })),
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, L('Marcar', 'Flag')), def.colunas.map(c => h('th', { scope: 'col' }, tx(c))))),
        h('tbody', {}, def.itens.map((it, i) => h('tr', { class: `nivel-${it.nivel || 'info'}` },
          h('td', {}, h('label', { class: 'mk-rotulo', for: caixas[i].id }, caixas[i], h('span', { class: 'visualmente-oculto' }, L(`Linha ${i + 1}`, `Row ${i + 1}`)))),
          it.celulas.map(c => h('td', {}, tx(c))))))));
  } else if (def.estilo === 'mensagem') {
    corpo = h('div', { class: 'mk-mensagem' },
      h('dl', { class: 'mk-cab' }, (def.cabecalho || []).map(([k, v]) => h('div', {}, h('dt', {}, tx(k)), h('dd', {}, tx(v))))),
      h('ul', { class: 'mk-trechos' }, def.itens.map((it, i) => h('li', {}, h('label', { for: caixas[i].id }, caixas[i], rico(it.texto, 'span'))))));
  } else {
    corpo = h('ul', { class: `mk-lista mk-${def.estilo || 'lista'}` }, def.itens.map((it, i) => h('li', {},
      h('label', { for: caixas[i].id }, caixas[i], h('span', {}, rico(it.texto, 'b'), it.detalhe ? rico(it.detalhe, 'small') : null)))));
  }
  const conferir = botaoConferir(() => {
    const marcados = caixas.map((c, i) => c.checked ? i : -1).filter(i => i >= 0);
    const r = R.conferirMarcas(def.itens, marcados);
    caixas.forEach((c, i) => {
      const alvo = c.closest('tr, li');
      alvo.classList.toggle('certo', c.checked && !!def.itens[i].certo);
      alvo.classList.toggle('errado', r.sobrou.includes(i));
    });
    if (r.ok) {
      limpar(ret).append(okMsg(def.fbOk ? tx(def.fbOk) : L(`Isso: são ${r.certos}.`, `Yes: there are ${r.certos}.`)));
      if (!feita) { feita = true; ctx.aoMeta(); }
      return;
    }
    const explic = r.sobrou.map(i => def.itens[i].fb).filter(Boolean).slice(0, 2).map(fb => h('li', {}, tx(fb)));
    limpar(ret).append(h('p', {},
      r.faltou.length ? L(`Ainda falta marcar ${r.faltou.length}.`, `${r.faltou.length} still to flag.`) : '',
      r.faltou.length && r.sobrou.length ? ' ' : '',
      r.sobrou.length ? L(`${r.sobrou.length} marcada(s) sem motivo (em vermelho).`, `${r.sobrou.length} flagged without reason (in red).`) : ''),
    explic.length ? h('ul', { class: 'lista-alertas' }, explic) : null);
    ctx.aoErro?.(`marcar:falta${r.faltou.length}:sobra${r.sobrou.length}`);
  });
  return { el: h('div', { class: `bancada-marcar marcar-${def.estilo || 'lista'}` }, seloSim(), def.legenda ? rico(def.legenda, 'p', { class: 'small' }) : null, corpo, h('div', { class: 'acoes esq' }, conferir), ret), pronta: () => feita };
}

// =====================================================================
// 6. Controles proporcionais: ligar defesas até bloquear todo ataque sem quebrar o trabalho legítimo
// =====================================================================
function controles(def, ctx) {
  let feita = false;
  const id = novoId('ct');
  const ret = areaRetorno();
  const caixas = def.controles.map(c => h('input', { type: 'checkbox', id: `${id}-${c.id}`, value: c.id }));
  const nomeAtaque = Object.fromEntries(def.ataques.map(a => [a.id, tx(a.texto)]));
  const nomeTarefa = Object.fromEntries(def.tarefas.map(x => [x.id, tx(x.texto)]));
  const painel = h('div', { class: 'ct-painel' });
  const simular = botaoConferir(() => {
    const escolhidos = caixas.filter(c => c.checked).map(c => c.value);
    const r = R.simularControles(def, escolhidos);
    limpar(painel).append(
      h('div', { class: 'ct-col' }, h('h3', {}, L('Ataques simulados', 'Simulated attacks')),
        h('ul', {}, def.ataques.map(a => { const passa = r.passam.includes(a.id); return h('li', { class: passa ? 'errado' : 'certo' }, h('span', { 'aria-hidden': 'true' }, passa ? '✗ ' : '✓ '), nomeAtaque[a.id], h('small', {}, passa ? L(' · passou', ' · got through') : L(' · bloqueado', ' · blocked'))); }))),
      h('div', { class: 'ct-col' }, h('h3', {}, L('Trabalho legítimo', 'Legitimate work')),
        h('ul', {}, def.tarefas.map(x => { const q = r.quebram.includes(x.id); return h('li', { class: q ? 'errado' : 'certo' }, h('span', { 'aria-hidden': 'true' }, q ? '✗ ' : '✓ '), nomeTarefa[x.id], h('small', {}, q ? L(' · quebrou', ' · broken') : L(' · funciona', ' · works'))); }))));
    if (r.ok) {
      limpar(ret).append(okMsg(def.fbOk ? tx(def.fbOk) : L('Todo ataque bloqueado e nenhum trabalho quebrado: controle proporcional.', 'Every attack blocked and no work broken: a proportional control.')));
      if (!feita) { feita = true; ctx.aoMeta(); }
      return;
    }
    const partes = [];
    if (r.passam.length) partes.push(L(`${r.passam.length} ataque(s) ainda passa(m).`, `${r.passam.length} attack(s) still get through.`));
    if (r.quebram.length) partes.push(L(`${r.quebram.length} tarefa(s) legítima(s) quebrou(aram): defesa exagerada também é falha.`, `${r.quebram.length} legitimate task(s) broke: an over-the-top defence is a failure too.`));
    if (r.excesso) partes.push(L(`Use no máximo ${def.maximo} controles: cada um custa manutenção.`, `Use at most ${def.maximo} controls: each one costs upkeep.`));
    limpar(ret).append(h('p', {}, partes.join(' ')));
    ctx.aoErro?.(`controles:passam${r.passam.length}:quebram${r.quebram.length}${r.excesso ? ':excesso' : ''}`);
  }, L('Simular', 'Simulate'));
  return {
    el: h('div', { class: 'bancada-controles' }, seloSim(),
      def.legenda ? rico(def.legenda, 'p', { class: 'small' }) : null,
      h('fieldset', { class: 'ct-lista' }, h('legend', {}, L('Controles disponíveis', 'Available controls') + (def.maximo ? L(` (até ${def.maximo})`, ` (up to ${def.maximo})`) : '')),
        def.controles.map((c, i) => h('label', { class: 'ct-op', for: caixas[i].id }, caixas[i], h('span', {}, rico(c.texto, 'b'), c.detalhe ? rico(c.detalhe, 'small') : null)))),
      h('div', { class: 'acoes esq' }, simular), painel, ret),
    pronta: () => feita,
  };
}

// =====================================================================
// 7. Hash e cifra: digitar, ver o resumo mudar inteiro com uma letra e comparar com uma cifra que volta
// =====================================================================
function hash(def, ctx) {
  let feita = false;
  const id = novoId('hs');
  let anterior = null, comparou = false, decifrou = false;
  const entrada = h('input', { id: `${id}-t`, type: 'text', class: 'campo-texto', value: tx(def.texto) || 'senha-de-teste', autocomplete: 'off', spellcheck: 'false' });
  const saidaHash = h('output', { class: 'hs-saida mono', for: entrada.id });
  const avalanche = h('p', { class: 'hs-aval', 'aria-live': 'polite' });
  const senha = h('input', { id: `${id}-s`, type: 'text', class: 'campo-texto', value: tx(def.senha) || 'LUA', autocomplete: 'off', spellcheck: 'false' });
  const saidaCifra = h('output', { class: 'hs-saida mono' });
  const saidaVolta = h('output', { class: 'hs-saida mono' });
  const ret = areaRetorno();
  const checar = () => {
    if (feita || !comparou || (def.cifra !== false && !decifrou)) return;
    feita = true;
    limpar(ret).append(okMsg(def.fbOk ? tx(def.fbOk) : L('Viu as duas coisas: a cifra volta com a senha; o hash não volta, só se compara.', 'You saw both: the cipher comes back with the key; the hash does not come back, it is only compared.')));
    ctx.aoMeta();
  };
  const calcular = h('button', { class: 'btn alt', type: 'button', 'data-hash': '', onclick: () => {
    const novo = R.sha256(entrada.value);
    saidaHash.textContent = novo;
    if (anterior && anterior.texto !== entrada.value) {
      const d = R.diferencaHex(anterior.h, novo);
      avalanche.textContent = L(`Você mudou o texto e ${d} dos 64 caracteres do resumo mudaram.`, `You changed the text and ${d} of the 64 characters in the digest changed.`);
      comparou = true;
    } else if (anterior) avalanche.textContent = L('Mesmo texto, mesmo resumo. Sempre. Agora mude uma letra só e calcule de novo.', 'Same text, same digest. Always. Now change a single letter and calculate again.');
    else avalanche.textContent = L('Agora mude uma letra só e calcule de novo.', 'Now change a single letter and calculate again.');
    anterior = { texto: entrada.value, h: novo };
    checar();
  } }, L('Calcular o hash', 'Compute the hash'));
  const cifrar = h('button', { class: 'btn alt', type: 'button', 'data-cifrar': '', onclick: () => {
    saidaCifra.textContent = R.cifrar(entrada.value, senha.value);
    saidaVolta.textContent = '';
  } }, L('Cifrar', 'Encrypt'));
  const voltar = h('button', { class: 'btn alt', type: 'button', 'data-decifrar': '', onclick: () => {
    if (!saidaCifra.textContent) { saidaVolta.textContent = L('Cifre primeiro.', 'Encrypt first.'); return; }
    saidaVolta.textContent = R.decifrar(saidaCifra.textContent, senha.value);
    decifrou = true;
    checar();
  } }, L('Decifrar com a senha', 'Decrypt with the key'));
  const blocoCifra = def.cifra === false ? null : h('section', { class: 'hs-bloco' },
    h('h3', {}, L('Cifra (volta com a senha)', 'Cipher (comes back with the key)')),
    h('p', { class: 'campo' }, h('label', { for: senha.id }, L('Senha da cifra', 'Cipher key')), senha),
    h('div', { class: 'acoes esq' }, cifrar, voltar),
    h('p', { class: 'small' }, L('Cifrado: ', 'Encrypted: '), saidaCifra), h('p', { class: 'small' }, L('De volta: ', 'Back again: '), saidaVolta),
    h('p', { class: 'small nota' }, L('Cifra de brinquedo, só para ver a ideia. Sistemas reais usam algoritmos testados, como AES.', 'A toy cipher, just to see the idea. Real systems use tested algorithms such as AES.')));
  return {
    el: h('div', { class: 'bancada-hash' }, seloSim(),
      h('p', { class: 'campo' }, h('label', { for: entrada.id }, L('Texto', 'Text')), entrada),
      h('section', { class: 'hs-bloco' }, h('h3', {}, L('Hash SHA-256 (não volta)', 'SHA-256 hash (does not come back)')), h('div', { class: 'acoes esq' }, calcular), saidaHash, avalanche),
      blocoCifra, ret),
    pronta: () => feita,
  };
}

const TIPOS = { tabela, classificar, ordenar, matriz, marcar, controles, hash };
export const tiposBancada = Object.keys(TIPOS);

export function criarBancada(def, ctx = {}) {
  const fn = TIPOS[def.tipo];
  if (!fn) throw new Error(`bancada desconhecida: ${def.tipo}`);
  const b = fn(def, { aoMeta: () => {}, ...ctx });
  b.el.classList.add('bancada-corpo');
  return b;
}
