// Mantis.sec · página inicial
// Idioma PT/EN, ajustes de brilho e movimento, ementa, revelação ao rolar e painel de eventos.
(function () {
  'use strict';

  var raiz = document.documentElement;
  var CHAVE_IDIOMA = 'code-fauna-idioma';           // mesma chave do hub: a escolha vale para a coleção
  var CHAVE_PREF = 'mantis-sec-preferencias';
  var idioma = 'pt';

  function ler(chave, padrao) { try { return localStorage.getItem(chave) || padrao; } catch (e) { return padrao; } }
  function gravar(chave, valor) { try { localStorage.setItem(chave, valor); } catch (e) {} }

  var movimentoSistema = window.matchMedia('(prefers-reduced-motion: reduce)');
  function semMovimento() { return movimentoSistema.matches || raiz.dataset.movimento === 'parado'; }

  /* ---------- Ementa ---------- */
  var lista = document.getElementById('lista-mundos');
  function desenharEmenta() {
    if (!lista || !window.MANTIS_EMENTA) return;
    var abertos = {};
    lista.querySelectorAll('details[open]').forEach(function (d) { abertos[d.dataset.id] = true; });
    lista.innerHTML = window.MANTIS_HTML_EMENTA(window.MANTIS_EMENTA, idioma, abertos);
    aplicarFiltro(filtroAtual);
  }

  var filtroAtual = 'todos';
  function aplicarFiltro(f) {
    filtroAtual = f;
    document.querySelectorAll('[data-filtro]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filtro === f)); });
    if (!lista) return;
    lista.querySelectorAll('.mundo').forEach(function (li) {
      li.hidden = !(f === 'todos' || li.dataset.ato === f);
    });
  }
  document.querySelectorAll('[data-filtro]').forEach(function (b) {
    b.addEventListener('click', function () { aplicarFiltro(b.dataset.filtro); });
  });

  /* ---------- Idioma ---------- */
  function definirIdioma(l) {
    idioma = l === 'en' ? 'en' : 'pt';
    raiz.lang = idioma === 'en' ? 'en' : 'pt-BR';
    document.querySelectorAll('[data-pt]').forEach(function (el) { el.textContent = el.getAttribute('data-' + idioma); });
    document.querySelectorAll('[data-aria-pt]').forEach(function (el) { el.setAttribute('aria-label', el.getAttribute('data-aria-' + idioma)); });
    document.querySelectorAll('[data-title-pt]').forEach(function (el) { el.title = el.getAttribute('data-title-' + idioma); });
    document.querySelectorAll('[data-set-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.setLang === idioma)); });
    gravar(CHAVE_IDIOMA, idioma);
    desenharEmenta();
    reiniciarPainel();
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { definirIdioma(b.dataset.setLang); });
  });

  /* ---------- Ajustes de acessibilidade ---------- */
  function preferencias() { try { return JSON.parse(ler(CHAVE_PREF, '{}')); } catch (e) { return {}; } }
  function sincronizarAjustes() {
    document.querySelector('[data-ajuste="brilho"]').setAttribute('aria-pressed', String(raiz.dataset.brilho === 'reduzido'));
    document.querySelector('[data-ajuste="movimento"]').setAttribute('aria-pressed', String(raiz.dataset.movimento === 'parado'));
  }
  document.querySelectorAll('[data-ajuste]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = preferencias();
      if (b.dataset.ajuste === 'brilho') {
        p.brilho = raiz.dataset.brilho === 'reduzido' ? 'normal' : 'reduzido';
        if (p.brilho === 'reduzido') raiz.dataset.brilho = 'reduzido'; else delete raiz.dataset.brilho;
      } else {
        p.movimento = raiz.dataset.movimento === 'parado' ? 'normal' : 'parado';
        if (p.movimento === 'parado') raiz.dataset.movimento = 'parado'; else delete raiz.dataset.movimento;
        reiniciarPainel();
      }
      gravar(CHAVE_PREF, JSON.stringify(p));
      sincronizarAjustes();
    });
  });

  /* ---------- Janelas da cidade ---------- */
  (function janelas() {
    var g = document.querySelector('.skyline .janelas');
    if (!g) return;
    var predios = document.querySelectorAll('.skyline rect');
    var cores = ['#77A83D', '#8C75B7', '#43AEB0', '#F3F0E6'];
    var semente = 7;
    function aleatorio() { semente = (semente * 16807) % 2147483647; return semente / 2147483647; }
    var html = '';
    predios.forEach(function (r) {
      var x = +r.getAttribute('x'), y = +r.getAttribute('y'), w = +r.getAttribute('width'), h = +r.getAttribute('height');
      for (var yy = y + 14; yy < y + h - 10; yy += 18) {
        for (var xx = x + 10; xx < x + w - 10; xx += 16) {
          if (aleatorio() < 0.22) {
            var c = cores[Math.floor(aleatorio() * cores.length)];
            var atraso = (aleatorio() * 9).toFixed(2);
            html += '<rect x="' + xx + '" y="' + yy + '" width="6" height="8" fill="' + c + '" style="animation-delay:-' + atraso + 's"/>';
          }
        }
      }
    });
    g.innerHTML = html;
  })();

  /* ---------- Painel de eventos ---------- */
  var painel = document.querySelector('.pe-linhas');
  var timer = null, passo = 0;
  var ROTULO = {
    pt: { info: 'INFO', nota: 'NOTA', ok: 'OK', alerta: 'ALERTA' },
    en: { info: 'INFO', nota: 'NOTE', ok: 'OK', alerta: 'ALERT' }
  };
  function linha(ev) {
    var li = document.createElement('li');
    li.className = 'pe-' + ev[1];
    li.innerHTML = '<time>' + ev[0] + '</time><b>' + ROTULO[idioma][ev[1]] + '</b><span></span>';
    li.querySelector('span').textContent = ev[2];
    return li;
  }
  function reiniciarPainel() {
    if (!painel || !window.MANTIS_EVENTOS) return;
    clearTimeout(timer);
    painel.innerHTML = '';
    var eventos = window.MANTIS_EVENTOS[idioma];
    if (semMovimento()) {
      eventos.slice(0, 4).forEach(function (ev) { painel.appendChild(linha(ev)); });
      return;
    }
    passo = 0;
    (function proximo() {
      var ev = eventos[passo % eventos.length];
      var li = linha(ev);
      li.classList.add('entrando');
      painel.appendChild(li);
      while (painel.children.length > 4) painel.removeChild(painel.firstChild);
      passo++;
      timer = setTimeout(proximo, 1900);
    })();
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) clearTimeout(timer); else reiniciarPainel();
  });

  /* ---------- Revelar ao rolar ---------- */
  var alvos = document.querySelectorAll('.revela:not(.visivel)');
  if ('IntersectionObserver' in window && !semMovimento()) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visivel'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    alvos.forEach(function (el, i) { el.style.setProperty('--i', el.style.getPropertyValue('--i') || (i % 5)); io.observe(el); });
  } else {
    alvos.forEach(function (el) { el.classList.add('visivel'); });
  }

  /* ---------- Linha da jornada acompanha a rolagem ---------- */
  var atos = document.querySelector('.atos');
  function progressoAtos() {
    if (!atos) return;
    var r = atos.getBoundingClientRect(), vh = window.innerHeight;
    var p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    atos.style.setProperty('--progresso', p.toFixed(3));
  }
  window.addEventListener('scroll', progressoAtos, { passive: true });
  window.addEventListener('resize', progressoAtos);

  /* ---------- Início ---------- */
  var urlLang = new URLSearchParams(location.search).get('lang');
  var salvo = ler(CHAVE_IDIOMA, null);
  var inicial = urlLang || salvo || ((navigator.language || 'pt').toLowerCase().indexOf('pt') === 0 ? 'pt' : 'en');
  sincronizarAjustes();
  definirIdioma(inicial);
  progressoAtos();
  movimentoSistema.addEventListener && movimentoSistema.addEventListener('change', reiniciarPainel);
})();
