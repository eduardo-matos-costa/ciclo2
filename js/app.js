/* Redação v2 (metas, C1-C5, gráfico), envio pelo WhatsApp + backup JSON e roteador */
(function () {
  'use strict';
  var M = window.MAPA, E = window.MOTOR, A = window.APP;
  var redChart = null;

  var CHECK = [
    ['Tema', ['Resumi a proposta numa frase só, com sujeito, verbo e recorte.', 'Todas as peças do tema aparecem no texto (não só o assunto amplo).']],
    ['Introdução', ['Contextualizei, apresentei o recorte e uma tese clara.', 'Anunciei os dois argumentos que vou desenvolver.']],
    ['Desenvolvimento', [
      'Cada parágrafo tem uma ideia só.',
      'Trouxe repertório que eu entendo e expliquei como ele se liga ao tema.',
      'Evitei "repertório de bolso" (citação genérica decorada): conectei a referência de forma produtiva ao argumento.',
      'Interpretei os dados em vez de só citar.',
      'Cada parágrafo fecha retomando a tese.'
    ]],
    ['Proposta de intervenção', ['Ação: o que deve ser feito, com verbo de comando.', 'Agente: quem faz, com nome preciso (ex.: Ministério da Educação).', 'Meio: como fazer.', 'Efeito: o que muda, na última frase.', 'Detalhamento de algum dos elementos.', 'A proposta resolve o problema que eu discuti, e respeita os direitos humanos.']],
    ['O que zera a redação', ['Não fugi do tema nem do tipo dissertativo-argumentativo.', 'Escrevi mais de 7 linhas (trechos copiados da prova não contam).', 'Não coloquei nome, assinatura ou desenho fora do lugar.']]
  ];

  var REPERT = [
    ['Constituição de 1988 · art. 5º e art. 6º', 'Igualdade e direitos sociais (educação, saúde, moradia). Mostre a distância entre o que a lei garante e a realidade.'],
    ['Declaração Universal dos Direitos Humanos (1948)', 'Dignidade e não discriminação. Aponte o princípio específico que o problema viola.'],
    ['Lei 10.639/2003', 'Obriga o ensino de história e cultura afro-brasileira. Existe há mais de 20 anos: discuta por que a aplicação ainda falha.'],
    ['Estatuto da Criança e do Adolescente (1990)', 'Infância, educação básica, trabalho infantil. Dever compartilhado entre família, Estado e sociedade.'],
    ['Lei Brasileira de Inclusão (2015)', 'Acessibilidade e inclusão da pessoa com deficiência. Diferença entre acesso garantido em lei e permanência real.'],
    ['Lei Maria da Penha (2006)', 'Violência de gênero. Funciona melhor discutindo a aplicação e a rede de proteção.'],
    ['Lei Geral de Proteção de Dados (2018)', 'Tecnologia, privacidade, manipulação de comportamento. O que a lei exige e onde o controle não chega.'],
    ['Carolina Maria de Jesus · "Quarto de despejo" (1960)', 'Diário de uma catadora na favela do Canindé. Invisibilidade social, pobreza, moradia, herança africana.'],
    ['Milton Santos · geógrafo', 'Território e desigualdade. Temas urbanos, periferia e acesso desigual a serviços. Explique o conceito antes de aplicar.']
  ];

  var COMP_NOMES = {
    c1: 'C1 · Norma culta',
    c2: 'C2 · Tema e repertório',
    c3: 'C3 · Argumentação',
    c4: 'C4 · Coesão',
    c5: 'C5 · Proposta de intervenção'
  };

  function optDegraus(sel) {
    return [0, 40, 80, 120, 160, 200].map(function (v) {
      return '<option value="' + v + '"' + (v === sel ? ' selected' : '') + '>' + v + '</option>';
    }).join('');
  }

  function competenciaMaisFraca(hist) {
    if (!hist || !hist.length) return null;
    var rec = hist.slice(-4), keys = ['c1', 'c2', 'c3', 'c4', 'c5'], pior = null;
    keys.forEach(function (k) {
      var med = rec.reduce(function (p, x) { return p + (+x[k] || 0); }, 0) / rec.length;
      if (!pior || med < pior.med) pior = { id: k, med: Math.round(med), nome: COMP_NOMES[k] };
    });
    return pior;
  }

  var TOTAL_CHECK = CHECK.reduce(function (acc, g) { return acc + g[1].length; }, 0);
  var abaRed = 'propostas';
  var chkMarcados = {};
  var filtroProp = 'todos';
  var anoProp = 'todos';
  var buscaProp = '';
  var ZOOM_NIVEIS = [100, 125, 150, 180, 210];
  var propKeyFn = null, trapPropOff = null, propPrevFocus = null;
  var ultimoHistRed = null, ultimaMetaRed = 920;
  window.addEventListener('promover:tema', function () {
    if (ultimoHistRed && ultimoHistRed.length && document.getElementById('boxGrafRed')) {
      desenharGraficoRedacao(ultimoHistRed, ultimaMetaRed);
    }
  });
  var ACENTOS = new RegExp('[' + String.fromCharCode(0x300) + '-' + String.fromCharCode(0x36f) + ']', 'g');
  function normTxt(t) { return String(t || '').normalize('NFD').replace(ACENTOS, '').toLowerCase(); }
  function listaTemas() { return Array.isArray(window.TEMAS_REDACAO) ? window.TEMAS_REDACAO : []; }
  function temaPorId(id) {
    var ls = listaTemas();
    for (var i = 0; i < ls.length; i++) if (ls[i].id === id) return ls[i];
    return null;
  }
  function marcarTemaFeitoAuto(s, textoTema) {
    if (!s || !s.redacao) return;
    s.redacao.temasFeitos = Array.isArray(s.redacao.temasFeitos) ? s.redacao.temasFeitos : [];
    var norm = normTxt(textoTema).trim();
    var match = null;
    if (norm) {
      var ls = listaTemas();
      for (var i = 0; i < ls.length; i++) {
        if (normTxt(ls[i].titulo) === norm) { match = ls[i]; break; }
      }
    }
    if (!match && s.redacao.temaEscolhido) {
      var escT = temaPorId(s.redacao.temaEscolhido);
      if (escT && (!norm || norm.indexOf(normTxt(escT.titulo).slice(0, 24)) >= 0)) match = escT;
    }
    if (match && s.redacao.temasFeitos.indexOf(match.id) < 0) {
      s.redacao.temasFeitos.push(match.id);
    }
  }
  A.fecharProposta = function () {
    var el = document.getElementById('propModal');
    if (el) el.remove();
    if (propKeyFn) { window.removeEventListener('keydown', propKeyFn); propKeyFn = null; }
    if (trapPropOff) { trapPropOff(); trapPropOff = null; }
    if (A.atualizarTravaScroll) A.atualizarTravaScroll();
    var pf = propPrevFocus; propPrevFocus = null;
    if (pf && pf.isConnected && typeof pf.focus === 'function') {
      try { pf.focus({ preventScroll: true }); } catch (e) {}
    }
  };

  A.views.redacao = function () {
    if (redChart) { try { redChart.destroy(); } catch (e) {} redChart = null; }
    var s = A.S, m = E.materia('red');
    s.redacao.temasFeitos = Array.isArray(s.redacao.temasFeitos) ? s.redacao.temasFeitos : [];
    var temas = listaTemas();
    var rot = s.rotina || { ativo: false, redacaoAtiva: true, redacaoDias: [0], redacaoHora: '15:00' };
    var diasRed = Array.isArray(rot.redacaoDias) ? rot.redacaoDias.slice() : [0];
    var nomesDias = (A.lembretes && A.lembretes.DIAS_CURTOS) || ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    var permNotif = A.lembretes ? A.lembretes.statusPermissao() : 'unsupported';
    var notifOn = !!(rot.ativo && permNotif === 'granted');

    var hist = (s.redacao.historico || []).slice().sort(function (a, b) {
      return (a.data || '').localeCompare(b.data || '') || String(a.id || '').localeCompare(String(b.id || ''));
    });
    var fraca = competenciaMaisFraca(hist);
    var ultNota = hist.length ? hist[hist.length - 1].total : null;

    var comps = m.assuntos.map(function (a, i) {
      var feita = E.feita(s, a.id);
      var destaque = fraca && ('red-' + fraca.id === a.id) ? ' <span class="tag re">foco atual</span>' : '';
      return '<div class="assunto"><span class="n">0' + (i + 1) + '</span><span class="t">' + A.esc(a.nome) + '<br>' +
        (a.pub ? (feita ? '<span class="tag ok">✓ ' + E.marcaFeita(s.missoes[a.id]) + '</span>' : '') : '<span class="tag breve">em breve · etapa ' + (a.etapa || m.etapa) + '</span>') + destaque +
        '</span><span class="bts">' + (a.pub ? '<a class="btn peq" href="#/missao/' + a.id + '">Abrir</a>' : '') + '</span></div>';
    }).join('');

    var metasCard = '<div class="card sec"><div class="olho">Metas e diagnóstico da Redação</div>' +
      '<div class="grid g2" style="align-items:center;margin-top:8px"><div>' +
      '<div class="sim-grid" style="margin-top:0">' +
      '<label>Meta semanal<select class="campo" id="metaSemRed">' +
      [1, 2, 3].map(function (n) { return '<option value="' + n + '"' + (+s.redacao.metaSemanal === n ? ' selected' : '') + '>' + n + ' por semana</option>'; }).join('') +
      '</select></label>' +
      '<label>Meta de nota<select class="campo" id="metaNotaRed">' +
      [800, 840, 880, 920, 960, 1000].map(function (n) { return '<option value="' + n + '"' + (+s.redacao.metaNota === n ? ' selected' : '') + '>' + n + ' pontos</option>'; }).join('') +
      '</select></label></div></div>' +
      '<div>' +
      (fraca
        ? '<div class="alerta" style="margin:0"><b>Competência mais fraca: ' + fraca.nome + '</b> (média recente: ' + fraca.med + '/200).<div class="acoes" style="margin-top:8px"><a class="btn peq" href="#/missao/red-' + fraca.id + '">Treinar ' + fraca.id.toUpperCase() + ' →</a></div></div>'
        : '<p class="mute" style="margin:0">Registre abaixo suas redações corrigidas (C1 a C5) para o site destacar automaticamente qual competência mais puxa sua nota para baixo.</p>') +
      '</div></div></div>';

    var agendaCard = '<div class="card sec"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">' +
      '<div><div class="olho">Rotina semanal de Redação</div><h3 style="margin-bottom:2px">Dia(s) e horário para escrever</h3></div>' +
      '<span class="tag ' + (notifOn && rot.redacaoAtiva ? 'ok' : '') + '" id="redNotifTag">' + (notifOn && rot.redacaoAtiva ? '🔔 Notificação ativa' : (rot.redacaoAtiva ? '⏰ Lembrete configurado' : '🔕 Lembrete pausado')) + '</span></div>' +
      '<div class="red-ag-grid" style="margin-top:10px">' +
      '<div><small class="mute" style="font-weight:700">Escolha o(s) dia(s) da semana</small>' +
      '<div class="dias-sem">' + nomesDias.map(function (nome, idx) {
        var on = diasRed.indexOf(idx) >= 0;
        return '<button type="button" class="dia-chip' + (on ? ' on' : '') + '" data-red-dia="' + idx + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + nome + '</button>';
      }).join('') + '</div></div>' +
      '<label style="font-size:.78rem;font-weight:800;color:var(--tinta2)">Horário<input class="campo" type="time" id="redHoraIn" value="' + A.esc(rot.redacaoHora || '15:00') + '" style="margin-top:4px"></label>' +
      '</div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:12px">' +
      '<label style="display:flex;align-items:center;gap:8px;font-weight:700;font-size:.88rem;cursor:pointer"><input type="checkbox" id="redAtivaChk"' + (rot.redacaoAtiva !== false ? ' checked' : '') + ' style="width:18px;height:18px;accent-color:var(--red)"> Lembrar nos dias escolhidos</label>' +
      '<div class="acoes" style="margin-top:0"><button type="button" class="btn peq" data-abrir-lembretes>🔔 ' + (notifOn ? 'Configurar notificações' : 'Ativar notificações') + '</button><button type="button" class="btn peq sec2" data-baixar-ics>📅 Exportar .ics</button></div>' +
      '</div></div>';

    var temaEsc = s.redacao.temaEscolhido ? temaPorId(s.redacao.temaEscolhido) : null;
    var destaqueHtml = temaEsc ? (
      '<div class="tema-destaque" id="temaDestaqueBox">' +
      '<div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1 1 260px">' +
      '<img class="tema-destaque-mini" src="' + A.esc(temaEsc.thumb) + '" alt="Miniatura ENEM ' + A.esc(temaEsc.ano) + ' (' + A.esc(temaEsc.edicao) + ')" loading="lazy">' +
      '<div style="min-width:0"><div class="olho" style="margin-bottom:2px">⭐ Proposta escolhida</div>' +
      '<b>' + A.esc(temaEsc.titulo) + '</b><br>' +
      '<span class="tag inc" style="margin-top:6px">ENEM ' + A.esc(temaEsc.ano) + ' · ' + A.esc(temaEsc.edicao) + '</span></div></div>' +
      '<div class="acoes" style="margin-top:0">' +
      '<button type="button" class="btn peq sec2" data-prop-abrir="' + A.esc(temaEsc.id) + '">📄 Abrir folha</button>' +
      '<button type="button" class="btn peq sec2" data-tema-sortear>🎲 Sortear outro</button>' +
      '<button type="button" class="btn peq" data-tema-usar="' + A.esc(temaEsc.id) + '">Usar no envio/nota</button>' +
      '<button type="button" class="btn peq sec2" data-tema-limpar title="Remover proposta escolhida">✕ Limpar</button>' +
      '</div></div>'
    ) : '';

    var filtrosStatus = [
      ['todos', 'Todas'],
      ['pendentes', 'Pendentes'],
      ['feitas', 'Feitas'],
      ['regular', '1ª Aplicação'],
      ['outras', '2ª Aplicação / Belém']
    ];
    var anosLista = ['todos', '2026', '2025', '2024', '2023', '2022', '2021', '2020'];
    var feitosQtd = temas.filter(function (t) { return s.redacao.temasFeitos.indexOf(t.id) >= 0; }).length;

    function renderPropostas() {
      var q = normTxt(buscaProp.trim());
      var filtrados = temas.filter(function (t) {
        var feita = s.redacao.temasFeitos.indexOf(t.id) >= 0;
        if (filtroProp === 'pendentes' && feita) return false;
        if (filtroProp === 'feitas' && !feita) return false;
        if (filtroProp === 'regular' && t.tipo !== 'regular') return false;
        if (filtroProp === 'outras' && t.tipo === 'regular') return false;
        if (anoProp !== 'todos' && String(t.ano) !== anoProp) return false;
        if (q) {
          var alvo = normTxt(t.titulo + ' ' + t.ano + ' ' + t.edicao);
          if (alvo.indexOf(q) < 0) return false;
        }
        return true;
      });
      if (!filtrados.length) return '<p class="mute" style="margin-top:12px">Nenhuma proposta encontrada com esse filtro ou busca.</p>';
      return '<div class="prop-grid">' + filtrados.map(function (t) {
        var feita = s.redacao.temasFeitos.indexOf(t.id) >= 0;
        var sel = s.redacao.temaEscolhido === t.id;
        return '<article class="prop-card' + (feita ? ' feito' : '') + (sel ? ' sel' : '') + '">' +
          '<button type="button" class="prop-thumb" data-prop-abrir="' + A.esc(t.id) + '" aria-label="Abrir folha oficial ENEM ' + A.esc(t.ano) + ' (' + A.esc(t.edicao) + ')">' +
          '<img src="' + A.esc(t.thumb) + '" alt="Folha oficial da proposta de redação ENEM ' + A.esc(t.ano) + ' (' + A.esc(t.edicao) + ')" loading="lazy" decoding="async">' +
          '<span class="prop-thumb-dica">🔍 Ler folha</span>' +
          '</button>' +
          '<div class="tema-topo">' +
          '<span class="tag ' + (t.tipo === 'regular' ? 'inc' : (t.tipo === 'especial' ? 'nucleo' : 'elite')) + '">ENEM ' + A.esc(t.ano) + ' · ' + A.esc(t.edicao) + '</span>' +
          (feita ? '<span class="tag ok">✓ feita</span>' : '') +
          (sel ? '<span class="tag inc">⭐ escolhida</span>' : '') +
          '</div>' +
          '<div class="tema-titulo">' + A.esc(t.titulo) + '</div>' +
          '<div class="tema-acoes">' +
          '<button type="button" class="btn peq sec2" data-prop-abrir="' + A.esc(t.id) + '">📄 Abrir folha</button>' +
          '<button type="button" class="btn peq" data-tema-usar="' + A.esc(t.id) + '">Usar tema</button>' +
          '<button type="button" class="btn peq ' + (feita ? '' : 'sec2') + '" data-tema-feito="' + A.esc(t.id) + '" title="' + (feita ? 'Desmarcar como feita' : 'Marcar como feita') + '">' + (feita ? '✓ Feita' : '✓') + '</button>' +
          '</div></article>';
      }).join('') + '</div>';
    }

    var bancoTemasCard = temas.length ? (
      '<div class="card sec"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">' +
      '<div><div class="olho">Folhas oficiais do ENEM</div><h2 style="margin-bottom:2px">Propostas oficiais de redação do ENEM (2020–2026)</h2>' +
      '<p class="mute" style="margin:2px 0 0;font-size:.86rem"><b id="contTemasFeitos">' + feitosQtd + ' de ' + temas.length + '</b> feitas · Clique em qualquer folha para ler a proposta oficial completa exatamente como na prova.</p></div>' +
      '<button type="button" class="btn peq" data-tema-sortear>🎲 Escolher tema aleatório</button></div>' +
      destaqueHtml +
      '<div class="busca-bib"><input class="campo" id="buscaTema" type="search" value="' + A.esc(buscaProp) + '" placeholder="🔎 Buscar por tema, ano ou aplicação (ex.: SUS, 2024, cuidado, rua)…"></div>' +
      '<div class="filtros" id="filtrosEdTema">' + filtrosStatus.map(function (f) {
        return '<button type="button" class="filtro-btn' + (filtroProp === f[0] ? ' on' : '') + '" data-tema-filtro="' + f[0] + '">' + f[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="filtros" id="filtrosAnoTema" style="margin-top:6px">' + anosLista.map(function (an) {
        return '<button type="button" class="filtro-btn' + (anoProp === an ? ' on' : '') + '" data-tema-ano="' + an + '">' + (an === 'todos' ? 'Todos os anos' : an) + '</button>';
      }).join('') + '</div>' +
      '<div id="listaTemasRed">' + renderPropostas() + '</div></div>'
    ) : '';

    var regCard = '<div class="grid g2 sec">' +
      '<div class="card"><div class="olho">Notas corrigidas</div><h3>Registrar correção (C1 a C5)</h3>' +
      '<form id="redForm">' +
      '<div class="sim-grid">' +
      '<label class="sim-wide">Tema<input class="campo" id="rTema" required maxlength="120" value="' + A.esc(temaEsc ? temaEsc.titulo : '') + '" placeholder="Ex.: Invisibilidade do trabalho de cuidado"></label>' +
      '<label>Data<input class="campo" id="rData" type="date" value="' + E.hoje() + '" required></label>' +
      '<label>Tempo (min)<input class="campo" id="rTempo" type="number" min="0" max="240" placeholder="60"></label>' +
      '</div>' +
      '<div class="comp-grid">' +
      ['c1', 'c2', 'c3', 'c4', 'c5'].map(function (k) {
        return '<label>' + k.toUpperCase() + '<select class="campo" id="r_' + k + '">' + optDegraus(160) + '</select></label>';
      }).join('') +
      '</div>' +
      '<div class="acoes" style="align-items:center;justify-content:space-between"><span class="tag inc" id="rTotalPreview">Total: 800 / 1000</span><button class="btn" type="submit">✓ Salvar nota</button></div>' +
      '</form></div>' +
      '<div class="card"><div class="olho">Evolução</div><h3>Notas de Redação' + (ultNota != null ? ' · última: ' + ultNota : '') + '</h3>' +
      (hist.length
        ? '<div class="graf-box" id="boxGrafRed"></div>'
        : '<p class="mute">O gráfico aparece assim que você salvar sua primeira redação corrigida.</p>') +
      '</div></div>';

    var histTabela = hist.length ? (
      '<div class="card sec"><h3>Histórico de correções (' + hist.length + ')</h3><div class="tab-scroll"><table class="tab"><tr><th>Data</th><th>Tema</th><th>C1</th><th>C2</th><th>C3</th><th>C4</th><th>C5</th><th>Total</th><th></th></tr>' +
      hist.slice().reverse().map(function (x) {
        return '<tr><td>' + E.br(x.data) + '</td><td>' + A.esc(x.tema) + (x.tempoMin ? '<br><small class="mute">' + x.tempoMin + ' min</small>' : '') + '</td>' +
          '<td>' + x.c1 + '</td><td>' + x.c2 + '</td><td>' + x.c3 + '</td><td>' + x.c4 + '</td><td>' + x.c5 + '</td>' +
          '<td><b>' + x.total + '</b></td><td><button class="linkbtn" data-delred="' + A.esc(x.id) + '" title="Excluir">✕</button></td></tr>';
      }).join('') + '</table></div></div>'
    ) : '';

    function qtdChk() {
      return Object.keys(chkMarcados).filter(function (k) { return chkMarcados[k]; }).length;
    }
    var chk = CHECK.map(function (g, gi) {
      return '<h3 style="margin-top:16px">' + g[0] + '</h3>' + g[1].map(function (t, ti) {
        var key = gi + '-' + ti;
        return '<label><input type="checkbox" data-c="' + key + '"' + (chkMarcados[key] ? ' checked' : '') + '> <span>' + t + '</span></label>';
      }).join('');
    }).join('');

    var tabsHtml = '<div class="red-tabs" id="redTabs" role="tablist" aria-label="Seções de Redação">' +
      '<button type="button" role="tab" aria-selected="' + (abaRed === 'propostas' ? 'true' : 'false') + '" class="red-tab' + (abaRed === 'propostas' ? ' on' : '') + '" data-red-tab="propostas">📄 Propostas (<span id="tabPropCont">' + feitosQtd + '/' + temas.length + '</span>)</button>' +
      '<button type="button" role="tab" aria-selected="' + (abaRed === 'escrever' ? 'true' : 'false') + '" class="red-tab' + (abaRed === 'escrever' ? ' on' : '') + '" data-red-tab="escrever">✍️ Enviar & Notas' + (hist.length ? ' (' + hist.length + ')' : '') + '</button>' +
      '<button type="button" role="tab" aria-selected="' + (abaRed === 'guia' ? 'true' : 'false') + '" class="red-tab' + (abaRed === 'guia' ? ' on' : '') + '" data-red-tab="guia">✅ Checklist & Guia</button>' +
      '</div>';

    var blocoEnvio = '<div class="grid g2 sec" id="blocoEnvioRed"><div class="card"><h3>Competências</h3>' + comps + '<p class="mute" style="font-size:.84rem;margin-top:12px">Distribuição possível em 30 linhas: introdução 5 · desenvolvimento 1: 9 · desenvolvimento 2: 9 · conclusão 7.</p></div>' +
      '<div class="card" style="--c:' + E.area('red').cor + '"><h3>Enviar uma redação completa</h3><p>Escreva no papel, como na prova. Depois tire uma foto bem iluminada e mande para o professor corrigir.</p>' +
      '<label class="olho" for="tema">Tema da redação</label><input class="campo" id="tema" maxlength="120" value="' + A.esc(temaEsc ? temaEsc.titulo : '') + '" placeholder="Ex.: Desafios para a valorização da herança africana no Brasil" style="margin:6px 0 12px">' +
      '<button class="btn zap full" id="envRed">💬 Abrir o WhatsApp do professor</button><p class="mute" style="font-size:.82rem;margin-top:8px">O WhatsApp abre com a mensagem pronta. Anexe a foto da redação antes de enviar.</p>' +
      '<p class="mute" style="font-size:.82rem;margin:8px 0 0">Checklist: <b>' + qtdChk() + ' de ' + TOTAL_CHECK + ' marcados</b> · <button type="button" class="linkbtn" data-red-tab="guia">Abrir checklist</button></p>' +
      (s.redacao.enviadas ? '<p><span class="tag ok">' + s.redacao.enviadas + ' redação(ões) enviada(s)</span></p>' : '') + '</div></div>';

    var cardGuia = '<div class="card sec checklist"><div class="olho">Antes de enviar</div><h2>Checklist de autocorreção</h2><p class="mute">Marque o que o seu texto já cumpre. O que ficar em branco é onde você pode perder pontos.</p>' + chk + '<p id="contChk" class="mute" style="margin-top:12px"></p></div>' +
      '<div class="grid g2 sec"><div class="card"><div class="olho">No dia da prova</div><h2>60 minutos para a redação</h2>' +
      '<div class="formulas"><div><b>10 min</b><span>ler a proposta, separar o tema em peças e montar a tese</span></div><div><b>40 min</b><span>escrever direto na folha definitiva</span></div><div><b>10 min</b><span>revisar com o checklist</span></div></div>' +
      '<p style="margin-top:14px"><b>No rascunho, só quatro coisas:</b> o tema separado em peças, a tese em uma linha, os dois argumentos com o repertório de cada um, e o agente da proposta.</p>' +
      '<p><b>Travou na introdução?</b> Escreva a proposta primeiro. <b>Faltou tempo?</b> Garanta a conclusão com proposta, mesmo curta: sem ela você perde até 200 pontos.</p></div>' +
      '<div class="card"><div class="olho">Banco de repertório</div><h2>Referências que servem a vários temas</h2><p class="mute" style="font-size:.86rem">Use só o que você entende: explique a referência e ligue ao tema. Não invente dado nem citação.</p>' +
      REPERT.map(function (r) { return '<div class="assunto"><span class="t">' + r[0] + '<br><span class="mute" style="font-weight:600;font-size:.84rem">' + r[1] + '</span></span></div>'; }).join('') + '</div></div>';

    var conteudoAba = abaRed === 'escrever'
      ? metasCard + blocoEnvio + regCard + histTabela
      : abaRed === 'guia'
        ? cardGuia
        : bancoTemasCard + agendaCard;

    A.shell('<div class="sec"><div class="olho">Redação</div><h1>Cinco notas que somam <span class="marca-texto">1.000 pontos</span></h1><p class="mute">Cada competência vale até 200 pontos e é corrigida em degraus de 40. A ordem de estudo começa pela C2 (tema), porque fugir do tema zera a prova inteira.</p></div>' +
      tabsHtml + conteudoAba, 'redacao');

    function atualizarListaTemas() {
      var box = document.getElementById('listaTemasRed');
      if (box) box.innerHTML = renderPropostas();
      var feitosAgora = temas.filter(function (t) { return s.redacao.temasFeitos.indexOf(t.id) >= 0; }).length;
      var ct = document.getElementById('contTemasFeitos');
      if (ct) ct.textContent = feitosAgora + ' de ' + temas.length;
      var tabCt = document.getElementById('tabPropCont');
      if (tabCt) tabCt.textContent = feitosAgora + '/' + temas.length;
    }

    function sortearLocal() {
      if (A.lembretes && A.lembretes.sortearProposta) return A.lembretes.sortearProposta(s);
      if (!temas.length) return null;
      var pend = temas.filter(function (t) { return s.redacao.temasFeitos.indexOf(t.id) < 0; });
      var pool = pend.length ? pend : temas.slice();
      if (pool.length > 1 && s.redacao.temaEscolhido) {
        var sem = pool.filter(function (t) { return t.id !== s.redacao.temaEscolhido; });
        if (sem.length) pool = sem;
      }
      var pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick) s.redacao.temaEscolhido = pick.id;
      return pick;
    }

    function escolherAleatorio(abrirFolha) {
      var pick = sortearLocal();
      if (!pick) return;
      A.salvar();
      abaRed = 'propostas';
      A.toast('🎲 Tema escolhido: ENEM ' + pick.ano + ' (' + pick.edicao + ')');
      A.views.redacao();
      if (abrirFolha !== false) abrirProposta(pick.id);
    }

    function usarTema(id) {
      var t = temaPorId(id); if (!t) return;
      s.redacao.temaEscolhido = t.id;
      abaRed = 'escrever';
      A.salvar();
      A.toast('✓ Tema aplicado: ENEM ' + t.ano + ' (' + t.edicao + ')');
      A.views.redacao();
      var alvo = document.getElementById('blocoEnvioRed');
      if (alvo && alvo.scrollIntoView) alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function abrirProposta(id) {
      var idx = -1;
      for (var i = 0; i < temas.length; i++) { if (temas[i].id === id) { idx = i; break; } }
      if (idx < 0) return;
      var jaAberto = !!document.getElementById('propModal');
      var pfSalvo = jaAberto ? propPrevFocus : document.activeElement;
      A.fecharProposta();
      propPrevFocus = pfSalvo;
      var zoomIdx = 0;
      var sorteouNoLeitor = false;

      var fundo = document.createElement('div');
      fundo.className = 'prop-fundo';
      fundo.id = 'propModal';
      fundo.setAttribute('role', 'dialog');
      fundo.setAttribute('aria-modal', 'true');
      fundo.innerHTML =
        '<div class="prop-modal">' +
        '<div class="prop-bar">' +
        '<div class="prop-bar-info"><div class="olho" id="pmMeta"></div><div class="prop-bar-titulo" id="pmTitulo"></div></div>' +
        '<div class="prop-controles">' +
        '<button type="button" class="btn peq sec2" id="pmAnt" title="Proposta anterior (←)">←</button>' +
        '<button type="button" class="btn peq sec2" id="pmProx" title="Próxima proposta (→)">→</button>' +
        '<button type="button" class="btn peq sec2" id="pmZoomMenos" title="Diminuir zoom (−)">−</button>' +
        '<span class="prop-zoom-val" id="pmZoomVal">100%</span>' +
        '<button type="button" class="btn peq sec2" id="pmZoomMais" title="Aumentar zoom (+)">+</button>' +
        '<button type="button" class="btn peq" id="pmFechar" title="Fechar (Esc)">✕ Fechar</button>' +
        '</div></div>' +
        '<div class="prop-viewport" id="pmViewport"><img class="prop-folha-img" id="pmImg" alt=""></div>' +
        '<div class="prop-rodape">' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button type="button" class="btn peq" id="pmUsar">✍️ Usar este tema</button>' +
        '<button type="button" class="btn peq sec2" id="pmSortear">🎲 Sortear outro</button>' +
        '<button type="button" class="btn peq sec2" id="pmFeito"></button>' +
        '</div>' +
        '<a class="btn peq sec2" id="pmLinkImg" target="_blank" rel="noopener" aria-label="Abrir imagem oficial em nova aba">↗ <span class="txt-ext">Abrir imagem</span></a>' +
        '</div></div>';

      var imgEl = fundo.querySelector('#pmImg');
      var vpEl = fundo.querySelector('#pmViewport');

      function fecharComSync() {
        A.fecharProposta();
        if (sorteouNoLeitor) A.views.redacao();
      }

      function aplicarZoom() {
        var z = ZOOM_NIVEIS[zoomIdx];
        imgEl.style.width = z + '%';
        imgEl.classList.toggle('zoomed', z > 100);
        fundo.querySelector('#pmZoomVal').textContent = z + '%';
      }

      function renderFolha() {
        var t = temas[idx];
        var feita = s.redacao.temasFeitos.indexOf(t.id) >= 0;
        fundo.querySelector('#pmMeta').textContent = 'ENEM ' + t.ano + ' · ' + t.edicao + ' · ' + (idx + 1) + ' de ' + temas.length;
        var titEl = fundo.querySelector('#pmTitulo');
        titEl.textContent = t.titulo;
        titEl.title = t.titulo;
        imgEl.src = t.imagem;
        imgEl.alt = 'Proposta oficial ENEM ' + t.ano + ' (' + t.edicao + ') — ' + t.titulo;
        fundo.querySelector('#pmLinkImg').href = t.imagem;
        var btF = fundo.querySelector('#pmFeito');
        btF.textContent = feita ? '↺ Desmarcar feita' : '✓ Marcar como feita';
        btF.className = 'btn peq ' + (feita ? '' : 'sec2');
        fundo.querySelector('#pmAnt').disabled = idx <= 0;
        fundo.querySelector('#pmProx').disabled = idx >= temas.length - 1;
        vpEl.scrollTop = 0;
        vpEl.scrollLeft = 0;
        aplicarZoom();
      }

      fundo.addEventListener('click', function (e) { if (e.target === fundo) fecharComSync(); });
      fundo.querySelector('#pmFechar').onclick = fecharComSync;
      fundo.querySelector('#pmAnt').onclick = function () { if (idx > 0) { idx--; zoomIdx = 0; renderFolha(); } };
      fundo.querySelector('#pmProx').onclick = function () { if (idx < temas.length - 1) { idx++; zoomIdx = 0; renderFolha(); } };
      fundo.querySelector('#pmZoomMenos').onclick = function () { if (zoomIdx > 0) { zoomIdx--; aplicarZoom(); } };
      fundo.querySelector('#pmZoomMais').onclick = function () { if (zoomIdx < ZOOM_NIVEIS.length - 1) { zoomIdx++; aplicarZoom(); } };
      var isTouch = window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches;
      if (!isTouch) {
        imgEl.onclick = function () { zoomIdx = zoomIdx === 0 ? 2 : 0; aplicarZoom(); };
      } else {
        var ultToque = 0, tx0 = 0, ty0 = 0, moveu = false;
        imgEl.addEventListener('touchstart', function (ev) {
          if (ev.touches.length !== 1) { moveu = true; return; }
          tx0 = ev.touches[0].clientX; ty0 = ev.touches[0].clientY; moveu = false;
        }, { passive: true });
        imgEl.addEventListener('touchmove', function (ev) {
          if (ev.touches.length !== 1) { moveu = true; return; }
          if (Math.abs(ev.touches[0].clientX - tx0) > 12 || Math.abs(ev.touches[0].clientY - ty0) > 12) moveu = true;
        }, { passive: true });
        imgEl.addEventListener('touchend', function () {
          if (moveu) return;
          var agora = Date.now();
          if (ultToque && agora - ultToque <= 300) {
            zoomIdx = zoomIdx === 0 ? 2 : 0;
            aplicarZoom();
            ultToque = 0;
          } else {
            ultToque = agora;
          }
        }, { passive: true });
      }
      fundo.querySelector('#pmUsar').onclick = function () {
        var tid = temas[idx].id;
        A.fecharProposta();
        usarTema(tid);
      };
      fundo.querySelector('#pmSortear').onclick = function () {
        var pick = sortearLocal();
        if (!pick) return;
        A.salvar();
        sorteouNoLeitor = true;
        for (var j = 0; j < temas.length; j++) { if (temas[j].id === pick.id) { idx = j; break; } }
        zoomIdx = 0;
        var inpEnv = document.getElementById('tema');
        var inpReg = document.getElementById('rTema');
        if (inpEnv) inpEnv.value = pick.titulo;
        if (inpReg) inpReg.value = pick.titulo;
        renderFolha();
        atualizarListaTemas();
        A.toast('🎲 Tema escolhido: ENEM ' + pick.ano + ' (' + pick.edicao + ')');
      };
      fundo.querySelector('#pmFeito').onclick = function () {
        var t = temas[idx];
        var pos = s.redacao.temasFeitos.indexOf(t.id);
        if (pos >= 0) s.redacao.temasFeitos.splice(pos, 1); else s.redacao.temasFeitos.push(t.id);
        A.salvar();
        renderFolha();
        atualizarListaTemas();
        A.toast(pos >= 0 ? 'Proposta desmarcada' : '✓ Proposta marcada como feita!');
      };

      propKeyFn = function (e) {
        if (e.key === 'Escape') { e.preventDefault(); fecharComSync(); }
        else if (e.key === 'ArrowLeft' && idx > 0) { idx--; zoomIdx = 0; renderFolha(); }
        else if (e.key === 'ArrowRight' && idx < temas.length - 1) { idx++; zoomIdx = 0; renderFolha(); }
        else if ((e.key === '+' || e.key === '=') && zoomIdx < ZOOM_NIVEIS.length - 1) { zoomIdx++; aplicarZoom(); }
        else if (e.key === '-' && zoomIdx > 0) { zoomIdx--; aplicarZoom(); }
        else if (e.key === '0') { zoomIdx = 0; aplicarZoom(); }
      };
      window.addEventListener('keydown', propKeyFn);
      document.body.appendChild(fundo);
      if (A.atualizarTravaScroll) A.atualizarTravaScroll();
      if (A.ativarFocoDialogo) trapPropOff = A.ativarFocoDialogo(fundo);
      renderFolha();
    }

    // metas
    var selMetaSem = document.getElementById('metaSemRed');
    if (selMetaSem) selMetaSem.addEventListener('change', function (e) {
      s.redacao.metaSemanal = +e.target.value; A.salvar(); A.toast('Meta semanal atualizada');
    });
    var selMetaNota = document.getElementById('metaNotaRed');
    if (selMetaNota) selMetaNota.addEventListener('change', function (e) {
      s.redacao.metaNota = +e.target.value; A.salvar(); A.toast('Meta de nota atualizada');
      if (hist.length && document.getElementById('boxGrafRed')) desenharGraficoRedacao(hist, s.redacao.metaNota);
    });

    // agendamento inline de redação
    var inpHoraRed = document.getElementById('redHoraIn');
    if (inpHoraRed) {
      inpHoraRed.addEventListener('change', function (e) {
        var val = e.target.value;
        if (A.lembretes && A.lembretes.parseMin(val) == null) return;
        s.rotina.redacaoHora = val;
        A.salvar();
        A.toast('✓ Horário da redação salvo (' + val + ')');
      });
    }
    var chkRedAtiva = document.getElementById('redAtivaChk');
    if (chkRedAtiva) {
      chkRedAtiva.addEventListener('change', function (e) {
        s.rotina.redacaoAtiva = !!e.target.checked;
        A.salvar();
        A.toast(s.rotina.redacaoAtiva ? 'Lembrete da redação ativado' : 'Lembrete da redação pausado');
        var tg = document.getElementById('redNotifTag');
        if (tg) {
          var onNow = !!(s.rotina.ativo && permNotif === 'granted' && s.rotina.redacaoAtiva);
          tg.className = 'tag ' + (onNow ? 'ok' : '');
          tg.textContent = onNow ? '🔔 Notificação ativa' : (s.rotina.redacaoAtiva ? '⏰ Lembrete configurado' : '🔕 Lembrete pausado');
        }
      });
    }

    // busca da galeria de propostas
    var inpBuscaTema = document.getElementById('buscaTema');
    if (inpBuscaTema) {
      inpBuscaTema.addEventListener('input', function () {
        buscaProp = inpBuscaTema.value;
        atualizarListaTemas();
      });
    }

    // preview total C1..C5 e submit
    var redForm = document.getElementById('redForm');
    if (redForm) {
      var atuTotal = function () {
        var tot = ['c1', 'c2', 'c3', 'c4', 'c5'].reduce(function (p, k) { return p + (+document.getElementById('r_' + k).value || 0); }, 0);
        document.getElementById('rTotalPreview').textContent = 'Total: ' + tot + ' / 1000';
        return tot;
      };
      ['c1', 'c2', 'c3', 'c4', 'c5'].forEach(function (k) { document.getElementById('r_' + k).addEventListener('change', atuTotal); });
      redForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var reg = {
          id: 'red-' + Date.now(),
          data: document.getElementById('rData').value || E.hoje(),
          tema: document.getElementById('rTema').value.trim(),
          tempoMin: document.getElementById('rTempo').value ? +document.getElementById('rTempo').value : null,
          c1: +document.getElementById('r_c1').value,
          c2: +document.getElementById('r_c2').value,
          c3: +document.getElementById('r_c3').value,
          c4: +document.getElementById('r_c4').value,
          c5: +document.getElementById('r_c5').value
        };
        reg.total = reg.c1 + reg.c2 + reg.c3 + reg.c4 + reg.c5;
        s.redacao.historico.push(reg);
        marcarTemaFeitoAuto(s, reg.tema);
        E.marcarFeito(s, 'red-livre'); E.registrarEstudo(s); E.garantirVolta(s);
        A.salvar({ imediato: true });
        A.toast('✓ Nota de redação salva (' + reg.total + ' pts)');
        A.views.redacao();
      });
    }

    // delegação única de cliques da tela de Redação
    A.app().onclick = function (e) {
      var btAba = e.target.closest('[data-red-tab]');
      if (btAba) {
        abaRed = btAba.getAttribute('data-red-tab') || 'propostas';
        return A.views.redacao();
      }
      var d = e.target.closest('[data-delred]');
      if (d) {
        var id = d.getAttribute('data-delred');
        var regAlvo = s.redacao.historico.filter(function (x) { return x.id === id; })[0];
        return A.confirmar({
          olho: 'Excluir correção',
          titulo: 'Remover esta nota de redação?',
          texto: (regAlvo ? '"' + regAlvo.tema + '" (' + regAlvo.total + ' pts) ' : 'Este registro ') + 'será removido do seu histórico.',
          labelOk: 'Excluir',
          labelCancelar: 'Cancelar',
          onConfirmar: function () {
            s.redacao.historico = s.redacao.historico.filter(function (x) { return x.id !== id; });
            A.salvar(); A.toast('Correção removida'); A.views.redacao();
          }
        });
      }
      var btDia = e.target.closest('[data-red-dia]');
      if (btDia) {
        var dia = +btDia.getAttribute('data-red-dia');
        var arr = Array.isArray(s.rotina.redacaoDias) ? s.rotina.redacaoDias : [];
        var pos = arr.indexOf(dia);
        if (pos >= 0) arr.splice(pos, 1); else arr.push(dia);
        arr.sort(function (a, b) { return a - b; });
        s.rotina.redacaoDias = arr;
        A.salvar();
        var on = arr.indexOf(dia) >= 0;
        btDia.classList.toggle('on', on);
        btDia.setAttribute('aria-pressed', on ? 'true' : 'false');
        return A.toast(arr.length ? 'Dia(s) da redação: ' + A.lembretes.formatarDias(arr) : 'Selecione ao menos um dia para a redação');
      }
      if (e.target.closest('[data-abrir-lembretes]')) {
        return A.lembretes && A.lembretes.abrirModal(A.views.redacao);
      }
      if (e.target.closest('[data-baixar-ics]')) {
        return A.lembretes && A.lembretes.baixarICS(s);
      }
      if (e.target.closest('[data-tema-limpar]')) {
        s.redacao.temaEscolhido = null;
        A.salvar();
        A.toast('Seleção removida');
        return A.views.redacao();
      }
      if (e.target.closest('[data-tema-sortear]')) {
        return escolherAleatorio(true);
      }
      var btFiltro = e.target.closest('[data-tema-filtro]');
      if (btFiltro) {
        filtroProp = btFiltro.getAttribute('data-tema-filtro');
        Array.prototype.forEach.call(document.querySelectorAll('#filtrosEdTema [data-tema-filtro]'), function (x) { x.classList.toggle('on', x === btFiltro); });
        return atualizarListaTemas();
      }
      var btAno = e.target.closest('[data-tema-ano]');
      if (btAno) {
        anoProp = btAno.getAttribute('data-tema-ano');
        Array.prototype.forEach.call(document.querySelectorAll('#filtrosAnoTema [data-tema-ano]'), function (x) { x.classList.toggle('on', x === btAno); });
        return atualizarListaTemas();
      }
      var btAbrir = e.target.closest('[data-prop-abrir]');
      if (btAbrir) return abrirProposta(btAbrir.getAttribute('data-prop-abrir'));
      var btUsar = e.target.closest('[data-tema-usar]');
      if (btUsar) return usarTema(btUsar.getAttribute('data-tema-usar'));
      var btFeito = e.target.closest('[data-tema-feito]');
      if (btFeito) {
        var tid = btFeito.getAttribute('data-tema-feito');
        var idxF = s.redacao.temasFeitos.indexOf(tid);
        if (idxF >= 0) s.redacao.temasFeitos.splice(idxF, 1); else s.redacao.temasFeitos.push(tid);
        A.salvar();
        A.toast(idxF >= 0 ? 'Proposta desmarcada' : '✓ Proposta marcada como feita!');
        return atualizarListaTemas();
      }
    };

    ultimoHistRed = hist;
    ultimaMetaRed = s.redacao.metaNota || 920;
    if (hist.length && document.getElementById('boxGrafRed')) desenharGraficoRedacao(hist, ultimaMetaRed);

    var chkInputs = A.app().querySelectorAll('.checklist input');
    if (chkInputs.length) {
      var cont = function () {
        var out = document.getElementById('contChk');
        if (out) out.textContent = qtdChk() + ' de ' + TOTAL_CHECK + ' itens cumpridos.';
      };
      Array.prototype.forEach.call(chkInputs, function (inp) {
        inp.addEventListener('change', function () {
          chkMarcados[inp.getAttribute('data-c')] = !!inp.checked;
          cont();
        });
      });
      cont();
    }
    var envRed = document.getElementById('envRed');
    if (envRed) {
      envRed.onclick = function () {
        var tema = document.getElementById('tema').value.trim();
        var marcados = qtdChk();
        var txt = '📝 *Promover ENEM — Redação para correção*\n👤 ' + s.perfil.nome + '\n📌 Tema: ' + (tema || '(não informado)') + '\n✅ Checklist: ' + marcados + ' de ' + TOTAL_CHECK + ' itens\n\nSegue a foto da minha redação 👇\nEnviado em ' + E.agoraBR();
        s.redacao.enviadas = (s.redacao.enviadas || 0) + 1;
        marcarTemaFeitoAuto(s, tema);
        E.marcarFeito(s, 'red-livre'); E.garantirVolta(s); A.salvar();
        window.open(E.whatsapp(txt), '_blank');
        A.toast('Não esqueça de anexar a foto!');
      };
    }
  };

  function desenharGraficoRedacao(hist, meta) {
    var box = document.getElementById('boxGrafRed');
    if (!box) return;
    if (redChart) { try { redChart.destroy(); } catch (e) {} redChart = null; }
    var c = A.chartCores ? A.chartCores() : { texto: '#4A5672', grade: 'rgba(29,42,68,0.1)', pontoFundo: '#FFFFFF' };
    var labels = hist.map(function (x) { return E.br(x.data).slice(0, 5); });
    A.comChart(function (ChartLib) {
      if (!box.isConnected) return;
      box.innerHTML = '<canvas></canvas>';
      redChart = new ChartLib(box.querySelector('canvas').getContext('2d'), {
        type: 'line',
        data: {
          labels: labels,
          datasets: [
            {
              label: 'Nota da redação',
              data: hist.map(function (x) { return x.total; }),
              borderColor: c.linhaRed || '#8E5BB5',
              backgroundColor: c.linhaRedFill || 'rgba(142,91,181,0.18)',
              fill: true,
              borderWidth: 3,
              tension: 0.2,
              pointRadius: 5,
              pointBackgroundColor: c.pontoFundo,
              pointBorderColor: c.linhaRed || '#8E5BB5',
              pointBorderWidth: 2
            },
            {
              label: 'Meta (' + meta + ')',
              data: labels.map(function () { return meta; }),
              borderColor: '#2BA36B',
              borderDash: [6, 6],
              borderWidth: 2,
              pointRadius: 0,
              fill: false
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: c.texto } } },
          scales: {
            x: { ticks: { color: c.texto }, grid: { color: c.grade } },
            y: { min: 0, max: 1000, ticks: { stepSize: 200, color: c.texto }, grid: { color: c.grade } }
          }
        }
      });
    }, function () {
      box.innerHTML = '<p class="mute">Gráfico indisponível offline. Veja as notas na tabela abaixo.</p>';
    });
  }

  A.views.enviar = function (tipo) {
    var s = A.S; tipo = tipo === 'plano' ? 'plano' : 'progresso';
    function texto() { return tipo === 'plano' ? E.textoPlano(s) : E.textoProgresso(s); }
    A.shell('<div class="sec"><div class="olho">WhatsApp do professor · (85) 99262-1003</div><h1>Envie para o professor</h1><p class="mute">Confira o nome, escolha o que mandar e toque no botão verde. O WhatsApp abre com a mensagem pronta: é só enviar.</p></div>' +
      '<div class="grid g2"><div class="card"><label class="olho" for="nm">Seu nome completo</label><input class="campo" id="nm" value="' + A.esc(s.perfil.nome) + '" style="margin:6px 0 4px"><p class="mute" id="avn" style="font-size:.82rem;min-height:1.2em"></p>' +
      '<div class="opcoes" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button class="opcao' + (tipo === 'progresso' ? ' sel' : '') + '" data-t="progresso"><span class="emo">📈</span>Meu progresso<small>missões, acertos e erros</small></button><button class="opcao' + (tipo === 'plano' ? ' sel' : '') + '" data-t="plano"><span class="emo">🗺️</span>Meu plano<small>prioridades e ciclo</small></button></div>' +
      '<div class="acoes"><button class="btn zap" style="flex:1" id="env">💬 Abrir WhatsApp do professor</button><button class="btn sec2" id="copiarMsg">📋 Copiar mensagem</button></div><p class="mute" style="font-size:.82rem;margin-top:10px">Seus dados ficam só neste aparelho e vão apenas para o professor do Promover ENEM. Se o WhatsApp não abrir o link longo no celular, toque em <b>Copiar mensagem</b> e cole na conversa.</p></div>' +
      '<div class="card"><h3>Mensagem que será enviada</h3><pre class="msg" id="prev"></pre></div></div>' +
      '<div class="card sec"><div class="olho">Segurança dos seus dados</div><h2>Backup em arquivo (.json)</h2>' +
      '<p class="mute">Como o seu progresso fica salvo neste navegador, faça um backup de vez em quando ou quando for trocar de celular/computador.</p>' +
      '<div class="acoes"><button class="btn" id="expBkp">⬇ Exportar backup (.json)</button><label class="btn sec2" for="impBkpFile" style="cursor:pointer">⬆ Restaurar backup</label><input type="file" id="impBkpFile" accept=".json,application/json" style="display:none"></div></div>', '');
    var prev = document.getElementById('prev'), nm = document.getElementById('nm');
    prev.textContent = texto();
    nm.addEventListener('input', function () {
      var ok = nm.value.trim().split(/\s+/).length >= 2;
      document.getElementById('avn').textContent = ok ? '' : 'Escreva o nome completo.';
      if (ok) { s.perfil.nome = nm.value.trim().replace(/\s+/g, ' '); A.salvar(); prev.textContent = texto(); }
    });
    A.app().onclick = function (e) {
      var b = e.target.closest('[data-t]'); if (b) { tipo = b.getAttribute('data-t'); Array.prototype.forEach.call(A.app().querySelectorAll('[data-t]'), function (x) { x.classList.toggle('sel', x === b); }); prev.textContent = texto(); }
    };
    document.getElementById('env').onclick = function () {
      if (nm.value.trim().split(/\s+/).length < 2) { nm.focus(); return A.toast('Escreva o seu nome completo primeiro.'); }
      s.envios[tipo] = E.hoje(); A.salvar();
      window.open(E.whatsapp(texto()), '_blank', 'noopener,noreferrer');
    };
    document.getElementById('copiarMsg').onclick = function () {
      var t = texto();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(function () { A.toast('✓ Mensagem copiada! Cole no WhatsApp.'); }).catch(function () { copiarFallback(t); });
      } else copiarFallback(t);
    };
    function copiarFallback(t) {
      var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); A.toast('✓ Mensagem copiada! Cole no WhatsApp.'); } catch (e) { A.toast('Selecione e copie o texto ao lado.'); }
      document.body.removeChild(ta);
    }
    document.getElementById('expBkp').onclick = function () {
      E.exportarBackup(A.S);
      A.toast('✓ Backup baixado (.json)');
    };
    document.getElementById('impBkpFile').addEventListener('change', function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          A.S = E.importarBackup(reader.result);
          A.toast('✓ Backup restaurado com sucesso!');
          A.go('/');
        } catch (err) {
          A.toast(err.message || 'Erro ao restaurar backup.');
        }
      };
      reader.readAsText(file);
    });
  };

  /* ---------- roteador ---------- */
  var ORIGENS = {
    '': { href: '#/', label: '← Início' },
    ciclo: { href: '#/ciclo', label: '← Meu ciclo' },
    biblioteca: { href: '#/biblioteca', label: '← Biblioteca' },
    dominio: { href: '#/dominio', label: '← Mapa de domínio' },
    simulados: { href: '#/simulados', label: '← Simulados' },
    erros: { href: '#/erros', label: '← Erros' },
    redacao: { href: '#/redacao', label: '← Redação' }
  };
  var ultimaHash = location.hash || '#/';
  A.router = function () {
    A.guardaSaida = null;
    A.modoFoco = false;
    ultimaHash = location.hash || '#/';
    A.fecharModal();
    if (A.tutorial && A.tutorial.fecharTour) A.tutorial.fecharTour(false);
    if (A.limparTecladoQuestao) A.limparTecladoQuestao();
    A.app().onclick = null;
    var h = location.hash.replace(/^#\/?/, '');
    if (/^(access_token|refresh_token|error|error_description)=/i.test(h)) h = '';
    var qIdx = h.indexOf('?'), query = '';
    if (qIdx >= 0) { query = h.slice(qIdx + 1); h = h.slice(0, qIdx); }
    var partes = h.split('/'), v = partes[0], arg = partes[1];
    if (v !== 'missao' && v !== 'perfil' && v !== 'teste') {
      A.origemMissao = ORIGENS[v] || ORIGENS[''];
    }
    if (!A.S || !A.S.perfil) return A.views.onboarding(false);
    var res;
    switch (v) {
      case 'perfil': res = A.views.onboarding(true); break;
      case 'teste': res = A.views.teste(); break;
      case 'ciclo': res = A.views.ciclo(); break;
      case 'dominio': res = A.views.dominio ? A.views.dominio() : A.views.ciclo(); break;
      case 'biblioteca': res = A.views.biblioteca(); break;
      case 'simulados': res = A.views.simulados(); break;
      case 'missao': res = A.views.missao(arg); break;
      case 'erros': res = A.views.erros(/(?:^|&)rapida=1(?:&|$)/.test(query) ? { rapida: true } : null); break;
      case 'redacao': res = A.views.redacao(); break;
      case 'enviar': res = A.views.enviar(arg); break;
      default: res = A.views.painel(); break;
    }
    if (A.tutorial && A.tutorial.aposRota) A.tutorial.aposRota();
    return res;
  };
  window.addEventListener('hashchange', function () {
    var novaHash = location.hash || '#/';
    var msgSaida = A.guardaSaida ? A.guardaSaida() : null;
    if (msgSaida && novaHash !== ultimaHash) {
      history.replaceState(null, '', ultimaHash);
      return A.confirmar({
        olho: 'Sair sem concluir?',
        titulo: 'Você tem uma atividade em andamento',
        texto: msgSaida,
        labelOk: 'Sair mesmo assim',
        labelCancelar: 'Continuar aqui',
        onConfirmar: function () {
          A.guardaSaida = null;
          A.modoFoco = false;
          if (location.hash === novaHash) A.router(); else location.hash = novaHash;
        }
      });
    }
    A.router();
  });
  window.addEventListener('beforeunload', function (e) {
    var msgSaida = A.guardaSaida ? A.guardaSaida() : null;
    if (msgSaida) { e.preventDefault(); e.returnValue = msgSaida; return msgSaida; }
  });
  if (window.CLOUD && window.CLOUD.ativo && typeof window.CLOUD.iniciarApp === 'function') {
    window.CLOUD.iniciarApp(function () {
      A.router();
      if (A.lembretes && A.lembretes.iniciar) A.lembretes.iniciar();
    });
  } else {
    A.router();
    if (A.lembretes && A.lembretes.iniciar) A.lembretes.iniciar();
  }
  window.APP_OK = true;
})();
