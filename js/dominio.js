/* Mapa de Domínio: autoavaliação opcional assunto por assunto integrada ao motor do ciclo */
(function () {
  'use strict';
  var M = window.MAPA, E = window.MOTOR, A = window.APP;
  if (!A || !E || !M) return;

  var ACENTOS = new RegExp('[' + String.fromCharCode(0x300) + '-' + String.fromCharCode(0x36f) + ']', 'g');
  function norm(t) { return String(t || '').normalize('NFD').replace(ACENTOS, '').toLowerCase(); }
  var celular = window.matchMedia('(max-width: 760px)');

  var filtro = 'todos';
  var busca = '';
  var abertas = {};

  var FILTROS = [
    ['todos', 'Todos'],
    ['3', '🔴 Dificuldades'],
    ['2', '🟡 Médios'],
    ['1', '🟢 Dominados'],
    ['0', 'Não avaliados']
  ];

  function nomeNivel(n) { return (M.niveis && M.niveis[n]) || (n === 1 ? 'Base TRI' : n === 2 ? 'Núcleo' : 'Alavancador 780+'); }
  function clsNivel(n) { return n === 1 ? 'base' : n === 2 ? 'nucleo' : 'elite'; }

  function passa(s, m, a, ignorarFiltro) {
    if (busca && norm(a.nome + ' ' + m.nome + ' ' + a.id).indexOf(norm(busca)) < 0) return false;
    if (ignorarFiltro || filtro === 'todos') return true;
    return String(E.dominioAssunto(s, a.id)) === filtro;
  }

  function temFiltro() { return !!busca || filtro !== 'todos'; }

  function materiaAberta(s, m) {
    if (abertas.hasOwnProperty(m.id)) return abertas[m.id];
    if (!celular.matches) return true;
    return m.assuntos.some(function (a) { return E.dominioAssunto(s, a.id) > 0; });
  }

  function maioriaAberta(s) {
    var mats = E.materiasAtivas(s);
    if (!mats.length) return true;
    var ab = mats.filter(function (m) { return materiaAberta(s, m); }).length;
    return ab * 2 >= mats.length;
  }

  function htmlResumo(s) {
    var r = E.resumoDominio(s);
    var pct = r.total ? Math.round(100 * r.avaliados / r.total) : 0;
    return '<div class="dom-resumo-top"><div><b>' + r.avaliados + ' de ' + r.total + '</b> assuntos avaliados</div>' +
      '<div class="dom-conts">' +
      '<span class="tag dom-dif">🔴 ' + r.dificuldade + ' dif</span>' +
      '<span class="tag dom-med">🟡 ' + r.medio + ' médio</span>' +
      '<span class="tag dom-ok">🟢 ' + r.domino + ' dom</span>' +
      '</div></div>' +
      '<div class="barra" style="margin-top:10px;--c:var(--verde)"><i style="width:' + pct + '%"></i></div>';
  }

  function htmlChips(s) {
    var r = E.resumoDominio(s);
    var conts = { todos: 0, '3': 0, '2': 0, '1': 0, '0': 0 };
    E.materiasAtivas(s).forEach(function (m) {
      m.assuntos.forEach(function (a) {
        if (!passa(s, m, a, true)) return;
        conts.todos++;
        conts[String(E.dominioAssunto(s, a.id))]++;
      });
    });
    var h = FILTROS.map(function (f) {
      return '<button type="button" class="m2-chip" data-dom-filtro="' + f[0] + '" aria-pressed="' + (filtro === f[0]) + '">' + f[1] + ' <small>' + conts[f[0]] + '</small></button>';
    }).join('');
    if (temFiltro()) h += '<button type="button" class="m2-chip leg" data-dom-limpar-filtro="1">✕ Limpar busca</button>';
    else h += '<button type="button" class="m2-chip leg" data-dom-toggle-all="1">' + (maioriaAberta(s) ? '↕ Recolher todas' : '↕ Expandir todas') + '</button>';
    if (r.avaliados > 0) h += '<button type="button" class="m2-chip leg" data-dom-reset="1">Limpar tudo</button>';
    return h;
  }

  function htmlSelosItem(s, a, dom) {
    var v = s.ciclo.volta;
    var n = a.nivel || a.trilha || 1;
    var out = '<span class="tag ' + clsNivel(n) + '">' + A.esc(nomeNivel(n)) + '</span>';
    if (a.notaInc) out += ' <span class="tag inc">' + (a.notaInc >= 9 ? '🔥 ' : '📊 ') + a.notaInc + '/10</span>';
    if (s.ciclo.pulados.indexOf(a.id) >= 0) out += ' <span class="tag pulo">⏭ pulado</span>';
    else if (E.feita(s, a.id)) out += ' <span class="tag ok">✓ ' + E.marcaFeita(s.missoes[a.id]) + '</span>';
    else if (v && v.itens.indexOf(a.id) >= 0) out += ' <span class="tag re">nesta volta</span>';
    if (dom === 1 && E.pendente(s, a.id) && a.pub && s.ciclo.adiantados.indexOf(a.id) < 0) {
      out += ' <button type="button" class="linkbtn dom-pular" data-dom-pular="' + a.id + '">Pular com 2 questões</button>';
    }
    return out;
  }

  function htmlSeg(id, dom) {
    return '<div class="dom-seg" role="group" aria-label="Nível de domínio">' +
      [[1, 'Domino'], [2, 'Médio'], [3, 'Dificuldade']].map(function (op) {
        var on = dom === op[0];
        return '<button type="button" class="' + (on ? 'on dom-' + op[0] : '') + '" data-dom-set="' + id + '" data-v="' + op[0] + '" aria-pressed="' + on + '">' + op[1] + '</button>';
      }).join('') +
      '</div>';
  }

  function resumoMateriaTxt(s, m, qtdVisivel) {
    var tot = m.assuntos.length, av = 0, dif = 0, dom = 0;
    m.assuntos.forEach(function (a) {
      var d = E.dominioAssunto(s, a.id);
      if (d) av++;
      if (d === 3) dif++;
      if (d === 1) dom++;
    });
    if (temFiltro()) return qtdVisivel + ' de ' + tot + ' assuntos';
    var partes = [av + '/' + tot + ' avaliados'];
    if (dif) partes.push(dif + ' dif');
    if (dom) partes.push(dom + ' dom');
    return partes.join(' · ');
  }

  function htmlItem(s, a) {
    var dom = E.dominioAssunto(s, a.id);
    return '<div class="dom-it" data-dom-row="' + a.id + '">' +
      '<div class="dom-info"><a class="dom-nome" href="#/missao/' + a.id + '">' + A.esc(a.nome) + '</a>' +
      '<div class="dom-meta" data-dom-meta="' + a.id + '">' + htmlSelosItem(s, a, dom) + '</div></div>' +
      htmlSeg(a.id, dom) +
      '</div>';
  }

  function htmlLista(s) {
    var filtrando = temFiltro(), out = '';
    M.areas.forEach(function (ar) {
      var cards = '';
      E.materiasAtivas(s).filter(function (m) { return m.area === ar.id; }).forEach(function (m) {
        var its = m.assuntos.filter(function (a) { return passa(s, m, a, false); });
        if (!its.length) return;
        var tot = m.assuntos.length;
        var av = m.assuntos.filter(function (a) { return E.dominioAssunto(s, a.id) > 0; }).length;
        var aberta = filtrando ? true : materiaAberta(s, m);
        cards += '<details class="card m2-mat dom-mat" data-dom-mat="' + m.id + '" style="--c:' + ar.cor + '"' + (aberta ? ' open' : '') + '>' +
          '<summary><span class="m2-anel" data-dom-anel="' + m.id + '" style="--p:' + Math.round(100 * av / tot) + '"><span>' + av + '/' + tot + '</span></span>' +
          '<h3>' + A.esc(m.nome) + '<small data-dom-sub="' + m.id + '">' + resumoMateriaTxt(s, m, its.length) + '</small></h3><span class="m2-seta" aria-hidden="true">▾</span></summary>' +
          '<div class="dom-bar-mat"><span>Marcar matéria:</span>' +
          '<div class="dom-mat-bts">' +
          '<button type="button" class="btn peq sec2" data-dom-mset="' + m.id + '" data-v="1">Domino</button>' +
          '<button type="button" class="btn peq sec2" data-dom-mset="' + m.id + '" data-v="2">Médio</button>' +
          '<button type="button" class="btn peq sec2" data-dom-mset="' + m.id + '" data-v="3">Dificuldade</button>' +
          '<button type="button" class="linkbtn" data-dom-mset="' + m.id + '" data-v="0">Limpar</button>' +
          '</div></div>' +
          '<div class="m2-lista">' + its.map(function (a) { return htmlItem(s, a); }).join('') + '</div></details>';
      });
      if (cards) out += '<section class="sec area-sec m2-area" id="dom-' + ar.id + '" style="--c:' + ar.cor + '"><h2><i></i>' + A.esc(ar.nome) + '</h2><div class="grid g2 dom-grid">' + cards + '</div></section>';
    });
    return out || '<div class="card vazio"><p class="mute">Nenhum assunto encontrado com esses filtros.</p><button type="button" class="btn sec2" data-dom-limpar-filtro="1">Limpar busca</button></div>';
  }

  function pintar(s) {
    var boxRes = document.getElementById('domResumo');
    if (boxRes) boxRes.innerHTML = htmlResumo(s);
    var ch = document.getElementById('domChips'), sl = ch ? ch.scrollLeft : 0;
    if (ch) { ch.innerHTML = htmlChips(s); ch.scrollLeft = sl; }
    var lista = document.getElementById('domLista');
    if (lista) lista.innerHTML = htmlLista(s);
    var areasEl = document.getElementById('domAreas');
    if (areasEl) {
      var areas = M.areas.filter(function (ar) { return document.getElementById('dom-' + ar.id); });
      areasEl.innerHTML = areas.length > 1 ? areas.map(function (ar) {
        return '<button type="button" data-dom-area="' + ar.id + '" style="--c:' + ar.cor + '">' + A.esc(ar.curto || ar.nome) + '</button>';
      }).join('') : '';
    }
    if (A.marcarScrollHint) A.marcarScrollHint(document.getElementById('domFerr'));
  }

  function atualizarItemInPlace(s, id) {
    var dom = E.dominioAssunto(s, id);
    var x = E.assunto(id);
    if (!x) return;
    var row = document.querySelector('[data-dom-row="' + id + '"]');
    if (row) {
      Array.prototype.forEach.call(row.querySelectorAll('[data-dom-set]'), function (bt) {
        var v = +bt.getAttribute('data-v');
        var on = v === dom;
        bt.setAttribute('aria-pressed', String(on));
        bt.className = on ? 'on dom-' + v : '';
      });
      var meta = row.querySelector('[data-dom-meta]');
      if (meta) meta.innerHTML = htmlSelosItem(s, x.a, dom);
    }
    var m = x.m, tot = m.assuntos.length;
    var av = m.assuntos.filter(function (a) { return E.dominioAssunto(s, a.id) > 0; }).length;
    var anel = document.querySelector('[data-dom-anel="' + m.id + '"]');
    if (anel) {
      anel.style.setProperty('--p', Math.round(100 * av / tot));
      anel.innerHTML = '<span>' + av + '/' + tot + '</span>';
    }
    var sub = document.querySelector('[data-dom-sub="' + m.id + '"]');
    if (sub) sub.textContent = resumoMateriaTxt(s, m, tot);
    var boxRes = document.getElementById('domResumo');
    if (boxRes) boxRes.innerHTML = htmlResumo(s);
    var ch = document.getElementById('domChips'), sl = ch ? ch.scrollLeft : 0;
    if (ch) { ch.innerHTML = htmlChips(s); ch.scrollLeft = sl; }
  }

  function irArea(id) {
    var el = document.getElementById('dom-' + id); if (!el) return;
    var topo = document.querySelector('.topo'), ferr = document.getElementById('domFerr');
    var off = (topo ? topo.offsetHeight : 0) + (celular.matches && ferr ? ferr.offsetHeight : 0) + 8;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - off, behavior: 'smooth' });
  }

  A.views.dominio = function () {
    var s = A.S;
    A.shell(
      '<div class="sec m2-cab" style="margin-bottom:8px">' +
      '<div class="olho">Mapa de domínio · opcional</div>' +
      '<h1>Como você está em cada assunto?</h1>' +
      '<p class="mute">Tudo começa neutro — marque só os assuntos que quiser (toque de novo para desmarcar). <b>Dificuldade</b> prioriza dentro do mesmo nível sem quebrar pré-requisitos; <b>Domino</b> empurra para depois sem apagar do ciclo.</p>' +
      '</div>' +
      '<div class="card dom-resumo" id="domResumo"></div>' +
      '<div class="m2-ferr" id="domFerr">' +
      '<label class="m2-busca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
      '<input class="campo" id="buscaDom" type="search" enterkeyhint="search" autocomplete="off" placeholder="Buscar assunto ou matéria…" aria-label="Buscar assunto ou matéria" value="' + A.esc(busca) + '"></label>' +
      '<div class="m2-chips" id="domChips"></div>' +
      '<div class="m2-areas" id="domAreas"></div></div>' +
      '<div id="domLista"></div>' +
      '<div class="acoes" style="margin-top:22px"><a class="btn" href="#/ciclo">Ver meu ciclo atualizado →</a><a class="btn sec2" href="#/biblioteca">Abrir Biblioteca</a></div>',
      'ciclo'
    );
    pintar(s);

    var inp = document.getElementById('buscaDom');
    if (inp) {
      inp.addEventListener('input', function () { busca = inp.value.trim(); pintar(A.S); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') inp.blur(); });
    }

    var app = A.app();
    if (!app._domToggle) {
      app._domToggle = true;
      app.addEventListener('toggle', function (e) {
        var d = e.target;
        if (d && d.classList && d.classList.contains('dom-mat') && !temFiltro()) {
          abertas[d.getAttribute('data-dom-mat')] = d.open;
        }
      }, true);
    }

    app.onclick = function (e) {
      var t;
      if ((t = e.target.closest('[data-dom-set]'))) {
        var id = t.getAttribute('data-dom-set');
        var v = +t.getAttribute('data-v');
        var novo = E.dominioAssunto(A.S, id) === v ? 0 : v;
        E.setDominioAssunto(A.S, id, novo);
        A.salvar();
        if (filtro !== 'todos') {
          var y = window.pageYOffset;
          pintar(A.S);
          window.scrollTo(0, y);
        } else {
          atualizarItemInPlace(A.S, id);
        }
        return;
      }
      if ((t = e.target.closest('[data-dom-mset]'))) {
        var mid = t.getAttribute('data-dom-mset');
        var mv = +t.getAttribute('data-v');
        var m = E.materia(mid);
        E.setDominioMateria(A.S, mid, mv);
        A.salvar();
        var ym = window.pageYOffset;
        pintar(A.S);
        window.scrollTo(0, ym);
        A.toast(mv ? (E.DOMINIO[mv] + ' aplicado em ' + (m ? m.nome : 'matéria')) : ('Marcações limpas em ' + (m ? m.nome : 'matéria')));
        return;
      }
      if ((t = e.target.closest('[data-dom-pular]'))) {
        var pid = t.getAttribute('data-dom-pular');
        if (A.testePulo) {
          return A.testePulo(pid, function () { pintar(A.S); });
        }
        return;
      }
      if ((t = e.target.closest('[data-dom-filtro]'))) {
        filtro = t.getAttribute('data-dom-filtro');
        return pintar(A.S);
      }
      if (e.target.closest('[data-dom-limpar-filtro]')) {
        filtro = 'todos'; busca = '';
        if (inp) inp.value = '';
        return pintar(A.S);
      }
      if (e.target.closest('[data-dom-toggle-all]')) {
        var abrirTudo = !maioriaAberta(A.S);
        E.materiasAtivas(A.S).forEach(function (m) { abertas[m.id] = abrirTudo; });
        return pintar(A.S);
      }
      if (e.target.closest('[data-dom-reset]')) {
        return A.confirmar({
          olho: 'Limpar Mapa de domínio',
          titulo: 'Remover todas as marcações por assunto?',
          texto: 'Todos os assuntos voltarão para o estado neutro e o ciclo será recalculado com base na sua autoavaliação geral, diagnóstico e missões feitas.',
          labelOk: 'Limpar tudo',
          labelCancelar: 'Cancelar',
          onConfirmar: function () {
            if (A.S.perfil) A.S.perfil.autoAssunto = {};
            E.recalcularVolta(A.S);
            A.salvar();
            filtro = 'todos';
            pintar(A.S);
            A.toast('Mapa de domínio limpo');
          }
        });
      }
      if ((t = e.target.closest('[data-dom-area]'))) {
        return irArea(t.getAttribute('data-dom-area'));
      }
    };
  };
})();
