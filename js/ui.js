/* Utilidades de interface compartilhadas */
(function () {
  'use strict';
  var M = window.MAPA, E = window.MOTOR;
  var A = window.APP = { views: {} };

  A.S = E.load();
  A.salvar = function (opts) {
    E.save(A.S);
    if (window.CLOUD && window.CLOUD.ativo && typeof window.CLOUD.agendarSync === 'function') {
      window.CLOUD.agendarSync(A.S, opts);
    }
  };
  A.app = function () { return document.getElementById('app'); };
  A.esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  A.go = function (h) { if (location.hash === '#' + h) A.router(); else location.hash = h; };
  A.topo = function () { window.scrollTo(0, 0); };

  /* sistema de temas (delegado para js/temas.js) */
  A.chartCores = function () {
    if (window.TEMAS && typeof window.TEMAS.chartCores === 'function') return window.TEMAS.chartCores();
    var dark = document.documentElement.getAttribute('data-mode') === 'dark' || document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      dark: dark,
      texto: dark ? '#E2E8F0' : '#4A5672',
      grade: dark ? 'rgba(241,245,249,0.14)' : 'rgba(29,42,68,0.10)',
      linhaPri: dark ? '#FFD23F' : '#1D2A44',
      areaFill: dark ? 'rgba(255,210,63,0.24)' : 'rgba(255,210,63,0.35)',
      pontoBorda: dark ? '#0F172A' : '#1D2A44',
      pontoFundo: dark ? '#1E293B' : '#FFFFFF',
      pontoFill: '#FFD23F',
      bordaBarra: dark ? '#E2E8F0' : '#1D2A44',
      linhaRed: '#8E5BB5',
      linhaRedFill: 'rgba(142,91,181,0.18)'
    };
  };
  A.aplicarTema = function (t) {
    if (window.TEMAS && typeof window.TEMAS.aplicar === 'function') return window.TEMAS.aplicar(t);
    var dark = t === 'dark';
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-mode', dark ? 'dark' : 'light');
    try { localStorage.setItem('promover_tema', dark ? 'dark' : 'light'); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('promover:tema', { detail: { id: dark ? 'dark' : 'light', dark: dark } })); } catch (e) {}
  };
  A.abrirTemas = function () {
    if (window.TEMAS && typeof window.TEMAS.abrirSeletor === 'function') return window.TEMAS.abrirSeletor();
    return A.alternarTema();
  };
  A.alternarTema = function () {
    var modo = document.documentElement.getAttribute('data-mode') || (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    A.aplicarTema(modo === 'dark' ? 'light' : 'dark');
  };

  /* altura real do cabeçalho e indicadores de rolagem horizontal */
  A.syncTopoAltura = function () {
    var topo = document.querySelector('.topo');
    if (topo) document.documentElement.style.setProperty('--topo-real', Math.ceil(topo.getBoundingClientRect().height) + 'px');
  };
  function atuHintEl(el) {
    if (!el || !el.isConnected) return;
    var max = el.scrollWidth - el.clientWidth;
    el.classList.toggle('sc-esq', max > 6 && el.scrollLeft > 6);
    el.classList.toggle('sc-dir', max > 6 && el.scrollLeft < max - 6);
  }
  function ligarKpiDots(kp) {
    var cards = kp.querySelectorAll(':scope > .card');
    if (cards.length < 2) return;
    var next = kp.nextElementSibling;
    var dots = (next && next.classList && next.classList.contains('kpis-dots')) ? next : null;
    if (!dots) {
      dots = document.createElement('div');
      dots.className = 'kpis-dots';
      dots.setAttribute('aria-hidden', 'true');
      dots.innerHTML = Array.prototype.map.call(cards, function (_, idx) {
        return '<i' + (idx === 0 ? ' class="on"' : '') + '></i>';
      }).join('');
      if (kp.parentNode) kp.parentNode.insertBefore(dots, kp.nextSibling);
    }
    var marcas = dots.querySelectorAll('i');
    function atuDots() {
      if (!kp.isConnected || !cards.length) return;
      var kpRect = kp.getBoundingClientRect();
      var centro = kpRect.left + kpRect.width / 2;
      var melhor = 0, distMin = Infinity;
      for (var i = 0; i < cards.length; i++) {
        var r = cards[i].getBoundingClientRect();
        var d = Math.abs((r.left + r.width / 2) - centro);
        if (d < distMin) { distMin = d; melhor = i; }
      }
      if (kp.scrollLeft <= 2) melhor = 0;
      else if (kp.scrollLeft >= kp.scrollWidth - kp.clientWidth - 2) melhor = cards.length - 1;
      for (var j = 0; j < marcas.length; j++) marcas[j].classList.toggle('on', j === melhor);
    }
    if (!kp._kpiDotsBound) {
      kp._kpiDotsBound = true;
      kp.addEventListener('scroll', atuDots, { passive: true });
    }
    requestAnimationFrame(atuDots);
  }
  A.marcarScrollHint = function (root) {
    root = root || document;
    var els = root.querySelectorAll ? root.querySelectorAll('.passos, .filtros, .m2-chips, .m2-areas, .red-tabs') : [];
    Array.prototype.forEach.call(els, function (el) {
      if (!el._scHintBound) {
        el._scHintBound = true;
        el.addEventListener('scroll', function () { atuHintEl(el); }, { passive: true });
      }
      requestAnimationFrame(function () { atuHintEl(el); });
    });
    var kpisList = root.querySelectorAll ? root.querySelectorAll('.kpis') : [];
    Array.prototype.forEach.call(kpisList, ligarKpiDots);
  };
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    if (resizeTimer) return;
    resizeTimer = requestAnimationFrame(function () {
      resizeTimer = null;
      A.syncTopoAltura();
      A.marcarScrollHint(document);
    });
  });

  /* detecção de celular / navegador interno (WhatsApp/Instagram) e guia de instalação PWA */
  var promptInstall = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); promptInstall = e; });
  A.ambiente = function () {
    var ua = navigator.userAgent || '';
    var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
    var ios = /iPad|iPhone|iPod/i.test(ua) && !window.MSStream;
    var android = /Android/i.test(ua);
    var inApp = /FBAN|FBAV|Instagram|WhatsApp|Line\/|MicroMessenger/i.test(ua);
    return { standalone: standalone, ios: ios, android: android, inApp: inApp };
  };
  A.avisoInApp = function () {
    if (!A.ambiente().inApp) return '';
    return '<div class="alerta-item perigo" style="margin-bottom:14px"><b>⚠ Atenção: você abriu dentro do WhatsApp/Instagram.</b><br>Toque nos <b>3 pontinhos (⋮)</b> ou no ícone da bússola e escolha <b>"Abrir no Chrome"</b> (Android) ou <b>"Abrir no Safari"</b> (iPhone) antes de estudar, senão o seu progresso pode se perder!</div>';
  };
  A.guiaInstalar = function () {
    var amb = A.ambiente();
    var passos = amb.ios
      ? '<h3>No iPhone (use sempre o Safari)</h3><ol class="lista-num"><li>Se abriu pelo WhatsApp, toque no ícone da bússola (<b>Safari</b>) no canto inferior.</li><li>Toque no botão <b>Compartilhar</b> (quadrado com seta para cima ⬆️).</li><li>Role e toque em <b>"Adicionar à Tela de Início"</b> → <b>Adicionar</b>.</li></ol><p class="mute" style="font-size:.84rem;margin-top:8px">Instalar na tela inicial protege seu progresso no iPhone contra limpeza automática do Safari.</p>'
      : '<h3>No Android (use sempre o Google Chrome)</h3><ol class="lista-num"><li>Se abriu pelo WhatsApp, toque nos <b>3 pontinhos (⋮)</b> → <b>"Abrir no Chrome"</b>.</li><li>Toque nos <b>3 pontinhos (⋮)</b> do Chrome no canto superior direito.</li><li>Escolha <b>"Instalar aplicativo"</b> ou <b>"Adicionar à tela inicial"</b>.</li></ol>' +
        '<h3 style="margin-top:16px">No iPhone (use sempre o Safari)</h3><p class="mute" style="font-size:.88rem">Abra no <b>Safari</b> → toque em <b>Compartilhar (⬆️)</b> → <b>"Adicionar à Tela de Início"</b>.</p>';
    var btDireto = promptInstall ? '<div class="acoes"><button class="btn" id="btnInstalarAgora">📲 Instalar aplicativo agora</button></div>' : '';
    var box = A.modal(
      '<div class="olho">Use como aplicativo · funciona até offline</div>' +
      '<h2>Como instalar o Promover ENEM no celular</h2>' +
      A.avisoInApp() +
      btDireto +
      passos +
      '<div class="alerta-item warn" style="margin-top:14px"><b>3 regras para nunca perder seu progresso:</b><br>• Não estude em aba anônima/privada.<br>• Use sempre o mesmo navegador (ou o ícone instalado).<br>• Faça um backup (.json) em <b>💬 Ajuda</b> se quiser guardar uma cópia extra.</div>' +
      '<div class="acoes"><button class="btn sec2" id="fecharGuia">Entendi</button></div>'
    );
    box.querySelector('#fecharGuia').onclick = A.fecharModal;
    var bi = box.querySelector('#btnInstalarAgora');
    if (bi && promptInstall) {
      bi.onclick = function () {
        promptInstall.prompt();
        promptInstall.userChoice.finally(function () { promptInstall = null; A.fecharModal(); });
      };
    }
  };

  /* ilustrações por área (SVG próprio: cores das áreas fixas; traço/destaque adaptam ao tema) */
  A.ICON = {
    mat: '<svg viewBox="0 0 120 120" class="flutua"><circle cx="60" cy="60" r="46" fill="#fff" stroke="var(--svg-traco,#1D2A44)" stroke-width="4"/><path d="M60 60 L60 14 A46 46 0 0 1 103 44 Z" fill="#3D5A98" stroke="var(--svg-traco,#1D2A44)" stroke-width="4"/><path d="M60 60 L103 44 A46 46 0 0 1 86 98 Z" fill="var(--amarelo,#FFD23F)" stroke="var(--svg-traco,#1D2A44)" stroke-width="4"/><text x="40" y="78" font-size="22" font-weight="800" fill="#1D2A44" font-family="sans-serif">x²</text></svg>',
    nat: '<svg viewBox="0 0 120 120" class="flutua"><ellipse cx="60" cy="60" rx="48" ry="18" fill="none" stroke="#2A9D8F" stroke-width="4"/><ellipse cx="60" cy="60" rx="48" ry="18" fill="none" stroke="var(--svg-traco,#1D2A44)" stroke-width="4" transform="rotate(60 60 60)"/><ellipse cx="60" cy="60" rx="48" ry="18" fill="none" stroke="#2A9D8F" stroke-width="4" transform="rotate(120 60 60)"/><circle cx="60" cy="60" r="11" fill="var(--amarelo,#FFD23F)" stroke="var(--svg-traco,#1D2A44)" stroke-width="4"/></svg>',
    hum: '<svg viewBox="0 0 120 120" class="flutua"><circle cx="60" cy="60" r="44" fill="#fff" stroke="var(--svg-traco,#1D2A44)" stroke-width="4"/><path d="M30 46c10-6 18 4 28-2s14-12 26-4M24 70c12 4 20-6 32 0s20 8 38-2" fill="none" stroke="#E8A33D" stroke-width="6" stroke-linecap="round"/><path d="M60 16v88M16 60h88" stroke="#1D2A44" stroke-width="2" opacity=".35"/></svg>',
    ling: '<svg viewBox="0 0 120 120" class="flutua"><path d="M18 30h44v62H18z" fill="#fff" stroke="var(--svg-traco,#1D2A44)" stroke-width="4"/><path d="M62 30h40v62H62z" fill="#FBF7EF" stroke="var(--svg-traco,#1D2A44)" stroke-width="4"/><path d="M28 46h24M28 58h24M28 70h18M72 46h20M72 58h20" stroke="#E4572E" stroke-width="4" stroke-linecap="round"/><path d="M78 6h34v22H90l-8 8v-8h-4z" fill="var(--amarelo,#FFD23F)" stroke="var(--svg-traco,#1D2A44)" stroke-width="3"/></svg>',
    red: '<svg viewBox="0 0 120 120" class="flutua"><rect x="22" y="14" width="64" height="88" rx="6" fill="#fff" stroke="var(--svg-traco,#1D2A44)" stroke-width="4"/><path d="M34 34h40M34 48h40M34 62h28M34 76h34" stroke="#8E5BB5" stroke-width="4" stroke-linecap="round"/><path d="M98 30l8 8-36 36-12 4 4-12z" fill="var(--amarelo,#FFD23F)" stroke="var(--svg-traco,#1D2A44)" stroke-width="4" stroke-linejoin="round"/></svg>',
    inicio: '<svg viewBox="0 0 160 160" class="ilus flutua"><circle cx="80" cy="80" r="62" fill="var(--amarelo,#FFD23F)" stroke="var(--svg-traco,#1D2A44)" stroke-width="4"/><circle cx="80" cy="80" r="40" fill="#fff" stroke="#1D2A44" stroke-width="4"/><circle cx="80" cy="80" r="18" fill="#E4572E" stroke="#1D2A44" stroke-width="4"/><path d="M80 80l52-52" stroke="#1D2A44" stroke-width="6" stroke-linecap="round"/><path d="M126 22l14-2-2 14-10 2z" fill="#3D5A98" stroke="var(--svg-traco,#1D2A44)" stroke-width="3"/></svg>'
  };
  A.iconeArea = function (area) { return A.ICON[area] || A.ICON.inicio; };

  /* casca com topo e navegação */
  A.shell = function (html, ativo) {
    var it = [['', 'Início', '🏠'], ['ciclo', 'Meu ciclo', '🔄'], ['biblioteca', 'Biblioteca', '📚'], ['simulados', 'Simulados', '📊'], ['erros', 'Erros', '📒'], ['redacao', 'Redação', '📝']];
    var nav = it.map(function (x) { return '<a href="#/' + x[0] + '" class="' + (ativo === x[0] ? 'on' : '') + '"><span class="nav-ico" aria-hidden="true">' + x[2] + '</span> <span class="txt">' + x[1] + '</span></a>'; }).join('');
    nav += '<a href="#/enviar" class="zap"><span class="nav-ico" aria-hidden="true">💬</span> <span class="txt">Ajuda</span></a>';
    var temaAtual = (window.TEMAS && typeof window.TEMAS.atual === 'function') ? window.TEMAS.atual() : { nome: 'Papel Clássico' };
    var lembOn = !!(A.S && A.S.rotina && A.S.rotina.ativo && A.lembretes && A.lembretes.statusPermissao() === 'granted');
    nav += '<button type="button" class="tema-btn" id="btnTutorial" aria-label="Como usar o site" title="Como usar o site (guia rápido de 30s)">?</button>';
    if (A.S && A.S.perfil && typeof E.constanciaSemana === 'function') {
      var constNav = E.constanciaSemana(A.S);
      var conqNav = (typeof E.conquistas === 'function') ? E.conquistas(A.S) : [];
      var desbNav = conqNav.filter(function (c) { return c.ok; }).length;
      var totNav = conqNav.length || 8;
      nav += '<button type="button" class="nav-fogo' + (constNav.estudouHoje ? ' on' : '') + '" id="btnFogo" aria-label="Ofensiva: ' + constNav.sequencia + ' dia(s), ' + desbNav + ' de ' + totNav + ' conquistas" title="Ofensiva: ' + constNav.sequencia + ' dia(s) · 🛡️ ' + constNav.escudosSemana + ' folga(s)/sem · ' + (constNav.estudouHoje ? '✓ Estudou hoje' : 'Ainda não estudou hoje') + ' · Clique para abrir Conquistas"><span>🔥 ' + constNav.sequencia + '</span><span class="fogo-sep" aria-hidden="true"></span><span class="fogo-med">🏅 ' + desbNav + '/' + totNav + '</span></button>';
    }
    var somOn = !(A.motivacao && A.motivacao.somAtivo && !A.motivacao.somAtivo());
    nav += '<button type="button" class="tema-btn" id="btnSom" aria-label="' + (somOn ? 'Silenciar micro-sons de estudo' : 'Ativar micro-sons de estudo') + '" title="' + (somOn ? 'Micro-sons ativados (clique para silenciar)' : 'Micro-sons silenciados (clique para ativar)') + '">' + (somOn ? '🔊' : '🔇') + '</button>';
    nav += '<button type="button" class="tema-btn lemb-btn' + (lembOn ? ' on' : '') + '" id="btnLembretes" aria-label="Horários e notificações" title="' + (lembOn ? 'Lembretes ativos · Clique para editar horários' : 'Horários de estudo, redação e notificações') + '">🔔</button>';
    if (window.CLOUD && window.CLOUD.ativo) {
      var stC = window.CLOUD.statusSync ? window.CLOUD.statusSync() : 'idle';
      var icC = window.CLOUD.iconeSync ? window.CLOUD.iconeSync() : '☁️';
      var txC = window.CLOUD.textoSync ? window.CLOUD.textoSync() : 'Conta e nuvem';
      nav += '<button type="button" class="tema-btn' + (stC === 'offline' || stC === 'error' || stC === 'conflict' ? ' sync-warn' : '') + (stC === 'syncing' || stC === 'pending' ? ' sync-busy' : '') + '" id="btnConta" aria-label="' + A.esc(txC) + '" title="' + A.esc(txC) + ' · Clique para ver sua conta">' + icC + '</button>';
    }
    nav += '<button type="button" class="tema-btn" id="btnTema" aria-label="Escolher tema. Atual: ' + A.esc(temaAtual.nome) + '" title="Temas · atual: ' + A.esc(temaAtual.nome) + ' (clique para escolher)">🎨</button>';
    A.app().innerHTML = '<header class="topo"><div class="wrap"><a class="marca" href="#/"><b><em>Promover</em> ENEM</b></a><nav class="nav">' + nav + '</nav></div></header><main class="wrap">' + html + '<p class="rodape">Promover ENEM · ' + M.enem.ano + ' · ' + (window.CLOUD && window.CLOUD.ativo && !(window.CLOUD.modoVisitante && window.CLOUD.modoVisitante()) ? 'Sincronizado na nuvem e disponível offline.' : 'Seu progresso fica salvo só neste aparelho.') + '</p></main>';
    var btTut = document.getElementById('btnTutorial'); if (btTut) btTut.onclick = function () { if (A.tutorial && A.tutorial.iniciarTour) A.tutorial.iniciarTour(); };
    var btFogo = document.getElementById('btnFogo'); if (btFogo) btFogo.onclick = function () { if (A.motivacao && A.motivacao.abrirModalConquistas) A.motivacao.abrirModalConquistas(A.S); };
    var btSom = document.getElementById('btnSom'); if (btSom) btSom.onclick = function () { if (A.motivacao && A.motivacao.toggleSom) A.motivacao.toggleSom(); };
    var btL = document.getElementById('btnLembretes'); if (btL) btL.onclick = function () { if (A.lembretes) A.lembretes.abrirModal(); };
    var btC = document.getElementById('btnConta'); if (btC) btC.onclick = function () { if (window.CLOUD && window.CLOUD.abrirConta) window.CLOUD.abrirConta(); };
    var bt = document.getElementById('btnTema'); if (bt) bt.onclick = A.abrirTemas;
    A.topo();
    A.syncTopoAltura();
    A.marcarScrollHint(A.app());
  };

  /* trava de scroll, foco preso e confirmação */
  A.atualizarTravaScroll = function () {
    var aberto = !!(document.getElementById('modal') || document.getElementById('qZoom') || document.getElementById('propModal') || document.getElementById('tourOverlay'));
    document.documentElement.classList.toggle('modal-aberto', aberto);
    document.body.classList.toggle('modal-aberto', aberto);
  };
  function focaveis(el) {
    return Array.prototype.filter.call(
      el.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'),
      function (n) { return n.offsetParent !== null || n === document.activeElement; }
    );
  }
  A.ativarFocoDialogo = function (container) {
    if (!container) return function () {};
    setTimeout(function () {
      if (!container.isConnected) return;
      var fs = focaveis(container);
      if (fs.length) {
        try { fs[0].focus({ preventScroll: true }); } catch (e) { fs[0].focus(); }
      } else {
        container.setAttribute('tabindex', '-1');
        try { container.focus({ preventScroll: true }); } catch (e) { container.focus(); }
      }
    }, 20);
    var trap = function (e) {
      if (e.key !== 'Tab' || !container.isConnected) return;
      var fs = focaveis(container);
      if (!fs.length) return;
      var prim = fs[0], ult = fs[fs.length - 1];
      if (e.shiftKey && (document.activeElement === prim || !container.contains(document.activeElement))) {
        e.preventDefault(); ult.focus();
      } else if (!e.shiftKey && (document.activeElement === ult || !container.contains(document.activeElement))) {
        e.preventDefault(); prim.focus();
      }
    };
    window.addEventListener('keydown', trap);
    return function () { window.removeEventListener('keydown', trap); };
  };

  /* modal, confirmação, toast e confete */
  var escModalFn = null, trapModalOff = null, modalPrevFocus = null;
  A.modal = function (html) {
    var jaAberto = !!document.getElementById('modal');
    if (!jaAberto) modalPrevFocus = document.activeElement;
    if (escModalFn) { window.removeEventListener('keydown', escModalFn); escModalFn = null; }
    if (trapModalOff) { trapModalOff(); trapModalOff = null; }
    var ant = document.getElementById('modal'); if (ant) ant.remove();
    var d = document.createElement('div');
    d.className = 'modal-fundo'; d.id = 'modal';
    d.innerHTML = '<div class="modal card" role="dialog" aria-modal="true">' + html + '</div>';
    d.addEventListener('click', function (e) { if (e.target === d) A.fecharModal(); });
    escModalFn = function (e) { if (e.key === 'Escape' && !document.getElementById('qZoom') && !document.getElementById('propModal') && !document.getElementById('tourOverlay')) A.fecharModal(); };
    window.addEventListener('keydown', escModalFn);
    document.body.appendChild(d);
    A.atualizarTravaScroll();
    trapModalOff = A.ativarFocoDialogo(d.firstChild);
    return d.firstChild;
  };
  A.fecharModal = function () {
    if (A.fecharZoom) A.fecharZoom();
    if (A.fecharProposta) A.fecharProposta();
    if (A.tutorial && A.tutorial.fecharTour) A.tutorial.fecharTour(false);
    var m = document.getElementById('modal'); if (m) m.remove();
    if (escModalFn) { window.removeEventListener('keydown', escModalFn); escModalFn = null; }
    if (trapModalOff) { trapModalOff(); trapModalOff = null; }
    A.atualizarTravaScroll();
    var pf = modalPrevFocus; modalPrevFocus = null;
    if (pf && pf.isConnected && typeof pf.focus === 'function') {
      try { pf.focus({ preventScroll: true }); } catch (e) {}
    }
  };
  A.confirmar = function (opts) {
    opts = opts || {};
    var box = A.modal(
      '<div class="olho">' + A.esc(opts.olho || 'Confirmação') + '</div>' +
      '<h2>' + A.esc(opts.titulo || 'Tem certeza?') + '</h2>' +
      '<p class="mute">' + A.esc(opts.texto || '') + '</p>' +
      '<div class="acoes" style="justify-content:flex-end">' +
      '<button type="button" class="btn sec2" id="cfCanc">' + A.esc(opts.labelCancelar || 'Cancelar') + '</button>' +
      '<button type="button" class="btn' + (opts.perigo === false ? '' : ' perigo') + '" id="cfOk">' + A.esc(opts.labelOk || 'Confirmar') + '</button>' +
      '</div>'
    );
    box.querySelector('#cfCanc').onclick = function () {
      A.fecharModal();
      if (opts.onCancelar) opts.onCancelar();
    };
    box.querySelector('#cfOk').onclick = function () {
      A.fecharModal();
      if (opts.onConfirmar) opts.onConfirmar();
    };
    return box;
  };
  var toastTimer = null;
  A.toast = function (t) {
    var d = document.getElementById('toastLive');
    if (!d) {
      d = document.createElement('div');
      d.id = 'toastLive';
      d.className = 'toast';
      d.setAttribute('role', 'status');
      d.setAttribute('aria-live', 'polite');
      d.setAttribute('aria-atomic', 'true');
      document.body.appendChild(d);
    }
    d.textContent = t;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      if (d && d.parentNode) d.remove();
      toastTimer = null;
    }, 2800);
  };
  A.confete = function () {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cores = ['#FFD23F', '#E4572E', '#2A9D8F', '#3D5A98', '#8E5BB5', '#2BA36B'];
    for (var i = 0; i < 70; i++) {
      var c = document.createElement('i'); c.className = 'confete';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = cores[i % cores.length];
      c.style.animationDuration = (1.8 + Math.random() * 1.8) + 's';
      c.style.animationDelay = (Math.random() * .4) + 's';
      c.style.borderRadius = i % 3 ? '2px' : '50%';
      document.body.appendChild(c);
      (function (el) { setTimeout(function () { el.remove(); }, 4200); })(c);
    }
  };

  /* roda do ciclo */
  A.roda = function (s) {
    var v = s.ciclo.volta; if (!v) return '';
    var n = v.itens.length, R = 46, cx = 60, cy = 60, gap = n > 1 ? 0.06 : 0, out = '';
    var atual = E.proximo(s);
    v.itens.forEach(function (it, i) {
      var a0 = (i / n) * Math.PI * 2 - Math.PI / 2 + gap / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2 - gap / 2;
      var x0 = cx + R * Math.cos(a0), y0 = cy + R * Math.sin(a0), x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
      var large = (a1 - a0) > Math.PI ? 1 : 0;
      var r = E.rotulo(it), feito = v.feitos.indexOf(it) >= 0, disp = E.disponivel(it);
      var op = feito ? 1 : (disp ? 0.32 : 0.12);
      out += '<path class="seg' + (it === atual ? ' atual' : '') + '" d="M' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' A' + R + ' ' + R + ' 0 ' + large + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + '" fill="none" stroke="' + r.cor + '" stroke-width="13" stroke-linecap="butt" opacity="' + op + '"><title>' + A.esc(r.materia + ' · ' + r.titulo) + '</title></path>';
    });
    out = '<circle class="roda-ext" cx="60" cy="60" r="' + (R + 9) + '"/><circle class="roda-int" cx="60" cy="60" r="' + (R - 9) + '"/>' + out;
    return '<div class="roda-wrap"><svg viewBox="0 0 120 120" aria-label="Roda do ciclo">' + out + '</svg><div class="roda-centro"><b>' + v.feitos.length + '/' + n + '</b><span>volta ' + v.n + '</span></div></div>';
  };

  /* bloco de lista (assunto sem questões publicadas também abre: lá dá para marcar "Estudei por fora") */
  A.bloco = function (s, it, i, extra) {
    var v = s.ciclo.volta, r = E.rotulo(it), feito = v && v.feitos.indexOf(it) >= 0, disp = E.disponivel(it), agora = it === E.proximo(s);
    var href = it === 'rev' ? '#/erros' : it === 'red-livre' ? '#/redacao' : '#/missao/' + it;
    var reg = s.missoes[it], porFora = reg && reg.feita && !reg.total;
    var tag = feito ? '<span class="tag ok">✓ ' + (porFora ? 'por fora' : 'feito') + '</span>' : !disp ? '<span class="tag breve">questões em breve · etapa ' + r.etapa + '</span>' : agora ? '<span class="tag re">agora</span>' : '';
    var cls = 'bloco' + (feito ? ' feito' : '') + (!disp ? ' breve' : '') + (agora ? ' agora' : '');
    return '<a class="' + cls + '" style="--c:' + r.cor + '" href="' + href + '"><span class="num">' + (feito ? '✓' : (i + 1)) + '</span><span class="info"><small>' + A.esc(r.materia) + '</small><b>' + A.esc(r.titulo) + '</b></span>' + tag + (extra || '') + '</a>';
  };

  /* "Estudei por fora": marca o assunto como concluído no ciclo, com a fonte opcional.
     depois(): chamado para redesenhar a tela de onde o aluno veio. */
  A.FONTES = ['Livro/Apostila', 'Videoaula', 'Cursinho/Aula', 'Outro'];
  A.estudeiFora = function (id, depois) {
    var x = E.assunto(id); if (!x) return;
    var pub = !!x.a.pub;
    var box = A.modal('<div class="olho">Estudei por fora · ' + A.esc(x.m.nome) + '</div><h2>' + A.esc(x.a.nome) + '</h2>' +
      '<p class="mute">Estudou este assunto no livro, na apostila, numa videoaula ou no cursinho? Marque aqui para o ciclo seguir em frente. A teoria e as questões do site continuam abertas para quando você quiser revisar.</p>' +
      '<label class="olho" for="exFonte" style="display:block;margin-top:14px">Onde você estudou? (opcional)</label>' +
      '<div class="acoes" style="margin-top:8px">' + A.FONTES.map(function (f) { return '<button class="btn peq sec2" data-f="' + f + '">' + f + '</button>'; }).join('') + '</div>' +
      '<input class="campo" id="exFonte" maxlength="40" placeholder="ou escreva (ex.: apostila do cursinho)" style="margin-top:10px;font-size:1rem">' +
      '<div class="acoes"><button class="btn" id="exOk">✓ Marcar como concluído agora</button>' +
      (pub ? '<button class="btn sec2" id="exQ">Ir direto para as questões →</button>' : '') + '</div>' +
      (pub ? '<p class="mute" style="font-size:.82rem;margin-top:10px">"Ir direto para as questões" pula a teoria e abre o Praticar. Ao terminar, o assunto conta como concluído e os acertos entram no seu progresso.</p>'
           : '<p class="mute" style="font-size:.82rem;margin-top:10px">As questões deste assunto entram no site na etapa ' + (x.a.etapa || x.m.etapa) + '. Depois que elas saírem, você pode praticar quando quiser.</p>') +
      '<div class="acoes"><button class="linkbtn" id="exC">Cancelar</button></div>');
    var campo = box.querySelector('#exFonte');
    Array.prototype.forEach.call(box.querySelectorAll('[data-f]'), function (b) {
      b.onclick = function () {
        Array.prototype.forEach.call(box.querySelectorAll('[data-f]'), function (o) { o.classList.toggle('sec2', o !== b); });
        var f = b.getAttribute('data-f');
        if (f === 'Outro') { campo.value = ''; campo.focus(); } else campo.value = f;
      };
    });
    box.querySelector('#exC').onclick = A.fecharModal;
    box.querySelector('#exOk').onclick = function () {
      E.concluirExterno(A.S, id, { fonte: campo.value }); A.salvar(); A.fecharModal();
      A.toast('✓ Marcado como estudado por fora');
      if (depois) depois();
    };
    var q = box.querySelector('#exQ');
    if (q) q.onclick = function () {
      A.abrirEm = { id: id, etapa: 'praticar', fonte: campo.value.trim() };
      A.fecharModal();
      A.go('/missao/' + id);
    };
  };

  /* carregar missão */
  window.MISSOES = window.MISSOES || {};
  A.carregarMissao = function (id) {
    return new Promise(function (ok, erro) {
      if (window.MISSOES[id]) return ok(window.MISSOES[id]);
      var sc = document.createElement('script'), fim = false;
      sc.src = 'missoes/' + id + '.js?v=' + M.versao;
      sc.onload = function () { fim = true; window.MISSOES[id] ? ok(window.MISSOES[id]) : erro(new Error('vazio')); };
      sc.onerror = function () { fim = true; sc.remove(); erro(new Error('não encontrada')); };
      setTimeout(function () { if (!fim && !window.MISSOES[id]) { sc.remove(); erro(new Error('tempo esgotado: verifique a internet e abra de novo')); } }, 15000);
      document.head.appendChild(sc);
    });
  };

  /* helper resiliente para Chart.js (aguarda load se defer ainda não terminou; fallback se offline) */
  A.comChart = function (fn, fallback) {
    if (window.Chart) return fn(window.Chart);
    if (document.readyState !== 'complete') {
      window.addEventListener('load', function () {
        if (window.Chart) fn(window.Chart);
        else if (fallback) fallback();
      }, { once: true });
    } else if (fallback) {
      fallback();
    }
  };

  /* renderiza gráfico compacto em questão (Chart.js ou tabela HTML offline) */
  var PALETA_GRAF = ['#3D5A98', '#E4572E', '#2A9D8F', '#8E5BB5', '#E8A33D'];
  A.renderGraficoQuestao = function (box, g) {
    if (!box || !g) return;
    var xs = g.x || [];
    var series = Array.isArray(g.series) && g.series.length
      ? g.series
      : [{ label: g.yLabel || 'Valor', data: g.y || [] }];

    function fallbackTabela() {
      var ths = '<th>' + A.esc(g.xLabel || 'X') + '</th>' + series.map(function (s, idx) {
        return '<th>' + A.esc(s.label || ('Série ' + (idx + 1))) + '</th>';
      }).join('');
      var trs = xs.map(function (xv, i) {
        return '<tr><td>' + A.esc(xv) + '</td>' + series.map(function (s) {
          var v = s.data && s.data[i] != null ? s.data[i] : '—';
          return '<td>' + A.esc(v) + '</td>';
        }).join('') + '</tr>';
      }).join('');
      box.innerHTML = '<table class="q-tab"><tr>' + ths + '</tr>' + trs + '</table>';
    }

    A.comChart(function (ChartLib) {
      if (!box.isConnected) return;
      box.innerHTML = '<canvas></canvas>';
      var ctx = box.querySelector('canvas').getContext('2d');
      var tipo = g.tipo === 'bar' ? 'bar' : 'line';
      new ChartLib(ctx, {
        type: tipo,
        data: {
          labels: xs,
          datasets: series.map(function (s, idx) {
            var cor = s.cor || PALETA_GRAF[idx % PALETA_GRAF.length];
            return {
              label: s.label || g.yLabel || ('Série ' + (idx + 1)),
              data: s.data || [],
              borderColor: cor,
              backgroundColor: tipo === 'bar' ? cor + 'CC' : cor + '22',
              borderWidth: 2.5,
              tension: g.suave ? 0.3 : 0,
              pointRadius: tipo === 'line' ? 4 : 0,
              pointBackgroundColor: '#fff',
              pointBorderWidth: 2
            };
          })
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: series.length > 1, position: 'top' },
            title: g.titulo ? { display: true, text: g.titulo, color: '#1D2A44' } : { display: false }
          },
          scales: {
            x: { title: g.xLabel ? { display: true, text: g.xLabel, color: '#1D2A44', font: { weight: 'bold' } } : { display: false } },
            y: {
              beginAtZero: g.zero !== false,
              title: g.yLabel ? { display: true, text: g.yLabel, color: '#1D2A44', font: { weight: 'bold' } } : { display: false }
            }
          }
        }
      });
    }, fallbackTabela);
  };

  /* questão interativa: chama onFim(acertou, letra) depois da verificação */
  var keyQuestaoFn = null, keyNextFn = null, keyNextTimer = null;
  A.limparTecladoQuestao = function () {
    if (keyQuestaoFn) { window.removeEventListener('keydown', keyQuestaoFn); keyQuestaoFn = null; }
    if (keyNextTimer) { clearTimeout(keyNextTimer); keyNextTimer = null; }
    if (keyNextFn) { window.removeEventListener('keydown', keyNextFn); keyNextFn = null; }
  };
  A.teclaAvancar = function (btn) {
    if (!btn) return;
    if (keyNextTimer) { clearTimeout(keyNextTimer); keyNextTimer = null; }
    if (keyNextFn) { window.removeEventListener('keydown', keyNextFn); keyNextFn = null; }
    keyNextTimer = setTimeout(function () {
      keyNextTimer = null;
      if (!btn.isConnected) return;
      keyNextFn = function (e) {
        if (e.key !== 'Enter' || e.repeat || !btn.isConnected) return;
        if (document.getElementById('modal') || document.getElementById('qZoom') || document.getElementById('propModal') || document.getElementById('tourOverlay')) return;
        var ae = document.activeElement;
        var tag = (ae && ae.tagName) || '';
        if (ae && ae !== document.body && (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A')) return;
        e.preventDefault();
        A.limparTecladoQuestao();
        btn.click();
      };
      window.addEventListener('keydown', keyNextFn);
    }, 60);
  };
  /* renderiza imagem (string ou {src, alt, legenda}) com toque/clique para ampliar */
  A.renderImagem = function (im) {
    if (!im) return '';
    var src = typeof im === 'string' ? im : im.src;
    if (!src) return '';
    var alt = (im && im.alt) || 'Figura ilustrativa';
    var leg = (im && im.legenda) || '';
    return '<figure class="q-img"><img src="' + A.esc(src) + '" alt="' + A.esc(alt) + '" loading="lazy">' +
      '<figcaption>' + (leg ? A.esc(leg) + ' ' : '') + '<span class="q-img-hint">🔍 toque para ampliar</span></figcaption></figure>';
  };
  var escZoomFn = null, trapZoomOff = null, zoomPrevFocus = null;
  A.fecharZoom = function () {
    var z = document.getElementById('qZoom'); if (z) z.remove();
    if (escZoomFn) { window.removeEventListener('keydown', escZoomFn); escZoomFn = null; }
    if (trapZoomOff) { trapZoomOff(); trapZoomOff = null; }
    A.atualizarTravaScroll();
    var pf = zoomPrevFocus; zoomPrevFocus = null;
    if (pf && pf.isConnected && typeof pf.focus === 'function') {
      try { pf.focus({ preventScroll: true }); } catch (e) {}
    }
  };
  document.addEventListener('click', function (e) {
    var img = e.target && e.target.closest ? e.target.closest('.q-img img') : null;
    if (!img || e.target.closest('.q-zoom-modal')) return;
    var fig = img.closest('figure');
    var capEl = fig ? fig.querySelector('figcaption') : null;
    var capTxt = capEl ? capEl.textContent.replace(/🔍\s*toque para ampliar\s*$/i, '').trim() : '';
    var abertoAntes = !!document.getElementById('qZoom');
    if (!abertoAntes) zoomPrevFocus = document.activeElement;
    if (escZoomFn) { window.removeEventListener('keydown', escZoomFn); escZoomFn = null; }
    if (trapZoomOff) { trapZoomOff(); trapZoomOff = null; }
    var antZ = document.getElementById('qZoom'); if (antZ) antZ.remove();
    var d = document.createElement('div');
    d.className = 'zoom-fundo'; d.id = 'qZoom';
    d.innerHTML = '<div class="card q-zoom-modal" role="dialog" aria-modal="true" aria-label="Imagem ampliada">' +
      '<figure style="margin:0"><img src="' + A.esc(img.getAttribute('src')) + '" alt="' + A.esc(img.getAttribute('alt') || 'Figura ampliada') + '">' +
      (capTxt ? '<figcaption>' + A.esc(capTxt) + '</figcaption>' : '') + '</figure>' +
      '<div class="acoes" style="justify-content:center;margin-top:10px"><button type="button" class="btn peq sec2" id="fecharZoom">Fechar</button></div></div>';
    d.addEventListener('click', function (ev) { if (ev.target === d) A.fecharZoom(); });
    d.querySelector('#fecharZoom').onclick = A.fecharZoom;
    escZoomFn = function (ev) { if (ev.key === 'Escape') { ev.preventDefault(); A.fecharZoom(); } };
    window.addEventListener('keydown', escZoomFn);
    document.body.appendChild(d);
    A.atualizarTravaScroll();
    trapZoomOff = A.ativarFocoDialogo(d.firstChild);
  });

  A.questao = function (el, q, opts, onFim) {
    opts = opts || {};
    var letras = Object.keys(q.alternativas), escolha = null, travada = false;
    var imgHtml = A.renderImagem(q.imagem);
    el.innerHTML = '<div class="q">' + (q.ano ? '<div class="ano">' + A.esc(q.ano) + (opts.rotulo ? ' · ' + A.esc(opts.rotulo) : '') + '</div>' : '') +
      '<div class="enun">' + q.enunciado + '</div>' +
      imgHtml +
      (q.grafico ? '<div class="q-graf"></div>' : '') +
      '<div class="alts">' +
      letras.map(function (l) { return '<button class="alt" data-l="' + l + '"><span class="l">' + l + '</span><span>' + q.alternativas[l] + '</span></button>'; }).join('') +
      '</div><div class="acoes"><button class="btn verif" disabled>Verificar resposta</button></div><div class="fb"></div></div>';
    if (q.grafico) A.renderGraficoQuestao(el.querySelector('.q-graf'), q.grafico);
    var bts = el.querySelectorAll('.alt'), verif = el.querySelector('.verif');
    function selecionar(l) {
      if (travada) return;
      escolha = l;
      Array.prototype.forEach.call(bts, function (x) { x.classList.toggle('sel', x.getAttribute('data-l') === l); });
      verif.disabled = false;
    }
    Array.prototype.forEach.call(bts, function (b) {
      b.addEventListener('click', function () { selecionar(b.getAttribute('data-l')); });
    });
    function verificar() {
      if (!escolha || travada) return;
      travada = true;
      A.limparTecladoQuestao();
      var ok = escolha === q.correta;
      if (ok && !(opts && opts.semSomAuto) && A.motivacao) {
        if (A.motivacao.som) A.motivacao.som('acerto');
        if (A.motivacao.flutuar) A.motivacao.flutuar('+1 Acerto ✓', 'acerto');
      }
      Array.prototype.forEach.call(bts, function (x) {
        x.disabled = true; var l = x.getAttribute('data-l');
        if (l === q.correta) x.classList.add('certa');
        else if (l === escolha) x.classList.add('errada');
      });
      verif.parentNode.remove();
      if (!opts.semComentario) {
        el.querySelector('.fb').innerHTML = '<div class="feedback ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '✓ Acertou!' : '✕ Quase lá — resposta correta: ' + q.correta) + '</b>' + (q.comentario ? '<span>' + q.comentario + '</span>' : '') + '</div>';
      }
      onFim && onFim(ok, escolha);
    }
    verif.addEventListener('click', verificar);
    if (!opts.semTeclado) {
      A.limparTecladoQuestao();
      keyQuestaoFn = function (e) {
        if (!el.isConnected || travada || document.getElementById('modal') || document.getElementById('qZoom') || document.getElementById('propModal') || document.getElementById('tourOverlay')) return;
        var tag = (document.activeElement && document.activeElement.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        var k = String(e.key || '').toUpperCase();
        if (letras.indexOf(k) >= 0) { e.preventDefault(); selecionar(k); }
        else if (e.key === 'Enter' && escolha) { e.preventDefault(); verificar(); }
      };
      window.addEventListener('keydown', keyQuestaoFn);
    }
  };
})();
