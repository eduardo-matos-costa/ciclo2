/* Sistema de temas compartilhado: 7 predefinições (3 claras + 4 escuras, incluindo All Black Alto Contraste).
   Separa cores FIXAS (áreas do ENEM e semântica certo/errado) das cores ADAPTÁVEIS (fundo, superfícies, texto, destaque, bordas e gráficos). */
(function () {
  'use strict';

  var STORAGE_KEY = 'promover_tema';
  var AREAS_FIXAS = [
    { id: 'ling', nome: 'Ling', cor: '#E4572E' },
    { id: 'hum', nome: 'Hum', cor: '#E8A33D' },
    { id: 'nat', nome: 'Nat', cor: '#2A9D8F' },
    { id: 'mat', nome: 'Mat', cor: '#3D5A98' },
    { id: 'red', nome: 'Red', cor: '#8E5BB5' }
  ];

  var LISTA = [
    {
      id: 'allblack',
      nome: 'All Black · Alto Contraste',
      modo: 'dark',
      icone: '⬛',
      badge: 'Alto contraste',
      desc: 'Preto puro (#000) com texto branco e destaque elétrico de máximo contraste',
      themeColor: '#000000',
      preview: ['#000000', '#0A0A0D', '#FFFFFF', '#FFE600'],
      destaque: true
    },
    {
      id: 'light',
      nome: 'Papel Clássico',
      modo: 'light',
      icone: '☀️',
      desc: 'Visual original em papel creme com marca-texto amarelo',
      themeColor: '#1D2A44',
      preview: ['#FBF7EF', '#FFFFFF', '#1D2A44', '#FFD23F']
    },
    {
      id: 'sepia',
      nome: 'Caderno Sépia',
      modo: 'light',
      icone: '📜',
      desc: 'Tom pergaminho quente para leitura prolongada com menos brilho',
      themeColor: '#2C2117',
      preview: ['#F4ECD8', '#FBF6EA', '#2C2117', '#F0A43B']
    },
    {
      id: 'menta',
      nome: 'Folha Sálvia',
      modo: 'light',
      icone: '🌿',
      desc: 'Claro suave em verde botânico com destaque menta',
      themeColor: '#133128',
      preview: ['#EEF6F2', '#FFFFFF', '#133128', '#34D399']
    },
    {
      id: 'dark',
      nome: 'Noite Azul',
      modo: 'dark',
      icone: '🌙',
      desc: 'Escuro clássico azul-marinho com destaque amarelo',
      themeColor: '#111827',
      preview: ['#111827', '#182234', '#F1F5F9', '#FFD23F']
    },
    {
      id: 'oceano',
      nome: 'Oceano Ciano',
      modo: 'dark',
      icone: '🌊',
      desc: 'Azul-petróleo profundo com destaque ciano luminoso',
      themeColor: '#07131E',
      preview: ['#07131E', '#0D1F30', '#ECFEFF', '#38BDF8']
    },
    {
      id: 'roxo',
      nome: 'Violetta Noturna',
      modo: 'dark',
      icone: '🔮',
      desc: 'Escuro ameixa elegante com destaque lavanda claro',
      themeColor: '#140F1F',
      preview: ['#140F1F', '#1D162C', '#F5F3FF', '#D8B4FE']
    }
  ];

  var CHART_CORES = {
    allblack: {
      texto: '#FFFFFF',
      grade: 'rgba(255,255,255,0.22)',
      linhaPri: '#FFE600',
      areaFill: 'rgba(255,230,0,0.20)',
      pontoBorda: '#000000',
      pontoFundo: '#0A0A0D',
      pontoFill: '#FFE600',
      bordaBarra: '#FFFFFF',
      linhaSim: '#38BDF8',
      linhaSimFill: 'rgba(56,189,248,0.22)',
      linhaRed: '#C084FC',
      linhaRedFill: 'rgba(192,132,252,0.22)'
    },
    dark: {
      texto: '#E2E8F0',
      grade: 'rgba(241,245,249,0.14)',
      linhaPri: '#FFD23F',
      areaFill: 'rgba(255,210,63,0.24)',
      pontoBorda: '#0F172A',
      pontoFundo: '#1E293B',
      pontoFill: '#FFD23F',
      bordaBarra: '#E2E8F0',
      linhaSim: '#60A5FA',
      linhaSimFill: 'rgba(96,165,250,0.22)',
      linhaRed: '#C084FC',
      linhaRedFill: 'rgba(192,132,252,0.20)'
    },
    oceano: {
      texto: '#E2E8F0',
      grade: 'rgba(224,242,254,0.16)',
      linhaPri: '#38BDF8',
      areaFill: 'rgba(56,189,248,0.22)',
      pontoBorda: '#07131E',
      pontoFundo: '#0D1F30',
      pontoFill: '#38BDF8',
      bordaBarra: '#ECFEFF',
      linhaSim: '#38BDF8',
      linhaSimFill: 'rgba(56,189,248,0.22)',
      linhaRed: '#C084FC',
      linhaRedFill: 'rgba(192,132,252,0.20)'
    },
    roxo: {
      texto: '#E2E8F0',
      grade: 'rgba(237,233,254,0.16)',
      linhaPri: '#D8B4FE',
      areaFill: 'rgba(216,180,254,0.22)',
      pontoBorda: '#140F1F',
      pontoFundo: '#1D162C',
      pontoFill: '#D8B4FE',
      bordaBarra: '#F5F3FF',
      linhaSim: '#38BDF8',
      linhaSimFill: 'rgba(56,189,248,0.20)',
      linhaRed: '#D8B4FE',
      linhaRedFill: 'rgba(216,180,254,0.24)'
    },
    light: {
      texto: '#4A5672',
      grade: 'rgba(29,42,68,0.10)',
      linhaPri: '#1D2A44',
      areaFill: 'rgba(255,210,63,0.35)',
      pontoBorda: '#1D2A44',
      pontoFundo: '#FFFFFF',
      pontoFill: '#FFD23F',
      bordaBarra: '#1D2A44',
      linhaSim: '#3D5A98',
      linhaSimFill: 'rgba(61,90,152,0.18)',
      linhaRed: '#8E5BB5',
      linhaRedFill: 'rgba(142,91,181,0.18)'
    },
    sepia: {
      texto: '#5E4B3B',
      grade: 'rgba(44,33,23,0.12)',
      linhaPri: '#2C2117',
      areaFill: 'rgba(240,164,59,0.28)',
      pontoBorda: '#2C2117',
      pontoFundo: '#FBF6EA',
      pontoFill: '#F0A43B',
      bordaBarra: '#2C2117',
      linhaSim: '#3D5A98',
      linhaSimFill: 'rgba(61,90,152,0.16)',
      linhaRed: '#8E5BB5',
      linhaRedFill: 'rgba(142,91,181,0.16)'
    },
    menta: {
      texto: '#3B5B51',
      grade: 'rgba(19,49,40,0.11)',
      linhaPri: '#133128',
      areaFill: 'rgba(52,211,153,0.26)',
      pontoBorda: '#133128',
      pontoFundo: '#FFFFFF',
      pontoFill: '#34D399',
      bordaBarra: '#133128',
      linhaSim: '#2A9D8F',
      linhaSimFill: 'rgba(42,157,143,0.18)',
      linhaRed: '#8E5BB5',
      linhaRedFill: 'rgba(142,91,181,0.16)'
    }
  };

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function porId(id) {
    for (var i = 0; i < LISTA.length; i++) {
      if (LISTA[i].id === id) return LISTA[i];
    }
    for (var j = 0; j < LISTA.length; j++) {
      if (LISTA[j].id === 'light') return LISTA[j];
    }
    return LISTA[0];
  }

  function atual() {
    var attr = '';
    try { attr = document.documentElement.getAttribute('data-theme') || ''; } catch (e) {}
    if (attr) return porId(attr);
    try { return porId(localStorage.getItem(STORAGE_KEY) || 'light'); } catch (e) { return porId('light'); }
  }

  function atualizarBotoes(preset) {
    var ids = ['btnTema', 'btnTemaProf'];
    for (var i = 0; i < ids.length; i++) {
      var b = document.getElementById(ids[i]);
      if (!b) continue;
      b.textContent = '🎨';
      b.title = 'Temas · atual: ' + preset.nome + ' (clique para escolher)';
      b.setAttribute('aria-label', 'Escolher tema. Atual: ' + preset.nome);
    }
  }

  function atualizarMetaThemeColor(preset) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    meta.setAttribute('content', preset.themeColor);
  }

  function aplicar(id) {
    var preset = porId(id);
    document.documentElement.setAttribute('data-theme', preset.id);
    document.documentElement.setAttribute('data-mode', preset.modo);
    try { localStorage.setItem(STORAGE_KEY, preset.id); } catch (e) {}
    atualizarMetaThemeColor(preset);
    atualizarBotoes(preset);
    try {
      window.dispatchEvent(new CustomEvent('promover:tema', {
        detail: { id: preset.id, dark: preset.modo === 'dark', modo: preset.modo, tema: preset }
      }));
    } catch (e) {}
    return preset;
  }

  function chartCores() {
    var preset = atual();
    var base = CHART_CORES[preset.id] || CHART_CORES[preset.modo === 'dark' ? 'dark' : 'light'];
    return Object.assign({ id: preset.id, dark: preset.modo === 'dark', modo: preset.modo }, base);
  }

  function renderSwatches(preset) {
    var rotulos = ['Fundo', 'Cartão', 'Texto', 'Destaque'];
    return '<span class="tema-swatches" aria-hidden="true">' + preset.preview.map(function (cor, idx) {
      return '<i style="background:' + cor + '" title="' + rotulos[idx] + ': ' + cor + '"></i>';
    }).join('') + '</span>';
  }

  function renderCardPreset(preset, ativoId) {
    var on = preset.id === ativoId;
    var badge = preset.badge ? '<span class="tema-badge-hc">' + esc(preset.badge) + '</span>' : '';
    var st = on ? '<span class="tema-ativo-tag">✓ Ativo</span>' : '';
    return '<button type="button" class="tema-preset' + (preset.destaque ? ' destaque' : '') + (on ? ' on' : '') + '" data-tema-id="' + esc(preset.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
      '<div class="tema-preset-top">' +
        '<span class="tema-preset-ico" aria-hidden="true">' + preset.icone + '</span>' +
        '<span class="tema-preset-nome">' + esc(preset.nome) + '</span>' +
        badge + st +
      '</div>' +
      '<div class="tema-preset-desc">' + esc(preset.desc) + '</div>' +
      '<div class="tema-preset-foot">' +
        renderSwatches(preset) +
        (preset.destaque ? '<span class="tema-mini-demo" aria-hidden="true"><span></span><b>Aa</b><em></em></span>' : '') +
      '</div>' +
    '</button>';
  }

  function htmlSeletor(ativoId) {
    var dest = LISTA.filter(function (t) { return t.destaque; });
    var claros = LISTA.filter(function (t) { return !t.destaque && t.modo === 'light'; });
    var escuros = LISTA.filter(function (t) { return !t.destaque && t.modo === 'dark'; });

    var fixasHtml = AREAS_FIXAS.map(function (a) {
      return '<span class="tema-fixa-pill" style="--c:' + a.cor + '"><i></i>' + esc(a.nome) + '</span>';
    }).join('');

    return '<div class="olho">Aparência · ' + LISTA.length + ' predefinições</div>' +
      '<h2 style="margin-bottom:4px">Escolha o tema do site</h2>' +
      '<p class="mute" style="margin-top:0;font-size:.88rem">Toque para testar ao vivo. A escolha fica salva neste aparelho e vale também para a página do professor.</p>' +
      '<div class="tema-sec-lbl">Destaque · Máximo contraste</div>' +
      dest.map(function (t) { return renderCardPreset(t, ativoId); }).join('') +
      '<div class="tema-sec-lbl">Temas claros</div>' +
      '<div class="tema-presets-grid">' + claros.map(function (t) { return renderCardPreset(t, ativoId); }).join('') + '</div>' +
      '<div class="tema-sec-lbl">Temas escuros</div>' +
      '<div class="tema-presets-grid">' + escuros.map(function (t) { return renderCardPreset(t, ativoId); }).join('') + '</div>' +
      '<div class="tema-fixas-box">' +
        '<div class="tema-fixas-tit">Cores fixas vs. adaptáveis</div>' +
        '<div class="tema-fixas-pills">' + fixasHtml + '</div>' +
        '<p class="mute" style="margin:6px 0 0;font-size:.8rem">As 5 cores das áreas do ENEM e de certo/errado ficam fixas para memória visual; fundo, cartões, textos, bordas, destaques e gráficos mudam conforme o tema.</p>' +
      '</div>' +
      '<div class="acoes" style="justify-content:flex-end"><button type="button" class="btn sec2" id="temaFechar">Fechar</button></div>';
  }

  function atualizarEstadoModal(box, ativoId) {
    if (!box) return;
    Array.prototype.forEach.call(box.querySelectorAll('[data-tema-id]'), function (btn) {
      var id = btn.getAttribute('data-tema-id');
      var on = id === ativoId;
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      var top = btn.querySelector('.tema-preset-top');
      if (!top) return;
      var tag = top.querySelector('.tema-ativo-tag');
      if (on && !tag) {
        var sp = document.createElement('span');
        sp.className = 'tema-ativo-tag';
        sp.textContent = '✓ Ativo';
        top.appendChild(sp);
      } else if (!on && tag) {
        tag.remove();
      }
    });
  }

  function ligarEventosModal(box, fecharFn) {
    if (!box) return;
    var btnFechar = box.querySelector('#temaFechar');
    if (btnFechar) btnFechar.onclick = fecharFn;
    box.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-tema-id]') : null;
      if (!btn) return;
      var preset = aplicar(btn.getAttribute('data-tema-id'));
      atualizarEstadoModal(box, preset.id);
    });
  }

  function abrirModalProprio(html) {
    var prev = document.activeElement;
    var ant = document.getElementById('temaModalProf');
    if (ant) ant.remove();
    var fundo = document.createElement('div');
    fundo.className = 'modal-fundo';
    fundo.id = 'temaModalProf';
    fundo.innerHTML = '<div class="modal card" role="dialog" aria-modal="true" aria-label="Escolher tema">' + html + '</div>';
    function fechar() {
      fundo.remove();
      document.documentElement.classList.remove('modal-aberto');
      document.body.classList.remove('modal-aberto');
      window.removeEventListener('keydown', onKey);
      if (prev && prev.isConnected && typeof prev.focus === 'function') {
        try { prev.focus({ preventScroll: true }); } catch (e) {}
      }
    }
    function onKey(ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); fechar(); }
    }
    fundo.addEventListener('click', function (ev) { if (ev.target === fundo) fechar(); });
    window.addEventListener('keydown', onKey);
    document.body.appendChild(fundo);
    document.documentElement.classList.add('modal-aberto');
    document.body.classList.add('modal-aberto');
    var box = fundo.firstChild;
    ligarEventosModal(box, fechar);
    setTimeout(function () {
      var f = box.querySelector('[data-tema-id].on') || box.querySelector('#temaFechar');
      if (f) try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); }
    }, 20);
    return box;
  }

  function abrirSeletor() {
    var html = htmlSeletor(atual().id);
    if (window.APP && typeof window.APP.modal === 'function') {
      var box = window.APP.modal(html);
      ligarEventosModal(box, window.APP.fecharModal);
      return box;
    }
    return abrirModalProprio(html);
  }

  window.TEMAS = {
    STORAGE_KEY: STORAGE_KEY,
    AREAS_FIXAS: AREAS_FIXAS,
    LISTA: LISTA,
    porId: porId,
    atual: atual,
    aplicar: aplicar,
    chartCores: chartCores,
    abrirSeletor: abrirSeletor
  };

  try { aplicar(localStorage.getItem(STORAGE_KEY) || 'light'); } catch (e) { aplicar('light'); }
})();
