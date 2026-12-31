/* Promover ENEM · camada mobile (v2.6)
   Carregar DEPOIS de painel.js e simulados.js e ANTES de app.js.
   1. A tela não volta mais para o topo a cada toque
   2. Barra de navegação embaixo + menu "Mais" + atalho de backup no topo
   3. Modais viram painéis que sobem de baixo (arraste para baixo para fechar)
   4. Biblioteca redesenhada para o polegar */
(function () {
  'use strict';
  var M = window.MAPA, E = window.MOTOR, A = window.APP;
  if (!A || !E || !M) return;
  var celular = window.matchMedia('(max-width: 760px)');
  var ACENTOS = new RegExp('[' + String.fromCharCode(0x300) + '-' + String.fromCharCode(0x36f) + ']', 'g');
  function norm(t) { return String(t || '').normalize('NFD').replace(ACENTOS, '').toLowerCase(); }
  function rota() { return location.hash.replace(/^#\/?/, '').split('/'); }

  /* ---------- 1. rolagem ---------- */
  var MANTER = { '': 1, ciclo: 1, biblioteca: 1, dominio: 1, redacao: 1, enviar: 1 };
  var ultimaRota = null;
  A.topo = function () {
    var r = rota(), chave = r.slice(0, 2).join('/'), mesma = chave === ultimaRota;
    ultimaRota = chave;
    if (mesma && MANTER.hasOwnProperty(r[0]) && A.S && A.S.perfil) return;
    window.scrollTo(0, 0);
  };

  /* ---------- 2. barra inferior ---------- */
  var ICO = {
    inicio: '<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>',
    ciclo: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>',
    biblioteca: '<path d="M4 4h5v16H4zM10 4h5v16h-5z"/><path d="m16 5 4 1-3 14-4-1z"/>',
    erros: '<path d="M5 3h11l3 3v15H5z"/><path d="m9 11 6 6m0-6-6 6"/>',
    mais: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    backup: '<path d="M12 3v12"/><path d="m8 11 4 4 4-4"/><path d="M4 17v3h16v-3"/>',
    sino: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'
  };
  function svg(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICO[n] + '</svg>'; }
  var NO_MAIS = { simulados: 1, redacao: 1, enviar: 1, perfil: 1, teste: 1, dominio: 1 };

  function op(x, ic, titulo, desc) {
    return '<button type="button" class="m2-op" data-x="' + x + '"><i aria-hidden="true">' + ic + '</i><span><b>' + titulo + '</b><small>' + desc + '</small></span></button>';
  }
  function opLink(href, ic, titulo, desc, pri) {
    return '<a class="m2-op' + (pri ? ' pri' : '') + '" href="' + href + '"><i aria-hidden="true">' + ic + '</i><span><b>' + titulo + '</b><small>' + desc + '</small></span></a>';
  }

  function montarBarra() {
    var app = A.app();
    if (!app || !A.S || !A.S.perfil) { document.body.classList.remove('modo-foco'); return; }
    var v = rota()[0] || '';
    document.body.classList.toggle('modo-foco', v === 'missao' || v === 'teste' || !!A.modoFoco);
    var devidos = 0, backup = false;
    try { devidos = E.stats(A.S).devidos || 0; } catch (e) {}
    try { backup = !!E.precisaBackup(A.S); } catch (e) {}
    function item(r, nome, ico, extra) {
      var on = v === r;
      return '<a href="#/' + r + '" class="' + (on ? 'on' : '') + '"' + (on ? ' aria-current="page"' : '') + '><span class="ico">' + svg(ico) + '</span>' + nome + (extra || '') + '</a>';
    }
    var nav = document.createElement('nav');
    nav.className = 'tabbar';
    nav.setAttribute('aria-label', 'Navegação principal');
    nav.innerHTML = item('', 'Início', 'inicio') + item('ciclo', 'Meu ciclo', 'ciclo') + item('biblioteca', 'Biblioteca', 'biblioteca') +
      item('erros', 'Erros', 'erros', devidos ? '<em>' + (devidos > 99 ? '99+' : devidos) + '</em>' : '') +
      '<button type="button" data-tab="mais" class="' + (NO_MAIS[v] ? 'on' : '') + '"><span class="ico">' + svg('mais') + '</span>Mais</button>';
    nav.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target.closest('[data-tab=mais]')) { e.preventDefault(); return abrirMais(); }
      if (e.target.closest('a.on')) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    });
    app.appendChild(nav);

    var wrap = app.querySelector('.topo .wrap');
    if (wrap) {
      var acoes = document.createElement('div');
      acoes.className = 'topo-acoes';
      var constMob = (typeof E.constanciaSemana === 'function') ? E.constanciaSemana(A.S) : { sequencia: 0, estudouHoje: false };
      var conqMob = (typeof E.conquistas === 'function') ? E.conquistas(A.S) : [];
      var desbMob = conqMob.filter(function (c) { return c.ok; }).length;
      var totMob = conqMob.length || 8;
      var fogoMob = document.createElement('button');
      fogoMob.type = 'button';
      fogoMob.className = 'topo-fogo' + (constMob.estudouHoje ? ' on' : '');
      fogoMob.id = 'btnFogoMob';
      fogoMob.setAttribute('aria-label', 'Ofensiva: ' + constMob.sequencia + ' dia(s), ' + desbMob + ' de ' + totMob + ' conquistas. Abrir conquistas');
      fogoMob.innerHTML = '<span>🔥 ' + constMob.sequencia + '</span><span class="fogo-sep" aria-hidden="true"></span><span class="fogo-med">🏅 ' + desbMob + '/' + totMob + '</span>';
      fogoMob.onclick = function () { if (A.motivacao && A.motivacao.abrirModalConquistas) A.motivacao.abrirModalConquistas(A.S); };
      acoes.appendChild(fogoMob);
      var lembOn = !!(A.S.rotina && A.S.rotina.ativo && A.lembretes && A.lembretes.statusPermissao() === 'granted');
      var sino = document.createElement('button');
      sino.type = 'button';
      sino.className = 'topo-acao';
      sino.id = 'btnLembMob';
      sino.setAttribute('aria-label', lembOn ? 'Lembretes ativos. Editar horários e notificações' : 'Configurar horários e notificações');
      sino.innerHTML = svg('sino') + (lembOn ? '<i class="on-verde"></i>' : '');
      sino.onclick = function () { if (A.lembretes) A.lembretes.abrirModal(); };
      var bk = document.createElement('a');
      bk.className = 'topo-acao';
      bk.href = '#/enviar';
      bk.setAttribute('aria-label', backup ? 'Faz tempo que você não faz backup. Abrir ajuda e backup' : 'Ajuda e backup');
      bk.innerHTML = svg('backup') + (backup ? '<i></i>' : '');
      acoes.appendChild(sino);
      acoes.appendChild(bk);
      wrap.appendChild(acoes);
      if (A.syncTopoAltura) A.syncTopoAltura();
    }
  }

  function abrirMais() {
    var amb = A.ambiente ? A.ambiente() : {};
    var temaAtual = (window.TEMAS && typeof window.TEMAS.atual === 'function') ? window.TEMAS.atual() : { nome: 'Papel Clássico' };
    var resLemb = (A.lembretes && A.S) ? A.lembretes.resumoCurto(A.S) : null;
    var descLemb = resLemb ? (resLemb.ativo ? 'Estudo: ' + resLemb.estudoTxt + ' · Redação: ' + resLemb.redacaoTxt : 'Defina horários e ative notificações') : 'Defina horários e lembretes';
    var cloudAtivo = !!(window.CLOUD && window.CLOUD.ativo);
    var cloudDesc = cloudAtivo ? (window.CLOUD.textoSync ? window.CLOUD.textoSync() : 'Sincronização em nuvem') : '';
    var conqLista = (A.S && typeof E.conquistas === 'function') ? E.conquistas(A.S) : [];
    var conqDesb = conqLista.filter(function (c) { return c.ok; }).length;
    var somOn = !(A.motivacao && A.motivacao.somAtivo && !A.motivacao.somAtivo());
    var box = A.modal('<div class="olho">Mais opções</div><h2>Outras seções</h2>' +
      opLink('#/simulados', '📊', 'Simulados', 'Registrar notas TRI e treinar retenção') +
      opLink('#/redacao', '📝', 'Redação', 'Temas oficiais, metas, C1 a C5 e checklist') +
      opLink('#/dominio', '🎯', 'Mapa de domínio', 'Marque dificuldade, médio ou domino por assunto') +
      op('conquistas', '🏅', 'Conquistas e cards', conqDesb + ' de ' + (conqLista.length || 8) + ' desbloqueadas · gere cards pros Stories') +
      opLink('#/enviar', '💬', 'Ajuda e backup', 'Tirar dúvida no WhatsApp e backup (.json)') +
      '<div class="m2-grupo">Ajustes</div>' +
      (cloudAtivo ? op('conta', window.CLOUD.iconeSync ? window.CLOUD.iconeSync() : '☁️', 'Minha conta e nuvem', A.esc(cloudDesc)) : '') +
      op('som', somOn ? '🔊' : '🔇', 'Micro-sons de estudo', somOn ? 'Ativados · toque para silenciar' : 'Silenciados · toque para ativar') +
      op('lembretes', '🔔', 'Horários e notificações', descLemb) +
      op('tutorial', '❓', 'Como usar o site', 'Tour rápido de 30s pelo painel e ciclo') +
      op('tema', '🎨', 'Temas e aparência', 'Atual: ' + A.esc(temaAtual.nome) + ' · 7 predefinições + All Black') +
      (amb.standalone ? '' : op('instalar', '📲', 'Instalar no celular', 'Abre como aplicativo e protege seu progresso')) +
      opLink('#/perfil', '⚙️', 'Refazer questionário', 'Muda dias, blocos por dia e meta') +
      '<div class="acoes"><button type="button" class="btn sec2 full" data-x="fechar">Fechar</button></div>');
    box.addEventListener('click', function (e) {
      var l = e.target.closest('a[href^="#/"]');
      if (l && l.getAttribute('href') === location.hash) { e.preventDefault(); return A.fecharModal(); }
      var b = e.target.closest('[data-x]'); if (!b) return;
      var x = b.getAttribute('data-x');
      if (x === 'fechar') return A.fecharModal();
      if (x === 'conta') { return window.CLOUD && window.CLOUD.abrirConta && window.CLOUD.abrirConta(); }
      if (x === 'conquistas') { return A.motivacao && A.motivacao.abrirModalConquistas(A.S); }
      if (x === 'som') { if (A.motivacao) A.motivacao.toggleSom(); return abrirMais(); }
      if (x === 'lembretes') { A.fecharModal(); return A.lembretes && A.lembretes.abrirModal(); }
      if (x === 'tutorial') { A.fecharModal(); return A.tutorial && A.tutorial.iniciarTour(); }
      if (x === 'tema') { return A.abrirTemas ? A.abrirTemas() : A.alternarTema(); }
      if (x === 'instalar') { A.fecharModal(); return A.guiaInstalar(); }
    });
  }

  var shellOriginal = A.shell;
  A.shell = function (html, ativo) {
    shellOriginal(html, ativo);
    montarBarra();
  };

  /* ---------- 3. painel que sobe de baixo ---------- */
  var modalOriginal = A.modal;
  A.modal = function (html) {
    var box = modalOriginal(html);
    if (celular.matches && box) arrastavel(box);
    return box;
  };
  function arrastavel(box) {
    var y0 = null, x0 = null, dy = 0, ativo = false;
    box.addEventListener('touchstart', function (e) {
      y0 = null; x0 = null; dy = 0; ativo = false;
      if (!e.touches || !e.touches.length) return;
      if (e.target && e.target.closest && e.target.closest('input,select,textarea,button,a,label')) return;
      if (box.scrollTop > 0) return;
      var t = e.touches[0];
      var distTopo = t.clientY - box.getBoundingClientRect().top;
      var semOverflow = box.scrollHeight <= box.clientHeight + 4;
      if (distTopo > 72 && !semOverflow) return;
      y0 = t.clientY;
      x0 = t.clientX;
    }, { passive: true });
    box.addEventListener('touchmove', function (e) {
      if (y0 === null || !e.touches || !e.touches.length) return;
      var t = e.touches[0];
      var dx = t.clientX - x0;
      dy = t.clientY - y0;
      if (!ativo) {
        if (Math.abs(dx) > Math.abs(dy)) { y0 = null; return; }
        if (dy <= 16) return;
        ativo = true;
      }
      if (dy <= 0) { box.style.transform = ''; return; }
      box.style.transition = 'none';
      box.style.transform = 'translateY(' + dy + 'px)';
    }, { passive: true });
    box.addEventListener('touchend', function () {
      if (y0 === null) return;
      if (ativo) {
        box.style.transition = 'transform .2s';
        if (dy > 110) A.fecharModal(); else box.style.transform = '';
      }
      y0 = null; x0 = null; dy = 0; ativo = false;
    });
  }

  /* ---------- 4. Biblioteca ---------- */
  var F = { chips: {}, busca: '', abertas: {}, flash: null };
  var CHIPS = [['pendentes', 'A estudar'], ['volta', 'Nesta volta'], ['base', 'Base TRI'], ['top', '🔥 9–10'], ['liberados', 'Com questões']];

  function nivel(a) { return a.nivel || a.trilha || 1; }
  function nomeNivel(n) { return (M.niveis && M.niveis[n]) || (n === 1 ? 'Base TRI' : n === 2 ? 'Núcleo' : 'Alavancador 780+'); }
  function clsNivel(n) { return n === 1 ? 'base' : n === 2 ? 'nucleo' : 'elite'; }
  function estado(s, a) {
    var v = s.ciclo.volta;
    return {
      pul: s.ciclo.pulados.indexOf(a.id) >= 0,
      re: s.ciclo.reestudar.indexOf(a.id) >= 0,
      feita: E.feita(s, a.id),
      volta: !!(v && v.itens.indexOf(a.id) >= 0)
    };
  }
  function testa(k, s, a) {
    if (k === 'pendentes') return E.pendente(s, a.id);
    if (k === 'volta') { var st = estado(s, a); return st.volta && !st.feita; }
    if (k === 'base') return nivel(a) === 1;
    if (k === 'top') return (a.notaInc || 0) >= 9;
    if (k === 'liberados') return !!a.pub;
    if (k === 'dificuldade') return E.dominioAssunto(s, a.id) === 3;
    return true;
  }
  function temFiltro() { return !!F.busca || Object.keys(F.chips).some(function (k) { return F.chips[k]; }); }
  function passa(s, m, a, ignorar) {
    if (F.busca && norm(a.nome + ' ' + m.nome + ' ' + a.id).indexOf(norm(F.busca)) < 0) return false;
    for (var k in F.chips) { if (F.chips[k] && k !== ignorar && !testa(k, s, a)) return false; }
    return true;
  }
  function cadaAssunto(s, fn) { E.materiasAtivas(s).forEach(function (m) { m.assuntos.forEach(function (a) { fn(m, a); }); }); }
  function barras(n) { var b = ''; for (var i = 1; i <= 10; i++) b += '<i class="' + (i <= n ? 'on' : '') + '"></i>'; return b; }

  function selos(s, a, st) {
    var out = '';
    if (a.notaInc) out += '<span class="m2-inc' + (a.notaInc >= 9 ? ' hot' : '') + '" title="Incidência ' + a.notaInc + ' de 10">' + barras(a.notaInc) + a.notaInc + '</span>';
    var n = nivel(a);
    out += '<span class="tag ' + clsNivel(n) + '">' + A.esc(nomeNivel(n)) + '</span>';
    if (st.pul) out += '<span class="tag pulo">pulado</span>';
    else if (st.re) out += '<span class="tag re">reestudar</span>';
    else if (st.feita) out += '<span class="tag ok">✓ ' + E.marcaFeita(s.missoes[a.id]) + '</span>';
    else if (st.volta) out += '<span class="tag re">nesta volta</span>';
    if (!st.feita && !st.pul) {
      var dom = E.dominioAssunto(s, a.id);
      if (dom === 3) out += '<span class="tag dom-dif">Dificuldade</span>';
      else if (dom === 1) out += '<span class="tag dom-ok">Domino</span>';
    }
    if (!a.pub) out += '<span class="tag breve">questões em breve</span>';
    return out;
  }

  function htmlItem(s, a) {
    var st = estado(s, a), id = a.id;
    var cls = st.feita ? 'feita' : st.pul ? 'pulado' : st.volta ? 'volta' : '';
    return '<div class="m2-it' + (st.feita ? ' feita' : '') + (F.flash === id ? ' m2-flash' : '') + '" data-id="' + id + '">' +
      '<a class="m2-corpo" href="#/missao/' + id + '"><span class="m2-st ' + cls + '" aria-hidden="true">' + (st.feita ? '✓' : st.pul ? '»' : '') + '</span>' +
      '<span class="m2-t"><b>' + A.esc(a.nome) + '</b><span class="m2-meta">' + selos(s, a, st) + '</span></span></a>' +
      '<button type="button" class="m2-mais" data-op="' + id + '" aria-label="Mais opções: ' + A.esc(a.nome) + '">⋯</button></div>';
  }

  function materiaAberta(s, m) {
    if (F.abertas.hasOwnProperty(m.id)) return F.abertas[m.id];
    var naVolta = m.assuntos.some(function (a) { var st = estado(s, a); return st.volta && !st.feita; });
    return !celular.matches || naVolta;
  }
  function maioriaAberta(s) {
    var mats = E.materiasAtivas(s);
    if (!mats.length) return true;
    var ab = mats.filter(function (m) { return materiaAberta(s, m); }).length;
    return ab * 2 >= mats.length;
  }
  function htmlLista(s) {
    var filtrando = temFiltro(), out = '';
    M.areas.forEach(function (ar) {
      var cards = '';
      E.materiasAtivas(s).filter(function (m) { return m.area === ar.id; }).forEach(function (m) {
        var its = m.assuntos.filter(function (a) { return passa(s, m, a); });
        if (!its.length) return;
        var tot = m.assuntos.length;
        var feitas = m.assuntos.filter(function (a) { return E.feita(s, a.id); }).length;
        var naVolta = m.assuntos.filter(function (a) { var st = estado(s, a); return st.volta && !st.feita; }).length;
        var aberta = filtrando ? true : materiaAberta(s, m);
        var temPub = m.assuntos.some(function (a) { return a.pub; });
        var exatas = m.id === 'mat' || m.id === 'fis' || m.id === 'qui';
        var sub = filtrando ? its.length + ' de ' + tot + ' assuntos' : (naVolta ? naVolta + ' nesta volta · ' : '') + feitas + ' de ' + tot + ' concluídos';
        cards += '<details class="card m2-mat" data-mat="' + m.id + '" style="--c:' + ar.cor + '"' + (aberta ? ' open' : '') + '>' +
          '<summary><span class="m2-anel" style="--p:' + Math.round(100 * feitas / tot) + '"><span>' + feitas + '/' + tot + '</span></span>' +
          '<h3>' + A.esc(m.nome) + '<small>' + sub + '</small></h3><span class="m2-seta" aria-hidden="true">▾</span></summary>' +
          (temPub ? '<button type="button" class="m2-res" data-res="' + m.id + '">' + (exatas ? '📐 Fórmulas de ' : '📌 Quadros-resumo de ') + A.esc(m.nome) + '<span>›</span></button>' : '') +
          '<div class="m2-lista">' + its.map(function (a) { return htmlItem(s, a); }).join('') + '</div></details>';
      });
      if (cards) out += '<section class="sec area-sec m2-area" id="m2-' + ar.id + '" style="--c:' + ar.cor + '"><h2><i></i>' + A.esc(ar.nome) + '</h2><div class="grid g2">' + cards + '</div></section>';
    });
    return out || '<div class="card vazio"><p class="mute">Nenhum assunto com esses filtros.</p><button type="button" class="btn sec2" data-limpar="1">Limpar filtros</button></div>';
  }

  function htmlChips(s) {
    var listaChips = CHIPS.slice();
    var temDif = false;
    cadaAssunto(s, function (_, a) { if (E.dominioAssunto(s, a.id) === 3) temDif = true; });
    if (temDif || F.chips.dificuldade) listaChips.push(['dificuldade', '🔴 Dificuldades']);
    var h = listaChips.map(function (c) {
      var n = 0;
      cadaAssunto(s, function (m, a) { if (passa(s, m, a, c[0]) && testa(c[0], s, a)) n++; });
      return '<button type="button" class="m2-chip" data-chip="' + c[0] + '" aria-pressed="' + !! F.chips[c[0]] + '">' + c[1] + ' <small>' + n + '</small></button>';
    }).join('');
    if (temFiltro()) h += '<button type="button" class="m2-chip leg" data-limpar="1">✕ Limpar</button>';
    else h += '<button type="button" class="m2-chip leg" data-toggle-all="1">' + (maioriaAberta(s) ? '↕ Recolher todas' : '↕ Expandir todas') + '</button>';
    return h + '<button type="button" class="m2-chip leg" data-leg="1">O que são os selos?</button>';
  }

  function pintar(s) {
    var ch = document.getElementById('m2Chips'), sl = ch ? ch.scrollLeft : 0;
    ch.innerHTML = htmlChips(s);
    ch.scrollLeft = sl;
    document.getElementById('bibLista').innerHTML = htmlLista(s);
    var areas = M.areas.filter(function (ar) { return document.getElementById('m2-' + ar.id); });
    document.getElementById('m2Areas').innerHTML = areas.length > 1 ? areas.map(function (ar) {
      return '<button type="button" data-area="' + ar.id + '" style="--c:' + ar.cor + '">' + A.esc(ar.curto || ar.nome) + '</button>';
    }).join('') : '';
    if (A.marcarScrollHint) A.marcarScrollHint(document.getElementById('m2Ferr'));
  }

  function irArea(id) {
    var el = document.getElementById('m2-' + id); if (!el) return;
    var topo = document.querySelector('.topo'), ferr = document.getElementById('m2Ferr');
    var off = (topo ? topo.offsetHeight : 0) + (celular.matches && ferr ? ferr.offsetHeight : 0) + 8;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - off, behavior: 'smooth' });
  }

  function redesenhar(id) { F.flash = id || null; A.views.biblioteca(); }

  A.views.biblioteca = function () {
    var s = A.S;
    var rd = E.resumoDominio(s);
    A.shell('<div class="sec m2-cab" style="margin-bottom:8px"><div class="olho">Biblioteca</div><h1>Mapa completo do ENEM</h1>' +
      '<p class="mute">Toque num assunto para estudar. No <b>⋯</b> você marca o que estudou por fora, prova que já sabe, avalia seu domínio ou traz o assunto para esta volta.</p>' +
      '<div class="acoes" style="margin:10px 0 6px"><a class="btn peq sec2" href="#/dominio">🎯 Avaliar domínio por assunto' + (rd.avaliados ? ' (' + rd.avaliados + ')' : '') + '</a></div></div>' +
      '<div class="m2-ferr" id="m2Ferr"><label class="m2-busca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
      '<input class="campo" id="buscaBib" type="search" enterkeyhint="search" autocomplete="off" placeholder="Buscar assunto ou matéria" aria-label="Buscar assunto ou matéria" value="' + A.esc(F.busca) + '"></label>' +
      '<div class="m2-chips" id="m2Chips"></div><div class="m2-areas" id="m2Areas"></div></div>' +
      '<div id="bibLista"></div>', 'biblioteca');
    pintar(s);
    F.flash = null;

    var inp = document.getElementById('buscaBib');
    inp.addEventListener('input', function () { F.busca = inp.value.trim(); pintar(A.S); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') inp.blur(); });

    var app = A.app();
    if (!app._m2toggle) {
      app._m2toggle = true;
      app.addEventListener('toggle', function (e) {
        var d = e.target;
        if (d && d.classList && d.classList.contains('m2-mat') && !temFiltro()) F.abertas[d.getAttribute('data-mat')] = d.open;
      }, true);
    }
    app.onclick = function (e) {
      var t;
      if ((t = e.target.closest('[data-chip]'))) { var k = t.getAttribute('data-chip'); F.chips[k] = !F.chips[k]; return pintar(A.S); }
      if (e.target.closest('[data-toggle-all]')) {
        var abrirTudo = !maioriaAberta(A.S);
        E.materiasAtivas(A.S).forEach(function (m) { F.abertas[m.id] = abrirTudo; });
        return pintar(A.S);
      }
      if (e.target.closest('[data-limpar]')) { F.chips = {}; F.busca = ''; inp.value = ''; return pintar(A.S); }
      if (e.target.closest('[data-leg]')) return legenda();
      if ((t = e.target.closest('[data-area]'))) return irArea(t.getAttribute('data-area'));
      if ((t = e.target.closest('[data-op]'))) { e.preventDefault(); return opcoes(t.getAttribute('data-op')); }
      if ((t = e.target.closest('[data-res]'))) { e.preventDefault(); return abrirFormulas(t.getAttribute('data-res')); }
    };
  };

  function opcoes(id) {
    var s = A.S, x = E.assunto(id); if (!x) return;
    var a = x.a, st = estado(s, a), dom = E.dominioAssunto(s, id);
    var podeFora = E.pendente(s, id) && !st.pul, podePular = a.pub && !st.feita && !st.pul && s.ciclo.adiantados.indexOf(id) < 0;
    var domCtrl = '<div class="dom-modal-box"><div class="m2-grupo">Meu domínio neste assunto</div><div class="dom-seg" role="group" aria-label="Meu domínio neste assunto">' +
      [[1, 'Domino'], [2, 'Médio'], [3, 'Dificuldade']].map(function (o) {
        var on = dom === o[0];
        return '<button type="button" class="' + (on ? 'on dom-' + o[0] : '') + '" data-mdom="' + o[0] + '" aria-pressed="' + on + '">' + o[1] + '</button>';
      }).join('') + '</div></div>';
    var h = '<div class="olho">' + A.esc(x.m.nome) + '</div><h2 style="margin-bottom:6px">' + A.esc(a.nome) + '</h2>' +
      '<div class="m2-meta" style="margin-bottom:4px" id="m2OpSelos">' + selos(s, a, st) + '</div>' +
      domCtrl +
      opLink('#/missao/' + id, '▶', st.feita ? 'Revisar a missão' : 'Estudar agora',
        a.pub ? 'Teoria, questões e dicas do professor.' : 'A teoria já abre. As questões entram na etapa ' + (a.etapa || x.m.etapa) + '.', true);
    if (podePular || podeFora) h += '<div class="m2-grupo">Já sei este assunto</div>';
    if (podePular) h += op('pular', '✓✓', 'Provar com 2 questões', 'Acertou as duas, o assunto sai do seu ciclo. Errou, ele segue para estudo.');
    if (podeFora) h += op('externo', '📖', 'Estudei por fora', 'Livro, apostila, videoaula ou cursinho. O ciclo segue em frente.');
    var plano = '';
    if (!st.feita && !st.pul && !st.volta) plano += op('adiantar', '⇡', 'Trazer para esta volta', 'Entra no ciclo desta semana. Avisamos se faltar pré-requisito.');
    if (st.pul) plano += op('despular', '↩', 'Voltar à fila', 'Desfaz o pulo: o assunto volta para o seu ciclo.');
    if (st.feita && !st.re) plano += op('reestudar', '↻', 'Reestudar', 'Marca o assunto para estudar de novo.');
    if (plano) h += '<div class="m2-grupo">Planejamento</div>' + plano;
    h += '<div class="acoes"><button type="button" class="btn sec2 full" data-x="fechar">Fechar</button></div>';
    var box = A.modal(h);
    box.addEventListener('click', function (e) {
      var md = e.target.closest('[data-mdom]');
      if (md) {
        var v = +md.getAttribute('data-mdom');
        var novo = E.dominioAssunto(A.S, id) === v ? 0 : v;
        E.setDominioAssunto(A.S, id, novo);
        A.salvar();
        Array.prototype.forEach.call(box.querySelectorAll('[data-mdom]'), function (bt) {
          var bv = +bt.getAttribute('data-mdom');
          var on = bv === novo;
          bt.setAttribute('aria-pressed', String(on));
          bt.className = on ? 'on dom-' + bv : '';
        });
        var sEl = box.querySelector('#m2OpSelos');
        if (sEl) sEl.innerHTML = selos(A.S, a, estado(A.S, a));
        pintar(A.S);
        A.toast(novo ? ('Marcado como ' + E.DOMINIO[novo]) : 'Marcação removida');
        return;
      }
      var b = e.target.closest('[data-x]'); if (!b) return;
      var k = b.getAttribute('data-x'), s2 = A.S;
      if (k === 'fechar') return A.fecharModal();
      if (k === 'pular') return testePulo(id);
      if (k === 'externo') return A.estudeiFora(id, function () { redesenhar(id); });
      if (k === 'adiantar') { A.fecharModal(); return adiantarComAviso(s2, id, function () { redesenhar(id); }); }
      if (k === 'despular') { E.desfazerPulo(s2, id); A.salvar(); A.fecharModal(); redesenhar(id); return A.toast('Assunto de volta à fila'); }
      if (k === 'reestudar') { E.reestudar(s2, id); A.salvar(); A.fecharModal(); redesenhar(id); return A.toast('Assunto marcado para reestudar'); }
    });
  }

  function legenda() {
    var box = A.modal('<div class="olho">Como ler cada assunto</div><h2>O que são os selos</h2><div class="m2-leg">' +
      '<div><span class="m2-inc hot">' + barras(10) + '10</span><span><b>Incidência de 1 a 10:</b> quanto o assunto cai no ENEM, segundo o Dossiê ENEM 2025. Fica vermelha a partir de 9.</span></div>' +
      '<div><span><span class="tag base">' + A.esc(nomeNivel(1)) + '</span></span><span>Questões mais fáceis. Na TRI, errar o fácil pesa muito, então estes vêm primeiro.</span></div>' +
      '<div><span><span class="tag nucleo">' + A.esc(nomeNivel(2)) + '</span></span><span>Dificuldade média. É onde a maior parte dos pontos se decide.</span></div>' +
      '<div><span><span class="tag elite">' + A.esc(nomeNivel(3)) + '</span></span><span>Questões difíceis, para quem já domina a base e mira 780 pontos ou mais.</span></div>' +
      '<div><span><span class="tag dom-dif">Dificuldade</span></span><span>Assunto marcado no Mapa de domínio: sobe na prioridade dentro do nível.</span></div>' +
      '<div><span><span class="tag re">nesta volta</span></span><span>Já está no seu ciclo desta semana.</span></div>' +
      '<div><span><span class="tag breve">questões em breve</span></span><span>A teoria já abre. As questões entram numa próxima etapa.</span></div>' +
      '</div><div class="acoes"><button type="button" class="btn full" id="m2LegOk">Entendi</button></div>');
    box.querySelector('#m2LegOk').onclick = A.fecharModal;
  }

  /* mesmas regras do painel.js, com rótulos mais claros */
  function adiantarComAviso(s, id, depois) {
    var pends = E.prereqsPendentes(s, id);
    if (!pends.length) { E.adiantar(s, id); A.salvar(); A.toast('Trazido para esta volta'); return depois && depois(); }
    var r = E.rotulo(id), prim = pends[0], rp0 = E.rotulo(prim);
    var lista = pends.map(function (pid) { var rp = E.rotulo(pid); return '<li><b>' + A.esc(rp.titulo) + '</b> (' + A.esc(rp.materia) + ')</li>'; }).join('');
    var box = A.modal('<div class="olho">Pré-requisito recomendado</div><h2>Antes de "' + A.esc(r.titulo) + '"</h2>' +
      '<p class="mute">Este assunto rende muito mais depois de dominar:</p><ul style="padding-left:20px;margin:8px 0 14px">' + lista + '</ul>' +
      '<div class="acoes"><button class="btn" id="adPre">Trazer "' + A.esc(rp0.titulo) + '" primeiro</button><button class="btn sec2" id="adMesmo">Trazer mesmo assim</button></div>' +
      '<div class="acoes"><button class="linkbtn" id="adCanc">Cancelar</button></div>');
    box.querySelector('#adCanc').onclick = A.fecharModal;
    box.querySelector('#adPre').onclick = function () { E.adiantar(s, prim); A.salvar(); A.fecharModal(); A.toast('Pré-requisito trazido para esta volta'); if (depois) depois(); };
    box.querySelector('#adMesmo').onclick = function () { E.adiantar(s, id); A.salvar(); A.fecharModal(); A.toast('Trazido para esta volta'); if (depois) depois(); };
  }

  function abrirFormulas(mid) {
    var m = E.materia(mid); if (!m) return;
    var pubs = m.assuntos.filter(function (a) { return a.pub; });
    if (!pubs.length) return A.toast('As missões desta matéria ainda serão publicadas.');
    var box = A.modal('<div class="olho">' + A.esc(m.nome) + '</div><h2>Carregando…</h2><p class="mute">Reunindo os quadros das ' + pubs.length + ' missões publicadas.</p>');
    Promise.all(pubs.map(function (a) { return A.carregarMissao(a.id).catch(function () { return null; }); })).then(function (missoes) {
      if (!box.isConnected) return;
      var blocos = missoes.filter(function (mis) { return mis && mis.abertura && mis.abertura.formulas && mis.abertura.formulas.length; }).map(function (mis) {
        return '<div style="margin-top:16px"><h3 style="margin-bottom:6px">' + A.esc(mis.titulo) + '</h3><div class="formulas">' +
          mis.abertura.formulas.map(function (f) { return '<div><b>' + f[0] + '</b><span>' + f[1] + '</span></div>'; }).join('') + '</div></div>';
      }).join('');
      box.innerHTML = '<div class="olho">' + A.esc(m.nome) + '</div><h2>Fórmulas e chaves rápidas</h2>' +
        (blocos || '<p class="mute" style="margin-top:12px">Nenhuma fórmula cadastrada nas missões desta matéria.</p>') +
        '<div class="acoes"><button class="btn sec2 full" id="fFechar">Fechar</button></div>';
      box.querySelector('#fFechar').onclick = A.fecharModal;
    });
  }

  function testePulo(id, depois) {
    A.carregarMissao(id).then(function (mis) {
      var n = Math.min(2, (mis.praticar || []).length);
      if (!n) return A.toast('Este assunto ainda não tem questões para o teste.');
      var qs = mis.praticar.slice().sort(function () { return Math.random() - .5; }).slice(0, n), i = 0, acertos = 0;
      var box = A.modal('<div class="olho">Provar que já sabe · ' + A.esc(mis.titulo) + '</div><h2>Mostre que você já sabe</h2>' +
        '<p class="mute">Acerte as ' + n + ' questões e o assunto sai do seu ciclo. Se errar, ele segue no ciclo para você estudar.</p><div id="pq"></div><div id="pn"></div>' +
        '<div class="acoes"><button class="linkbtn" id="pc">Cancelar</button></div>');
      box.querySelector('#pc').onclick = A.fecharModal;
      function tela() {
        A.questao(box.querySelector('#pq'), qs[i], { rotulo: (i + 1) + ' de ' + n, semComentario: false }, function (ok) {
          if (ok) acertos++;
          box.querySelector('#pn').innerHTML = '<div class="acoes"><button class="btn full" id="pnx">' + (i + 1 < n ? 'Próxima →' : 'Ver resultado') + '</button></div>';
          var btnPnx = box.querySelector('#pnx');
          btnPnx.onclick = function () { i++; box.querySelector('#pn').innerHTML = ''; box.scrollTop = 0; if (i < n) tela(); else fim(); };
          if (A.teclaAvancar) A.teclaAvancar(btnPnx);
        });
      }
      function fim() {
        var pulou = acertos === n;
        var aoFechar = function () { A.fecharModal(); if (depois) depois(pulou); else redesenhar(id); };
        if (pulou) {
          E.pular(A.S, id); A.salvar();
          box.innerHTML = '<div class="resultado"><div class="grande">' + n + '/' + n + ' ✓</div><h2>Assunto dispensado</h2><p class="mute">Ele saiu do seu ciclo. Se mudar de ideia, toque no ⋯ dele e escolha "Voltar à fila".</p><div class="acoes"><button class="btn full" id="ok">Fechar</button></div></div>';
          A.confete();
          if (A.motivacao) { A.motivacao.som('conquista'); A.motivacao.flutuar('🏆 Assunto dominado!', 'venceu'); }
        } else {
          var eraDom = E.dominioAssunto(A.S, id) === 1;
          if (eraDom) { E.setDominioAssunto(A.S, id, 2); A.salvar(); }
          var msg = eraDom ? 'Ajustamos seu domínio para Médio e ele continua no seu ciclo. Quer trazer para esta volta?' : 'Ele continua no seu ciclo. Quer trazer para esta volta?';
          box.innerHTML = '<div class="resultado"><div class="grande">' + acertos + '/' + n + '</div><h2>Melhor estudar este assunto</h2><p class="mute">' + msg + '</p><div class="acoes"><button class="btn" id="adi">Trazer para esta volta</button><button class="btn sec2" id="ok">Fechar</button></div></div>';
          box.querySelector('#adi').onclick = function () { E.adiantar(A.S, id); A.salvar(); aoFechar(); A.toast('Trazido para esta volta'); };
        }
        box.querySelector('#ok').onclick = aoFechar;
      }
      tela();
    }).catch(function () { A.toast('Não foi possível abrir este assunto agora.'); });
  }
  A.testePulo = testePulo;
})();