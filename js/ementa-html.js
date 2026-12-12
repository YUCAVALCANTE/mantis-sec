// Monta o HTML da ementa. Sem acesso ao DOM: o mesmo código roda no navegador (troca de idioma)
// e em scripts/gerar-ementa.mjs, que grava a versão em português direto no index.html
// para o conteúdo existir antes do JavaScript (SEO e leitura sem JS).
(function (raiz) {
  'use strict';
  // Ícones dos mundos (traço 48x48)
var ICONES = {
    'ativo': '<rect x="8" y="10" width="32" height="28" rx="3"/><path d="M8 18h32M16 26h8M16 31h14"/>',
    'chave-cartao': '<rect x="6" y="12" width="36" height="24" rx="3"/><circle cx="17" cy="23" r="4"/><path d="M11 32c1-4 11-4 12 0M28 20h9M28 26h6"/>',
    'chave': '<circle cx="16" cy="24" r="7"/><path d="M23 24h19M36 24v6M41 24v4"/>',
    'rede': '<circle cx="24" cy="10" r="4"/><circle cx="10" cy="36" r="4"/><circle cx="38" cy="36" r="4"/><path d="M22 14 12 32M26 14l10 18M14 36h20"/>',
    'sinal': '<path d="M4 30h8l4-12 6 20 6-26 5 18h11"/>',
    'mensagem': '<path d="M6 12h36v22H20l-8 6v-6H6z"/><path d="M24 18v7M24 29v1"/>',
    'escudo': '<path d="M24 6 40 12v10c0 10-7 17-16 20C15 39 8 32 8 22V12z"/><path d="m17 23 5 5 9-10"/>',
    'olho': '<path d="M4 24c8-12 32-12 40 0-8 12-32 12-40 0z"/><circle cx="24" cy="24" r="6"/><path d="M8 40 40 8"/>',
    'pulso': '<circle cx="24" cy="24" r="17"/><path d="M24 14v10l7 5"/>',
    'cidade': '<path d="M6 40V22h8v18M14 40V12h10v28M24 40V18h8v22M32 40V26h10v14M4 40h40"/>'
  };

  raiz.MANTIS_HTML_EMENTA = function (ementa, idioma, abertos) {
    abertos = abertos || {};
    var r = idioma === 'en'
      ? { mundo: 'World', ato: 'Act', missao: 'Mission', dominio: 'Evidence of mastery' }
      : { mundo: 'Mundo', ato: 'Ato', missao: 'Missão', dominio: 'Evidência de domínio' };
    return ementa.map(function (m) {
      var t = m[idioma];
      return '\n        <li class="mundo" data-ato="' + m.ato + '" style="--i:' + (parseInt(m.n, 10) - 1) + '">' +
        '<details data-id="' + m.id + '"' + (abertos[m.id] ? ' open' : '') + '>' +
          '<summary>' +
            '<span class="m-num" aria-hidden="true">' + m.n + '</span>' +
            '<svg class="m-ico" viewBox="0 0 48 48" aria-hidden="true">' + ICONES[m.icone] + '</svg>' +
            '<span class="m-txt"><span class="sr">' + r.mundo + ' ' + m.n + ': </span>' +
              '<h3 class="m-nome">' + m.nome + '</h3>' +
              '<span class="m-comp">' + t.comp + '</span></span>' +
            '<span class="m-ato">' + r.ato + ' ' + m.ato + '</span>' +
            '<span class="m-abrir" aria-hidden="true">+</span>' +
          '</summary>' +
          '<div class="m-corpo">' +
            '<p><b>' + r.missao + '</b>' + t.missao + '</p>' +
            '<p><b>' + r.dominio + '</b>' + t.dominio + '</p>' +
          '</div>' +
        '</details></li>';
    }).join('') + '\n      ';
  };
})(typeof window !== 'undefined' ? window : globalThis);
