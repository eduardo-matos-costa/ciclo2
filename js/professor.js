/* Página do professor v3.0: modo local legado (#c= / carteira) + modo nuvem autenticado (Supabase) */
(function () {
  'use strict';
  var M = window.MAPA, E = window.MOTOR, C = window.CLOUD;
  var root = document.getElementById('prof');
  var btnSairProf = document.getElementById('btnSairProf');
  var KEY_PROF = 'promover_prof_v1';
  var ACENTOS = new RegExp('[' + String.fromCharCode(0x300) + '-' + String.fromCharCode(0x36f) + ']', 'g');
  var chartsProf = [];
  var profGrafState = null;

  /* Estado do painel autenticado em nuvem */
  var cloudAtivo = !!(C && C.ativo);
  var mentorSessao = null;
  var mentorPerfil = null;
  var cloudData = { perfis: [], autorizados: [] };
  var abaAtual = 'turma';
  var filtroBusca = '';
  var filtroStatus = 'todos';
  var bannerAviso = null; // { cls: 'ok'|'warn'|'perigo', txt: '...' }
  var hashInicial = (location.hash && location.hash.indexOf('c=') >= 0) ? location.hash : '';

  var STATUS_LBL = {
    ativo: 'Ativo',
    pendente: 'Pendente',
    pausado: 'Pausado',
    cancelado: 'Cancelado',
    vencido: 'Vencido'
  };

  function chartCores() {
    if (window.TEMAS && typeof window.TEMAS.chartCores === 'function') return window.TEMAS.chartCores();
    var dark = document.documentElement.getAttribute('data-mode') === 'dark' || document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      dark: dark,
      texto: dark ? '#E2E8F0' : '#4A5672',
      grade: dark ? 'rgba(241,245,249,0.12)' : 'rgba(29,42,68,0.1)',
      linhaSim: dark ? '#60A5FA' : '#3D5A98',
      linhaSimFill: dark ? 'rgba(96,165,250,0.22)' : 'rgba(61,90,152,0.18)',
      bordaBarra: dark ? '#E2E8F0' : '#1D2A44'
    };
  }

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmtWhats(raw) {
    var d = String(raw || '').replace(/\D/g, '');
    if (!d) return '';
    if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2);
    if (d.length === 11) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
    if (d.length === 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return raw;
  }
  function linkWhats(raw, msg) {
    var d = String(raw || '').replace(/\D/g, '');
    if (d.length === 10 || d.length === 11) d = '55' + d;
    return 'https://wa.me/' + d + (msg ? '?text=' + encodeURIComponent(msg) : '');
  }
  function chaveNome(nome) { return String(nome || '').normalize('NFD').replace(ACENTOS, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'aluno'; }
  function limparCharts() { chartsProf.forEach(function (c) { try { c.destroy(); } catch (e) {} }); chartsProf = []; }

  function ehTesteAuto(p) {
    return !!(p && (p.origem_acesso === 'teste_7d' || p.origem_acesso === 'teste_3d'));
  }

  function siglaTeste(p) {
    return p && p.origem_acesso === 'teste_3d' ? '3d' : '7d';
  }

  function aguardaConfirmacao(p) {
    return !!(p && (p.status_acesso === 'pendente' || ehTesteAuto(p)));
  }

  function statusEfetivo(p) {
    if (!p) return 'pendente';
    if (p.status_acesso === 'ativo' && p.acesso_ate) {
      var ts = Date.parse(p.acesso_ate);
      if (isFinite(ts) && ts < Date.now()) {
        return ehTesteAuto(p) ? 'cancelado' : 'vencido';
      }
    }
    return p.status_acesso || 'pendente';
  }

  function fmtDataCurta(iso) {
    if (!iso) return 'Sem validade';
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(iso))) return E.br(iso);
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '—';
      return d.toLocaleDateString('pt-BR');
    } catch (e) { return '—'; }
  }

  function isoParaInputDate(iso) {
    if (!iso) return '';
    var s = String(iso);
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    return '';
  }

  function baixarJson(obj, filename) {
    var blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 500);
  }

  function baixarCsv(linhas, filename) {
    var blob = new Blob(['\uFEFF' + linhas.join('\n')], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 500);
  }

  function abrirModalProf(html) {
    var prev = document.activeElement;
    var ant = document.getElementById('profModal'); if (ant) ant.remove();
    var d = document.createElement('div');
    d.className = 'modal-fundo'; d.id = 'profModal';
    d.innerHTML = '<div class="modal card" role="dialog" aria-modal="true">' + html + '</div>';
    function fechar() {
      d.remove();
      document.documentElement.classList.remove('modal-aberto');
      document.body.classList.remove('modal-aberto');
      window.removeEventListener('keydown', onKey);
      if (prev && prev.isConnected && typeof prev.focus === 'function') { try { prev.focus({ preventScroll: true }); } catch (e) {} }
    }
    function onKey(ev) { if (ev.key === 'Escape') { ev.preventDefault(); fechar(); } }
    d.addEventListener('click', function (ev) { if (ev.target === d) fechar(); });
    window.addEventListener('keydown', onKey);
    document.body.appendChild(d);
    document.documentElement.classList.add('modal-aberto');
    document.body.classList.add('modal-aberto');
    return { el: d, fechar: fechar };
  }

  function confirmarProf(titulo, texto, onOk, labelOk) {
    var m = abrirModalProf(
      '<div class="olho">Confirmação</div><h2>' + esc(titulo) + '</h2><p class="mute">' + esc(texto) + '</p>' +
      '<div class="acoes" style="justify-content:flex-end">' +
      '<button type="button" class="btn sec2" id="pmCanc">Cancelar</button>' +
      '<button type="button" class="btn perigo" id="pmOk">' + esc(labelOk || 'Remover') + '</button>' +
      '</div>'
    );
    m.el.querySelector('#pmCanc').onclick = m.fechar;
    m.el.querySelector('#pmOk').onclick = function () { m.fechar(); if (onOk) onOk(); };
    setTimeout(function () { var btn = m.el.querySelector('#pmCanc'); if (btn) btn.focus(); }, 20);
  }

  function avisarProf(titulo, texto) {
    var m = abrirModalProf(
      '<div class="olho">Aviso</div><h2>' + esc(titulo) + '</h2><p class="mute">' + esc(texto) + '</p>' +
      '<div class="acoes" style="justify-content:flex-end"><button type="button" class="btn" id="pmClose">Entendi</button></div>'
    );
    m.el.querySelector('#pmClose').onclick = m.fechar;
  }

  function renderGraficosProf() {
    if (!profGrafState) return;
    limparCharts();
    var s = profGrafState.s;
    var c = chartCores();
    if (s.simulados && s.simulados.length) {
      comChart(function (ChartLib) {
        var box = document.getElementById('profGrafSim'); if (!box) return;
        box.innerHTML = '<canvas></canvas>';
        var labels = s.simulados.map(function (x) { return E.br(x.data).slice(0, 5); });
        var meta = E.metaNota(s);
        chartsProf.push(new ChartLib(box.querySelector('canvas').getContext('2d'), {
          type: 'line',
          data: {
            labels: labels,
            datasets: [
              { label: 'Média', data: s.simulados.map(function (x) { return x.media; }), borderColor: c.linhaSim, backgroundColor: c.linhaSimFill || (c.dark ? 'rgba(96,165,250,0.22)' : 'rgba(61,90,152,0.18)'), fill: true, borderWidth: 3, tension: 0.2, pointRadius: 5 },
              { label: 'Meta (' + meta + ')', data: labels.map(function () { return meta; }), borderColor: '#2BA36B', borderDash: [6, 6], borderWidth: 2, pointRadius: 0 }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: c.texto } } },
            scales: {
              x: { ticks: { color: c.texto }, grid: { color: c.grade } },
              y: { suggestedMin: 400, suggestedMax: Math.max(850, meta + 40), ticks: { color: c.texto }, grid: { color: c.grade } }
            }
          }
        }));
      });
    }
    if (s.redacao && s.redacao.historico && s.redacao.historico.length) {
      comChart(function (ChartLib) {
        var box = document.getElementById('profGrafRed'); if (!box) return;
        box.innerHTML = '<canvas></canvas>';
        var hist = s.redacao.historico;
        var keys = ['c1', 'c2', 'c3', 'c4', 'c5'];
        var meds = keys.map(function (k) { return Math.round(hist.reduce(function (acc, x) { return acc + (+x[k] || 0); }, 0) / hist.length); });
        chartsProf.push(new ChartLib(box.querySelector('canvas').getContext('2d'), {
          type: 'bar',
          data: {
            labels: ['C1', 'C2', 'C3', 'C4', 'C5'],
            datasets: [{ label: 'Média (0–200)', data: meds, backgroundColor: meds.map(function (v) { return v >= 160 ? '#2BA36B' : v >= 120 ? '#E8A33D' : '#D64545'; }), borderColor: c.bordaBarra, borderWidth: 2 }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: c.texto } } },
            scales: {
              x: { ticks: { color: c.texto }, grid: { color: c.grade } },
              y: { min: 0, max: 200, ticks: { stepSize: 40, color: c.texto }, grid: { color: c.grade } }
            }
          }
        }));
      });
    }
  }

  function comChart(fn) {
    if (window.Chart) return fn(window.Chart);
    if (document.readyState !== 'complete') {
      window.addEventListener('load', function () { if (window.Chart) fn(window.Chart); }, { once: true });
    }
  }

  /* sistema de temas compartilhado (js/temas.js) */
  function redesenharGraficosTema() {
    if (profGrafState && (document.getElementById('profGrafSim') || document.getElementById('profGrafRed'))) renderGraficosProf();
  }
  window.addEventListener('promover:tema', redesenharGraficosTema);
  if (window.TEMAS && typeof window.TEMAS.aplicar === 'function') {
    window.TEMAS.aplicar(window.TEMAS.atual().id);
  }
  var btTema = document.getElementById('btnTemaProf');
  if (btTema) {
    btTema.onclick = function () {
      if (window.TEMAS && typeof window.TEMAS.abrirSeletor === 'function') window.TEMAS.abrirSeletor();
    };
  }
  if (btnSairProf) {
    btnSairProf.onclick = function () {
      confirmarProf('Sair da conta de mentor?', 'Você precisará entrar novamente com e-mail e senha para gerenciar a turma.', function () {
        var cli = C && C.client();
        var done = function () {
          mentorSessao = null;
          mentorPerfil = null;
          cloudData = { perfis: [], autorizados: [] };
          btnSairProf.style.display = 'none';
          renderLoginMentor();
        };
        if (cli) cli.signOut().then(done).catch(done);
        else done();
      }, 'Sair');
    };
  }

  /* carteira local do professor (modo legado sem nuvem) */
  function loadCarteira() {
    try { var d = JSON.parse(localStorage.getItem(KEY_PROF)); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; }
  }
  function saveCarteira(c) { try { localStorage.setItem(KEY_PROF, JSON.stringify(c)); } catch (e) {} }
  function registrarNaCarteira(code, p, s, st) {
    if (!s.perfil || !s.perfil.nome) return;
    var c = loadCarteira();
    var k = chaveNome(s.perfil.nome);
    var sims = (s.simulados || []).slice().sort(function (a, b) { return (a.data || '').localeCompare(b.data || ''); });
    var reds = (s.redacao && s.redacao.historico ? s.redacao.historico : []).slice().sort(function (a, b) { return (a.data || '').localeCompare(b.data || ''); });
    var ultSim = sims.length ? sims[sims.length - 1].media : null;
    var ultRed = reds.length ? reds[reds.length - 1].total : null;
    var snap = {
      ts: p.ts || Date.now(),
      data: E.hoje(),
      feitas: st.feitas,
      total: st.total,
      externas: st.externas,
      errosVenc: p.ed || 0,
      ultSim: ultSim,
      ultRed: ultRed
    };
    var al = c[k] || { key: k, nome: s.perfil.nome, envios: [] };
    al.nome = s.perfil.nome;
    al.meta = E.metaNota(s);
    al.code = code.indexOf('#c=') >= 0 ? code.slice(code.indexOf('#c=') + 3) : code.trim();
    al.ultimo = snap;
    var jaTem = al.envios.some(function (x) { return x.ts === snap.ts; });
    if (!jaTem) {
      al.envios.push(snap);
      if (al.envios.length > 10) al.envios = al.envios.slice(-10);
    }
    c[k] = al;
    saveCarteira(c);
  }

  function exportarCSV() {
    var c = loadCarteira();
    var lista = Object.keys(c).map(function (k) { return c[k]; }).sort(function (a, b) { return (b.ultimo.ts || 0) - (a.ultimo.ts || 0); });
    if (!lista.length) return;
    var linhas = [['Aluno', 'Meta', 'Ultimo envio', 'Assuntos feitos', 'Total assuntos', 'Por fora', 'Ultimo simulado', 'Ultima redacao', 'Erros vencidos'].join(';')];
    lista.forEach(function (al) {
      var u = al.ultimo || {};
      linhas.push([
        '"' + String(al.nome || '').replace(/"/g, '""') + '"',
        al.meta || 780,
        E.br(u.data),
        u.feitas || 0,
        u.total || 0,
        u.externas || 0,
        u.ultSim != null ? u.ultSim : '',
        u.ultRed != null ? u.ultRed : '',
        u.errosVenc || 0
      ].join(';'));
    });
    baixarCsv(linhas, 'carteira-promover-enem-' + E.hoje() + '.csv');
  }

  function exportarCSVNuvem() {
    var lista = (cloudData.perfis || []).slice();
    if (!lista.length) return avisarProf('Nada para exportar', 'Ainda não há alunos cadastrados na nuvem.');
    var linhas = [['Aluno', 'E-mail', 'WhatsApp', 'Status', 'Validade', 'Meta', 'Ultimo estudo', 'Assuntos feitos', 'Total assuntos', 'Por fora', 'Ultimo simulado', 'Ultima redacao', 'Erros vencidos', 'Origem'].join(';')];
    lista.forEach(function (al) {
      var r = al.resumo || {};
      linhas.push([
        '"' + String(al.nome || '').replace(/"/g, '""') + '"',
        '"' + String(al.email || '').replace(/"/g, '""') + '"',
        '"' + String(fmtWhats(al.whatsapp) || '').replace(/"/g, '""') + '"',
        statusEfetivo(al),
        al.acesso_ate ? fmtDataCurta(al.acesso_ate) : 'Sem validade',
        r.meta || 780,
        r.ultimoEstudo ? E.br(r.ultimoEstudo) : '',
        r.feitas || 0,
        r.total || 0,
        r.externas || 0,
        r.ultSim != null ? r.ultSim : '',
        r.ultRed != null ? r.ultRed : '',
        r.errosVenc || 0,
        al.origem_acesso || ''
      ].join(';'));
    });
    baixarCsv(linhas, 'turma-nuvem-promover-' + E.hoje() + '.csv');
  }

  function gerarAlertasMentor(s, st, p) {
    var alertas = [];
    var ritmo = E.alertaRitmo(s);
    if (ritmo && ritmo.atrasado) {
      alertas.push({ cls: 'warn', txt: '<b>Ritmo abaixo da data do ENEM:</b> previsão de término ' + ritmo.semanas + ' semana(s) após ' + E.br(ritmo.dataEnem) + '. Recomende aumentar blocos/dia ou priorizar Base TRI.' });
    }
    if ((p.ed || 0) >= 5) {
      alertas.push({ cls: 'perigo', txt: '<b>Revisão acumulada:</b> ' + p.ed + ' erros vencidos no caderno esperando revisão ativa.' });
    }
    if (st.externas >= 3 && st.externas >= Math.ceil(st.feitas * 0.5)) {
      alertas.push({ cls: 'warn', txt: '<b>Alto volume só "por fora":</b> ' + st.externas + ' de ' + st.feitas + ' assuntos concluídos sem fazer questões no site. Sugira um Mini-Simulado de Retenção.' });
    }
    var mot = s.motivos || {};
    var totMot = Object.keys(E.MOTIVOS).reduce(function (acc, k) { return acc + (mot[k] || 0); }, 0);
    if (totMot >= 3) {
      var dom = Object.keys(E.MOTIVOS).sort(function (a, b) { return (mot[b] || 0) - (mot[a] || 0); })[0];
      var pctDom = Math.round(100 * (mot[dom] || 0) / totMot);
      if (pctDom >= 40) {
        alertas.push({ cls: 'warn', txt: '<b>Causa dominante de erro:</b> ' + E.MOTIVOS[dom] + ' (' + pctDom + '% de ' + totMot + ' registros).' });
      }
    }
    var reds = s.redacao && s.redacao.historico ? s.redacao.historico : [];
    if (reds.length) {
      var keys = ['c1', 'c2', 'c3', 'c4', 'c5'], pior = null;
      keys.forEach(function (k) {
        var med = Math.round(reds.reduce(function (acc, x) { return acc + (+x[k] || 0); }, 0) / reds.length);
        if (!pior || med < pior.med) pior = { k: k.toUpperCase(), med: med };
      });
      if (pior && pior.med <= 160) {
        alertas.push({ cls: 'warn', txt: '<b>Ponto de atenção na Redação:</b> ' + pior.k + ' é a competência mais baixa (média ' + pior.med + '/200).' });
      }
    }
    if (!alertas.length) {
      alertas.push({ cls: 'ok', txt: '<b>Tudo nos trilhos:</b> ritmo compatível com o calendário e sem alertas críticos no momento.' });
    }
    return alertas;
  }

  /* ---------- relatório completo de um aluno (compartilhado entre código e nuvem) ---------- */
  function renderRelatorioAluno(s, meta) {
    limparCharts();
    profGrafState = null;
    meta = meta || {};
    var st = E.stats(s), pr = E.prioridades(s), v = (s.ciclo && s.ciclo.volta) || { n: 1, itens: [], feitos: [] }, est = E.estimativa(s);
    var er = meta.er != null ? meta.er : st.erros;
    var ed = meta.ed != null ? meta.ed : st.devidos;
    var quando = new Date(meta.ts && isFinite(meta.ts) ? meta.ts : Date.now());
    var pSafe = { er: er, ed: ed, ts: quando.getTime() };

    var alertas = gerarAlertasMentor(s, st, pSafe);
    var alertasHtml = '<div class="card sec"><h3>Diagnóstico automático do mentor</h3>' +
      alertas.map(function (al) { return '<div class="alerta-item ' + al.cls + '">' + al.txt + '</div>'; }).join('') + '</div>';

    var auto = E.materiasAtivas(s).map(function (m) {
      var t = s.teste[m.id];
      return '<tr><td>' + esc(m.nome) + '</td><td>' + esc(E.AUTO[s.perfil.auto[m.id]] || '—') + '</td><td>' + (t ? esc(t[0]) + '/' + esc(t[1]) : '—') + '</td></tr>';
    }).join('');
    var prio = pr.map(function (x) { return '<div class="prio"><b>' + esc(x.m.nome) + '</b><div class="barra" style="--c:' + E.area(x.m.area).cor + '"><i style="width:' + Math.round(100 * x.peso / pr[0].peso) + '%"></i></div><span>' + esc(x.pct) + '%</span></div>'; }).join('');
    var volta = (v.itens || []).map(function (it, i) {
      var ro = E.rotulo(it), f = v.feitos.indexOf(it) >= 0;
      return '<div class="bloco' + (f ? ' feito' : '') + '" style="--c:' + ro.cor + '"><span class="num">' + (f ? '✓' : i + 1) + '</span><span class="info"><small>' + esc(ro.materia) + '</small><b>' + esc(ro.titulo) + '</b></span></div>';
    }).join('');
    var fila = E.fila(s).filter(function (id) { return v.itens.indexOf(id) < 0; }).slice(0, 10).map(function (id, i) { var ro = E.rotulo(id); return '<div class="assunto"><span class="n">' + (i + 1) + '</span><span class="t" style="color:' + ro.cor + '">' + esc(ro.materia) + ' <span style="color:var(--tinta)">· ' + esc(ro.titulo) + '</span></span></div>'; }).join('');
    var feitas = Object.keys(s.missoes).sort(function (a, b) { return (s.missoes[a].externo && !s.missoes[a].total ? 1 : 0) - (s.missoes[b].externo && !s.missoes[b].total ? 1 : 0); }).map(function (k) {
      var x = s.missoes[k], ro = E.rotulo(k), fonte = x.fonte ? ' · ' + esc(x.fonte) : '';
      if (!x.total) return '<tr><td>' + esc(ro.materia) + '</td><td>' + esc(ro.titulo) + '</td><td colspan="2"><span class="tag">Estudo externo' + fonte + '</span></td><td>—</td><td>—</td></tr>';
      return '<tr><td>' + esc(ro.materia) + '</td><td>' + esc(ro.titulo) + (x.externo ? '<br><small class="mute">estudou por fora' + fonte + '</small>' : '') + '</td><td>' + esc(x.primeira) + '/' + esc(x.total) + '</td><td>' + esc(x.melhor) + '/' + esc(x.total) + '</td><td>' + esc(x.tent || 1) + '</td><td>' + esc(x.min || '—') + ' min</td></tr>';
    }).join('');
    var areas = M.areas.map(function (a) { var x = st.porArea[a.id]; if (!x.total) return ''; return '<div class="area-linha"><b>' + esc(a.curto) + '</b><div class="barra" style="--c:' + a.cor + '"><i style="width:' + (x.tot ? Math.round(100 * x.ac / x.tot) : 0) + '%"></i></div><span>' + (x.tot ? Math.round(100 * x.ac / x.tot) + '%' : '—') + '</span></div>'; }).join('');
    var lista = function (arr) { return arr.length ? arr.map(function (i) { return esc(E.rotulo(i).materia + ' · ' + E.rotulo(i).titulo); }).join('<br>') : '<span class="mute">nenhum</span>'; };
    var enem = s.perfil.enem ? M.areas.map(function (a) { return s.perfil.enem[a.id] ? esc(a.curto + ': ' + s.perfil.enem[a.id]) : ''; }).filter(Boolean).join(' · ') : 'não informou';

    var secGraf = '';
    if ((s.simulados && s.simulados.length) || (s.redacao && s.redacao.historico && s.redacao.historico.length)) {
      secGraf = '<div class="grid g2 sec">' +
        (s.simulados && s.simulados.length ? '<div class="card"><h3>Evolução dos simulados vs. Meta ' + esc(E.metaNota(s)) + '+</h3><div class="graf-box" id="profGrafSim"></div></div>' : '') +
        (s.redacao && s.redacao.historico && s.redacao.historico.length ? '<div class="card"><h3>Média por competência (Redação)</h3><div class="graf-box" id="profGrafRed"></div></div>' : '') +
        '</div>';
    }

    var secSims = '';
    if (s.simulados && s.simulados.length) {
      var rowsSim = s.simulados.slice().reverse().map(function (x) {
        var ac = x.acertos || {}, nt = x.notas || {};
        return '<tr><td>' + esc(E.br(x.data)) + '</td><td>' + esc(x.nome) + '</td><td>' + (ac.ling != null ? esc(ac.ling) + '/45' : '—') + '</td><td>' + (ac.hum != null ? esc(ac.hum) + '/45' : '—') + '</td><td>' + (ac.nat != null ? esc(ac.nat) + '/45' : '—') + '</td><td>' + (ac.mat != null ? esc(ac.mat) + '/45' : '—') + '</td><td>' + (nt.red != null ? esc(nt.red) : '—') + '</td><td><b>' + esc(x.media) + '</b></td></tr>';
      }).join('');
      secSims = '<div class="card sec"><h3>Últimos simulados (' + s.simulados.length + ')</h3><div class="tab-scroll"><table class="tab"><tr><th>Data</th><th>Simulado</th><th>Ling</th><th>Hum</th><th>Nat</th><th>Mat</th><th>Red</th><th>Média</th></tr>' + rowsSim + '</table></div></div>';
    }

    var secReds = '';
    if (s.redacao && s.redacao.historico && s.redacao.historico.length) {
      var rowsRed = s.redacao.historico.slice().reverse().map(function (x) {
        return '<tr><td>' + esc(E.br(x.data)) + '</td><td>' + esc(x.tema) + '</td><td>' + esc(x.c1) + '</td><td>' + esc(x.c2) + '</td><td>' + esc(x.c3) + '</td><td>' + esc(x.c4) + '</td><td>' + esc(x.c5) + '</td><td><b>' + esc(x.total) + '</b></td></tr>';
      }).join('');
      secReds = '<div class="card sec"><h3>Últimas redações corrigidas (' + s.redacao.historico.length + ')</h3><div class="tab-scroll"><table class="tab"><tr><th>Data</th><th>Tema</th><th>C1</th><th>C2</th><th>C3</th><th>C4</th><th>C5</th><th>Total</th></tr>' + rowsRed + '</table></div></div>';
    }

    var mot = s.motivos || {};
    var totMot = Object.keys(E.MOTIVOS).reduce(function (acc, k) { return acc + (mot[k] || 0); }, 0);
    var coresMot = { conteudo: '#3D5A98', interpretacao: '#E4572E', desatencao: '#E8A33D', tempo: '#8E5BB5' };
    var secMot = totMot ? (
      '<div class="card sec"><h3>Causas dos erros (' + totMot + (totMot === 1 ? ' registro' : ' registros') + ')</h3>' +
      Object.keys(E.MOTIVOS).map(function (k) {
        var n = mot[k] || 0, pct = Math.round(100 * n / totMot);
        return '<div class="area-linha motivo-linha"><b>' + esc(E.MOTIVOS[k]) + '</b><div class="barra" style="--c:' + coresMot[k] + '"><i style="width:' + pct + '%"></i></div><span>' + pct + '% (' + esc(n) + ')</span></div>';
      }).join('') + '</div>'
    ) : '';

    var difDecl = [], domDecl = [];
    if (s.perfil && s.perfil.autoAssunto) {
      Object.keys(s.perfil.autoAssunto).forEach(function (k) {
        if (!E.assunto(k)) return;
        var dv = +s.perfil.autoAssunto[k];
        if (dv === 3) difDecl.push(k);
        else if (dv === 1) domDecl.push(k);
      });
    }
    var domProfHtml = (difDecl.length ? '<p><b>Dificuldades declaradas (' + difDecl.length + '):</b><br>' + lista(difDecl) + '</p>' : '') +
      (domDecl.length ? '<p><b>Dominados declarados (' + domDecl.length + '):</b><br>' + lista(domDecl) + '</p>' : '');

    var selo = '';
    if (meta.modo === 'nuvem') {
      var stEff = statusEfetivo({ status_acesso: meta.statusAcesso, acesso_ate: meta.acessoAte });
      selo = '<span class="tag ok">☁️ Sincronizado da nuvem</span> ' +
        '<span class="prof-badge ' + esc(stEff) + '">' + esc(STATUS_LBL[stEff] || stEff) + '</span>';
    } else {
      selo = meta.ok ? '<span class="tag ok">✓ código verificado</span>' : '<span class="tag dom-dif">⚠ código alterado: os dados podem ter sido editados</span>';
    }

    var rotuloVoltar = meta.modo === 'nuvem' ? '← Turma na nuvem' : (cloudAtivo ? '← Painel da turma' : '← Carteira de alunos');
    var olhoTxt = meta.modo === 'nuvem'
      ? ('Plano do aluno · sincronizado em ' + esc(quando.toLocaleDateString('pt-BR')) + ' às ' + esc(quando.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })) + (meta.versao ? ' · v' + esc(meta.versao) : ''))
      : ('Plano do aluno · enviado em ' + esc(quando.toLocaleDateString('pt-BR')) + ' às ' + esc(quando.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })));

    root.onclick = null;
    root.innerHTML = '<div class="sec"><div style="margin-bottom:8px"><button class="linkbtn" id="voltarCart">' + rotuloVoltar + '</button></div>' +
      '<div class="olho">' + olhoTxt + '</div>' +
      '<h1>' + esc(s.perfil.nome || meta.nomePerfil || 'Aluno') + '</h1>' +
      (meta.emailPerfil ? '<p class="mute" style="margin:-6px 0 8px">' + esc(meta.emailPerfil) + (meta.whatsPerfil ? ' · <a href="' + esc(linkWhats(meta.whatsPerfil)) + '" target="_blank" rel="noopener noreferrer" style="font-weight:700;color:var(--verde)">📱 ' + esc(fmtWhats(meta.whatsPerfil)) + '</a>' : '') + '</p>' : '') +
      selo + ' <span class="tag inc">🎯 Meta ' + esc(E.metaNota(s)) + '+</span>' +
      (meta.whatsPerfil ? ' <a class="btn zap peq" style="margin-left:4px" href="' + esc(linkWhats(meta.whatsPerfil, 'Olá, ' + (s.perfil.nome || meta.nomePerfil || '').split(' ')[0] + '! Vi seu progresso aqui no Promover ENEM.')) + '" target="_blank" rel="noopener noreferrer">💬 Chamar no WhatsApp</a>' : '') + '</div>' +
      '<div class="kpis"><div class="card kpi"><b>' + esc(st.feitas) + ' / ' + esc(st.total) + '</b><span>assuntos concluídos' + (st.externas ? ' · ' + esc(st.externas) + ' por fora' : '') + '</span></div><div class="card kpi"><b>' + esc(er) + '</b><span>erros no caderno (' + esc(ed) + ' vencidos)</span></div><div class="card kpi"><b>' + esc(E.br(est.fim)) + '</b><span>fim estimado · ' + esc(est.semanas) + ' semanas</span></div></div>' +
      alertasHtml + secGraf +
      '<div class="grid g2 sec"><div class="card"><h3>Perfil</h3><p>🎯 Meta: <b>' + esc(E.metaNota(s)) + '+ pontos</b><br>🌎 ' + (s.perfil.lingua === 'esp' ? 'Espanhol' : 'Inglês') + '<br>🗓️ ' + esc(s.perfil.dias) + ' dias por semana<br>⏱ ' + esc(E.TEMPO[s.perfil.tempo] || '—') + '<br>📄 ENEM anterior: ' + enem + '<br>📝 Redações enviadas: ' + esc(s.redacao.enviadas) + '</p>' +
      '<div class="tab-scroll"><table class="tab"><tr><th>Matéria</th><th>Autoavaliação</th><th>Teste</th></tr>' + auto + '</table></div></div>' +
      '<div class="card"><h3>Prioridades calculadas</h3><p class="mute" style="font-size:.8rem;margin-top:-6px">Divisão das disciplinas objetivas (Redação tem bloco fixo toda semana).</p>' + prio + '<h3 style="margin-top:18px">Acertos na 1ª tentativa</h3>' + areas + '</div></div>' +
      secSims + secReds + secMot +
      '<div class="grid g2 sec"><div class="card"><h3>Volta ' + esc(v.n) + ' · ' + esc(v.feitos.length) + ' de ' + esc(v.itens.length) + '</h3>' + volta + '</div>' +
      '<div class="card"><h3>Próximos na fila</h3>' + (fila || '<p class="mute">Fila vazia.</p>') + '<h3 style="margin-top:18px">Ajustes do aluno</h3><p><b>Pulados (com teste):</b><br>' + lista(s.ciclo.pulados) + '</p><p><b>Reestudar:</b><br>' + lista(s.ciclo.reestudar) + '</p><p><b>Adiantados:</b><br>' + lista(s.ciclo.adiantados) + '</p>' + domProfHtml + '</div></div>' +
      '<div class="card sec"><h3>Missões feitas</h3><p class="mute" style="font-size:.84rem;margin-top:-6px">"Estudo externo" = o aluno estudou o assunto em outra fonte e não fez as questões do site. Esses assuntos não entram nos percentuais de acerto.</p>' + (feitas ? '<div class="tab-scroll"><table class="tab"><tr><th>Matéria</th><th>Assunto</th><th>1ª tentativa</th><th>Melhor</th><th>Tentativas</th><th>Tempo</th></tr>' + feitas + '</table></div>' : '<p class="mute">Nenhuma missão concluída ainda.</p>') + '</div>' +
      '<div class="acoes"><button class="btn sec2" id="outro">' + rotuloVoltar + '</button><button class="btn sec2" onclick="window.print()">Imprimir</button></div>';

    var voltarFn = function () {
      profGrafState = null;
      history.replaceState(null, '', location.pathname);
      if (cloudAtivo && mentorSessao) renderPainelNuvem(meta.modo === 'nuvem' ? 'turma' : 'codigo');
      else entrada();
    };
    document.getElementById('outro').onclick = voltarFn;
    document.getElementById('voltarCart').onclick = voltarFn;

    profGrafState = { s: s };
    renderGraficosProf();
  }

  /* ---------- modo legado local (inalterado quando sem nuvem) ---------- */
  function entrada(msg) {
    limparCharts();
    var c = loadCarteira();
    var lista = Object.keys(c).map(function (k) { return c[k]; }).sort(function (a, b) { return (b.ultimo.ts || 0) - (a.ultimo.ts || 0); });
    var carteiraHtml = '';
    if (lista.length) {
      var rows = lista.map(function (al) {
        var u = al.ultimo || {};
        var ant = al.envios && al.envios.length >= 2 ? al.envios[al.envios.length - 2] : null;
        var diffSim = u.ultSim != null && ant && ant.ultSim != null ? (u.ultSim - ant.ultSim) : null;
        var diasSem = u.data ? E.diasEntre(u.data, E.hoje()) : 0;
        var tagDias = diasSem >= 10 ? ' <span class="tag re">' + diasSem + 'd sem enviar</span>' : '';
        return '<tr><td><b>' + esc(al.nome) + '</b><br><small class="mute">Meta ' + (al.meta || 780) + '+ · ' + (al.envios ? al.envios.length : 1) + ' envio(s)</small>' + tagDias + '</td>' +
          '<td>' + E.br(u.data) + '</td>' +
          '<td>' + (u.feitas || 0) + '/' + (u.total || 0) + (u.externas ? '<br><small class="mute">' + u.externas + ' por fora</small>' : '') + '</td>' +
          '<td>' + (u.ultSim != null ? '<b>' + u.ultSim + '</b>' + (diffSim != null ? ' <small style="color:' + (diffSim >= 0 ? 'var(--verde)' : 'var(--vermelho)') + '">(' + (diffSim >= 0 ? '+' : '') + diffSim + ')</small>' : '') : '—') + '</td>' +
          '<td>' + (u.ultRed != null ? u.ultRed : '—') + '</td>' +
          '<td>' + (u.errosVenc ? '<span class="tag re">' + u.errosVenc + '</span>' : '0') + '</td>' +
          '<td><div style="display:flex;gap:6px"><button class="btn peq" data-open="' + esc(al.key) + '">Abrir</button><button class="linkbtn" data-rm="' + esc(al.key) + '" title="Remover da carteira">✕</button></div></td></tr>';
      }).join('');
      carteiraHtml = '<div class="card sec"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div><div class="olho">Salvo só neste navegador</div><h2 style="margin-bottom:0">Carteira de mentorados (' + lista.length + ')</h2></div><button class="btn peq sec2" id="expCsv">⬇ Exportar CSV</button></div>' +
        '<div class="tab-scroll"><table class="tab"><tr><th>Aluno</th><th>Último envio</th><th>Assuntos</th><th>Simulado</th><th>Redação</th><th>Erros venc.</th><th></th></tr>' + rows + '</table></div></div>';
    }

    root.innerHTML = '<div class="sec"><div class="olho">Página do professor</div><h1>Ver o plano de um aluno</h1><p class="mute">Abra o link que veio na mensagem do aluno, ou cole aqui o link ou o código. Todo aluno aberto é salvo automaticamente na sua carteira abaixo.</p></div>' +
      '<div class="card"><textarea class="campo" id="cod" rows="4" placeholder="Cole o link ou o código do aluno"></textarea>' + (msg ? '<p style="color:var(--vermelho);font-weight:700">' + msg + '</p>' : '') +
      '<div class="acoes"><button class="btn" id="ver">Ver plano →</button></div></div>' + carteiraHtml;
    document.getElementById('ver').onclick = function () { abrir(document.getElementById('cod').value); };
    var csv = document.getElementById('expCsv'); if (csv) csv.onclick = exportarCSV;
    root.onclick = function (e) {
      var op = e.target.closest('[data-open]');
      if (op) { var al = loadCarteira()[op.getAttribute('data-open')]; if (al && al.code) abrir(al.code); return; }
      var rm = e.target.closest('[data-rm]');
      if (rm) {
        var key = rm.getAttribute('data-rm');
        var c2 = loadCarteira();
        var alRm = c2[key];
        confirmarProf(
          'Remover aluno da carteira?',
          (alRm ? '"' + alRm.nome + '"' : 'Este aluno') + ' será removido apenas da carteira salva neste navegador. Você pode reabrir o link/código dele quando quiser.',
          function () { delete c2[key]; saveCarteira(c2); entrada(); }
        );
      }
    };
  }

  function abrir(code) {
    var r;
    try { r = E.decodificar(code); } catch (e) {
      if (cloudAtivo && mentorSessao) {
        bannerAviso = { cls: 'perigo', txt: 'Não consegui ler esse código. Confira se copiou tudo.' };
        return renderPainelNuvem('codigo');
      }
      return entrada('Não consegui ler esse código. Confira se copiou tudo.');
    }
    var p = r.p && typeof r.p === 'object' ? r.p : {};
    var er = Math.max(0, Math.round(Number(p.er) || 0));
    var ed = Math.max(0, Math.round(Number(p.ed) || 0));
    var ts = Number(p.ts);
    var quando = new Date(Number.isFinite(ts) && ts > 0 ? ts : Date.now());
    var pSafe = { er: er, ed: ed, ts: quando.getTime() };
    var s = E.estadoDePayload(p), st = E.stats(s);
    if (r.ok && !cloudAtivo) registrarNaCarteira(code, pSafe, s, st);
    renderRelatorioAluno(s, { modo: 'codigo', ok: r.ok, er: er, ed: ed, ts: pSafe.ts });
  }

  /* ---------- modo nuvem autenticado (mentor) ---------- */
  function renderLoginMentor(msgErro) {
    limparCharts();
    profGrafState = null;
    if (btnSairProf) btnSairProf.style.display = 'none';
    root.onclick = null;
    root.innerHTML =
      '<div class="auth-wrap" style="min-height:calc(100vh - 130px)">' +
        '<div class="card auth-card">' +
          '<div class="olho">Painel do mentor · Nuvem</div>' +
          '<h1 style="font-size:1.5rem;margin-bottom:6px">Acesso do professor</h1>' +
          '<p class="mute" style="margin-top:0;font-size:.88rem">Entre com a sua conta de mentor para acompanhar a turma, aprovar novos alunos e pré-liberar e-mails.</p>' +
          '<form id="formMentorLogin" autocomplete="on">' +
            '<label class="auth-lbl" for="mlEmail">E-mail do mentor</label>' +
            '<input class="campo" id="mlEmail" type="email" inputmode="email" autocomplete="email" required placeholder="professor@exemplo.com">' +
            '<label class="auth-lbl" for="mlSenha">Senha</label>' +
            '<div class="auth-pass">' +
              '<input class="campo" id="mlSenha" type="password" autocomplete="current-password" required placeholder="Sua senha">' +
              '<button type="button" class="auth-eye" id="mlOlho" aria-label="Mostrar senha">👁</button>' +
            '</div>' +
            '<div class="alerta-item perigo" id="mlErro" style="' + (msgErro ? 'display:block' : 'display:none') + ';margin-top:12px">' + esc(msgErro || '') + '</div>' +
            '<div class="acoes"><button type="submit" class="btn full" id="mlEnviar">Entrar no painel →</button></div>' +
          '</form>' +
        '</div>' +
      '</div>';

    var olho = document.getElementById('mlOlho');
    if (olho) {
      olho.onclick = function () {
        var inp = document.getElementById('mlSenha');
        var vis = inp.type === 'text';
        inp.type = vis ? 'password' : 'text';
        olho.textContent = vis ? '👁' : '🙈';
        olho.setAttribute('aria-label', vis ? 'Mostrar senha' : 'Ocultar senha');
      };
    }

    document.getElementById('formMentorLogin').onsubmit = function (ev) {
      ev.preventDefault();
      var errEl = document.getElementById('mlErro');
      errEl.style.display = 'none'; errEl.textContent = '';
      var email = document.getElementById('mlEmail').value.trim().toLowerCase();
      var senha = document.getElementById('mlSenha').value;
      var bt = document.getElementById('mlEnviar');
      bt.disabled = true; bt.textContent = 'Entrando…';
      var cli = C.client();
      cli.signInWithPassword(email, senha).then(function (sess) {
        return verificarEEntrarMentor(sess);
      }).catch(function (err) {
        bt.disabled = false; bt.textContent = 'Entrar no painel →';
        errEl.textContent = (err && err.message) || 'Não foi possível entrar.';
        errEl.style.display = 'block';
      });
    };
  }

  function verificarEEntrarMentor(sess) {
    var cli = C.client();
    return cli.rest('/perfis?user_id=eq.' + encodeURIComponent(sess.user.id) + '&select=user_id,email,nome,role,status_acesso').then(function (rows) {
      var p = (rows && rows[0]) || null;
      if (!p || p.role !== 'mentor' || p.status_acesso !== 'ativo') {
        return cli.signOut().then(function () {
          renderLoginMentor('Esta conta não tem permissão de mentor (ou está inativa). Entre com a conta do professor.');
        });
      }
      mentorSessao = sess;
      mentorPerfil = p;
      if (btnSairProf) btnSairProf.style.display = '';
      if (hashInicial) {
        var h = hashInicial;
        hashInicial = '';
        return carregarPainelNuvem('codigo', true).then(function () { abrir(h); });
      }
      return carregarPainelNuvem(abaAtual);
    }).catch(function (err) {
      renderLoginMentor((err && err.message) || 'Não foi possível verificar suas permissões de mentor.');
    });
  }

  function carregarPainelNuvem(aba, silencioso) {
    if (aba) abaAtual = aba;
    if (!silencioso) {
      root.innerHTML = '<div class="vazio">Carregando turma da nuvem…</div>';
    }
    return C.client().invoke('mentor-alunos', { action: 'listar_painel' }).then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error) || 'Não foi possível carregar a turma.');
      cloudData = {
        perfis: Array.isArray(res.perfis) ? res.perfis : [],
        autorizados: Array.isArray(res.autorizados) ? res.autorizados : []
      };
      if (!silencioso) renderPainelNuvem(abaAtual);
    }).catch(function (err) {
      if (err && err.status === 401) {
        C.client().signOut();
        return renderLoginMentor('Sua sessão expirou. Entre novamente.');
      }
      if (!silencioso) {
        bannerAviso = { cls: 'perigo', txt: (err && err.message) || 'Erro ao carregar dados da turma.' };
        renderPainelNuvem(abaAtual);
      }
    });
  }

  function renderModalSenhaTemp(res, whatsapp) {
    var msg = 'Olá, ' + (res.nome || '') + '! Sua senha temporária na plataforma Promover ENEM é:\n\n' + res.senha_temporaria + '\n\nE-mail: ' + res.email + '\nAo entrar, o site vai pedir para você criar uma nova senha pessoal.';
    var m = abrirModalProf(
      '<div class="olho">Senha temporária gerada</div>' +
      '<h2>' + esc(res.nome || res.email) + '</h2>' +
      '<p class="mute">Envie esta senha ao aluno. No próximo login, ele será obrigado a escolher uma nova senha pessoal.</p>' +
      '<div class="prof-modal-pass" id="tmpPassVal">' + esc(res.senha_temporaria) + '</div>' +
      '<div class="acoes">' +
        '<button type="button" class="btn" id="tmpCopy">📋 Copiar senha</button>' +
        '<a class="btn zap" href="' + esc(whatsapp ? linkWhats(whatsapp, msg) : ('https://wa.me/?text=' + encodeURIComponent(msg))) + '" target="_blank" rel="noopener noreferrer">💬 Enviar no WhatsApp</a>' +
        '<button type="button" class="btn sec2" id="tmpClose">Fechar</button>' +
      '</div>'
    );
    m.el.querySelector('#tmpClose').onclick = m.fechar;
    m.el.querySelector('#tmpCopy').onclick = function () {
      var bt = m.el.querySelector('#tmpCopy');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(res.senha_temporaria).then(function () {
          bt.textContent = '✓ Copiado!';
          setTimeout(function () { bt.textContent = '📋 Copiar senha'; }, 1800);
        }).catch(function () {});
      }
    };
  }

  function renderModalAcesso(al) {
    var stAtual = al.status_acesso === 'pendente' ? 'ativo' : al.status_acesso;
    var m = abrirModalProf(
      '<div class="olho">Gerenciar acesso</div>' +
      '<h2>' + esc(al.nome || al.email) + '</h2>' +
      '<p class="mute" style="margin-top:0">' + esc(al.email) + '</p>' +
      '<form id="formAcesso">' +
        '<label class="auth-lbl" for="acStatus">Status do acesso</label>' +
        '<select class="campo" id="acStatus">' +
          '<option value="ativo"' + (stAtual === 'ativo' ? ' selected' : '') + '>Ativo (liberado)</option>' +
          '<option value="pausado"' + (stAtual === 'pausado' ? ' selected' : '') + '>Pausado (temporário)</option>' +
          '<option value="cancelado"' + (stAtual === 'cancelado' ? ' selected' : '') + '>Cancelado</option>' +
        '</select>' +
        '<label class="auth-lbl" for="acAte">Válido até (opcional — deixe em branco para sem validade)</label>' +
        '<input class="campo" type="date" id="acAte" value="' + esc(isoParaInputDate(al.acesso_ate)) + '">' +
        '<div class="acoes" style="justify-content:flex-end">' +
          '<button type="button" class="btn sec2" id="acCanc">Cancelar</button>' +
          '<button type="submit" class="btn" id="acSalvar">Salvar alteração</button>' +
        '</div>' +
      '</form>'
    );
    m.el.querySelector('#acCanc').onclick = m.fechar;
    m.el.querySelector('#formAcesso').onsubmit = function (ev) {
      ev.preventDefault();
      var bt = m.el.querySelector('#acSalvar');
      bt.disabled = true; bt.textContent = 'Salvando…';
      var novoSt = m.el.querySelector('#acStatus').value;
      var novaData = m.el.querySelector('#acAte').value || null;
      C.client().invoke('mentor-alunos', {
        action: 'atualizar_acesso',
        user_id: al.user_id,
        status_acesso: novoSt,
        acesso_ate: novaData
      }).then(function () {
        m.fechar();
        bannerAviso = { cls: 'ok', txt: 'Acesso de <b>' + esc(al.nome || al.email) + '</b> atualizado para <b>' + esc(STATUS_LBL[novoSt] || novoSt) + '</b>.' };
        carregarPainelNuvem(abaAtual);
      }).catch(function (err) {
        bt.disabled = false; bt.textContent = 'Salvar alteração';
        avisarProf('Erro ao atualizar acesso', (err && err.message) || 'Tente novamente.');
      });
    };
  }

  function renderModalAprovar(al) {
    var m = abrirModalProf(
      '<div class="olho">Confirmar aluno</div>' +
      '<h2>' + esc(al.nome || al.email) + '</h2>' +
      '<p class="mute" style="margin-top:0">Confirmar remove o limite automático de ' + (al.origem_acesso === 'teste_3d' ? '3' : '7') + ' dias para <code>' + esc(al.email) + '</code>. Deixe a validade em branco para acesso definitivo (sem validade).</p>' +
      '<form id="formAprovar">' +
        '<label class="auth-lbl" for="apAte">Válido até (opcional — deixe em branco para sem validade)</label>' +
        '<input class="campo" type="date" id="apAte">' +
        '<div class="acoes" style="justify-content:flex-end">' +
          '<button type="button" class="btn sec2" id="apCanc">Cancelar</button>' +
          '<button type="submit" class="btn" id="apOk">✓ Confirmar acesso</button>' +
        '</div>' +
      '</form>'
    );
    m.el.querySelector('#apCanc').onclick = m.fechar;
    m.el.querySelector('#formAprovar').onsubmit = function (ev) {
      ev.preventDefault();
      var bt = m.el.querySelector('#apOk');
      bt.disabled = true; bt.textContent = 'Confirmando…';
      var ate = m.el.querySelector('#apAte').value || null;
      C.client().invoke('mentor-alunos', {
        action: 'aprovar_aluno',
        user_id: al.user_id,
        acesso_ate: ate
      }).then(function () {
        m.fechar();
        bannerAviso = { cls: 'ok', txt: '<b>' + esc(al.nome || al.email) + '</b> confirmado com sucesso!' };
        carregarPainelNuvem(abaAtual);
      }).catch(function (err) {
        bt.disabled = false; bt.textContent = '✓ Confirmar acesso';
        avisarProf('Erro ao confirmar aluno', (err && err.message) || 'Tente novamente.');
      });
    };
  }

  function abrirAlunoNuvem(uid) {
    var al = cloudData.perfis.filter(function (x) { return x.user_id === uid; })[0];
    if (!al) return;
    C.client().rest('/estados_alunos?user_id=eq.' + encodeURIComponent(uid) + '&select=estado_json,versao,updated_at').then(function (rows) {
      var row = (rows && rows[0]) || null;
      if (!row || !row.estado_json) {
        return avisarProf('Aluno ainda não iniciou o ciclo', (al.nome || al.email) + ' ainda não concluiu a configuração inicial (ou não sincronizou o primeiro progresso).');
      }
      var s = E.migrar(row.estado_json);
      renderRelatorioAluno(s, {
        modo: 'nuvem',
        versao: row.versao,
        ts: row.updated_at ? Date.parse(row.updated_at) : Date.now(),
        nomePerfil: al.nome,
        emailPerfil: al.email,
        whatsPerfil: al.whatsapp || '',
        statusAcesso: al.status_acesso,
        acessoAte: al.acesso_ate
      });
    }).catch(function (err) {
      avisarProf('Erro ao abrir aluno', (err && err.message) || 'Não foi possível baixar os dados deste aluno.');
    });
  }

  function acharPerfil(uid) {
    for (var i = 0; i < cloudData.perfis.length; i++) {
      if (cloudData.perfis[i].user_id === uid) return cloudData.perfis[i];
    }
    return null;
  }

  function renderPainelNuvem(aba) {
    limparCharts();
    profGrafState = null;
    if (aba && aba !== 'codigo') abaAtual = aba;
    if (abaAtual === 'codigo') abaAtual = 'turma';
    if (btnSairProf) btnSairProf.style.display = '';

    var perfis = cloudData.perfis || [];
    var autorizados = cloudData.autorizados || [];
    var pendentes = perfis.filter(aguardaConfirmacao);
    var ativosCount = perfis.filter(function (p) { return statusEfetivo(p) === 'ativo'; }).length;
    var preLivres = autorizados.filter(function (a) { return a.ativo && !a.usado_em; }).length;
    var errosCrit = perfis.filter(function (p) { return p.resumo && (+p.resumo.errosVenc || 0) >= 5; }).length;

    var avisoHtml = bannerAviso
      ? '<div class="alerta-item ' + esc(bannerAviso.cls || 'ok') + '" style="margin-bottom:12px">' + bannerAviso.txt + '</div>'
      : '';
    bannerAviso = null;

    var tabsHtml =
      '<div class="prof-tabs" role="tablist">' +
        '<button type="button" role="tab" aria-selected="' + (abaAtual === 'turma') + '" class="prof-tab' + (abaAtual === 'turma' ? ' on' : '') + '" data-pf-tab="turma">👥 Turma (' + perfis.length + ')</button>' +
        '<button type="button" role="tab" aria-selected="' + (abaAtual === 'pendentes') + '" class="prof-tab' + (abaAtual === 'pendentes' ? ' on' : '') + '" data-pf-tab="pendentes">⏳ Aguardando confirmação' + (pendentes.length ? ' <em>' + pendentes.length + '</em>' : '') + '</button>' +
        '<button type="button" role="tab" aria-selected="' + (abaAtual === 'autorizados') + '" class="prof-tab' + (abaAtual === 'autorizados' ? ' on' : '') + '" data-pf-tab="autorizados">✅ E-mails pré-liberados (' + autorizados.length + ')</button>' +
      '</div>';

    var bodyHtml = '';
    if (abaAtual === 'turma') {
      var q = filtroBusca.trim().toLowerCase();
      var qDig = q.replace(/\D/g, '');
      var filtrados = perfis.filter(function (al) {
        var st = statusEfetivo(al);
        if (filtroStatus === 'ativos' && st !== 'ativo') return false;
        if (filtroStatus === 'aguardando' && !aguardaConfirmacao(al)) return false;
        if (filtroStatus === 'pausados' && st !== 'pausado' && st !== 'cancelado' && st !== 'vencido') return false;
        if (q) {
          var hay = ((al.nome || '') + ' ' + (al.email || '')).toLowerCase();
          var hitTxt = hay.indexOf(q) >= 0;
          var hitZap = qDig.length >= 4 && String(al.whatsapp || '').replace(/\D/g, '').indexOf(qDig) >= 0;
          if (!hitTxt && !hitZap) return false;
        }
        return true;
      });
      var rowsTurma = filtrados.map(function (al) {
        var r = al.resumo || {};
        var st = statusEfetivo(al);
        var emTeste = ehTesteAuto(al);
        var sgT = siglaTeste(al);
        var badgeCls = emTeste ? (st === 'ativo' ? 'pendente' : 'cancelado') : st;
        var badgeTxt = emTeste ? (st === 'ativo' ? 'Teste ' + sgT : 'Cancelado (' + sgT + ')') : (STATUS_LBL[st] || st);
        var ultData = r.ultimoEstudo ? E.br(r.ultimoEstudo) : '—';
        var whatsHtml = al.whatsapp
          ? '<br><a href="' + esc(linkWhats(al.whatsapp)) + '" target="_blank" rel="noopener noreferrer" style="font-size:.78rem;font-weight:700;color:var(--verde);text-decoration:none">📱 ' + esc(fmtWhats(al.whatsapp)) + '</a>'
          : '';
        return '<tr>' +
          '<td><b>' + esc(al.nome || '(sem nome)') + '</b> <span class="prof-badge ' + esc(badgeCls) + '">' + esc(badgeTxt) + '</span><br><small class="mute">' + esc(al.email) + ' · Meta ' + esc(r.meta || 780) + '+</small>' + whatsHtml + '</td>' +
          '<td>' + esc(ultData) + '</td>' +
          '<td>' + (r.total ? esc(r.feitas || 0) + '/' + esc(r.total) : '—') + (r.externas ? '<br><small class="mute">' + esc(r.externas) + ' por fora</small>' : '') + '</td>' +
          '<td>' + (r.ultSim != null ? '<b>' + esc(r.ultSim) + '</b>' : '—') + '</td>' +
          '<td>' + (r.ultRed != null ? esc(r.ultRed) : '—') + '</td>' +
          '<td>' + (r.errosVenc ? '<span class="tag re">' + esc(r.errosVenc) + '</span>' : '0') + '</td>' +
          '<td><small>' + esc(fmtDataCurta(al.acesso_ate)) + '</small></td>' +
          '<td><div style="display:flex;gap:6px;flex-wrap:wrap">' +
            '<button type="button" class="btn peq" data-open-uid="' + esc(al.user_id) + '">Abrir</button>' +
            (al.whatsapp ? '<a class="btn zap peq" href="' + esc(linkWhats(al.whatsapp)) + '" target="_blank" rel="noopener noreferrer" title="Chamar no WhatsApp">💬</a>' : '') +
            '<button type="button" class="btn sec2 peq" data-reset-uid="' + esc(al.user_id) + '" title="Gerar senha temporária">🔑 Senha</button>' +
            ((st === 'pendente' || emTeste)
              ? '<button type="button" class="btn sec2 peq" data-aprovar-uid="' + esc(al.user_id) + '" title="Confirmar acesso do aluno">✓ Confirmar</button>' +
                '<button type="button" class="btn sec2 peq" data-acesso-uid="' + esc(al.user_id) + '" title="Pausar, cancelar ou definir validade">⚙ Acesso</button>'
              : '<button type="button" class="btn sec2 peq" data-acesso-uid="' + esc(al.user_id) + '" title="Pausar, reativar ou definir validade">' + (st === 'ativo' ? '⏸ Pausar' : '▶ Ativar') + '</button>') +
          '</div></td>' +
        '</tr>';
      }).join('');

      bodyHtml =
        '<div class="kpis k4">' +
          '<div class="card kpi"><b>' + ativosCount + '</b><span>alunos ativos</span></div>' +
          '<div class="card kpi"><b>' + pendentes.length + '</b><span>aguardando confirmação</span></div>' +
          '<div class="card kpi"><b>' + preLivres + '</b><span>e-mails pré-liberados</span></div>' +
          '<div class="card kpi"><b>' + errosCrit + '</b><span>com ≥5 erros vencidos</span></div>' +
        '</div>' +
        '<div class="card sec">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;flex:1;min-width:220px">' +
              '<input class="campo" id="pfBusca" type="search" placeholder="Buscar nome, e-mail ou WhatsApp…" value="' + esc(filtroBusca) + '" style="max-width:280px">' +
              '<select class="campo" id="pfFiltro" style="max-width:170px">' +
                '<option value="todos"' + (filtroStatus === 'todos' ? ' selected' : '') + '>Todos (' + perfis.length + ')</option>' +
                '<option value="ativos"' + (filtroStatus === 'ativos' ? ' selected' : '') + '>Ativos (' + ativosCount + ')</option>' +
                '<option value="aguardando"' + (filtroStatus === 'aguardando' ? ' selected' : '') + '>Aguardando confirmação (' + pendentes.length + ')</option>' +
                '<option value="pausados"' + (filtroStatus === 'pausados' ? ' selected' : '') + '>Pausados / vencidos</option>' +
              '</select>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
              '<button type="button" class="btn peq sec2" id="pfReload">🔄 Atualizar</button>' +
              '<button type="button" class="btn peq sec2" id="pfCsv">⬇ CSV</button>' +
              '<button type="button" class="btn peq" id="pfBackup">💾 Backup (.json)</button>' +
            '</div>' +
          '</div>' +
          (filtrados.length
            ? '<div class="tab-scroll"><table class="tab"><tr><th>Aluno</th><th>Último estudo</th><th>Assuntos</th><th>Simulado</th><th>Redação</th><th>Erros venc.</th><th>Validade</th><th>Ações</th></tr>' + rowsTurma + '</table></div>'
            : '<p class="mute" style="margin:12px 0 0">Nenhum aluno encontrado para este filtro.</p>') +
        '</div>';
    } else if (abaAtual === 'pendentes') {
      var rowsPend = pendentes.map(function (al) {
        var st = statusEfetivo(al);
        var sgP = siglaTeste(al);
        var sitHtml = ehTesteAuto(al)
          ? (st === 'ativo'
            ? '<span class="prof-badge pendente">Teste ' + sgP + ' · até ' + esc(fmtDataCurta(al.acesso_ate)) + '</span>'
            : '<span class="prof-badge cancelado">Cancelado (' + sgP + ' expirou)</span>')
          : '<span class="prof-badge pendente">Pendente</span>';
        return '<tr>' +
          '<td><b>' + esc(al.nome || '(sem nome)') + '</b><br><small class="mute">' + esc(al.email) + '</small>' +
          (al.whatsapp ? '<br><a href="' + esc(linkWhats(al.whatsapp)) + '" target="_blank" rel="noopener noreferrer" style="font-size:.78rem;font-weight:700;color:var(--verde);text-decoration:none">📱 ' + esc(fmtWhats(al.whatsapp)) + '</a>' : '') +
          '</td>' +
          '<td>' + sitHtml + '</td>' +
          '<td>' + esc(fmtDataCurta(al.created_at)) + '</td>' +
          '<td><div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="button" class="btn peq" data-aprovar-uid="' + esc(al.user_id) + '">✓ Confirmar</button>' +
            '<button type="button" class="btn perigo peq" data-recusar-uid="' + esc(al.user_id) + '">✕ Recusar</button>' +
          '</div></td>' +
        '</tr>';
      }).join('');
      bodyHtml =
        '<div class="card sec">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
            '<div><div class="olho">Confirmação de contas</div><h2 style="margin-bottom:4px">Contas aguardando confirmação (' + pendentes.length + ')</h2></div>' +
            '<button type="button" class="btn peq sec2" id="pfReload">🔄 Atualizar</button>' +
          '</div>' +
          '<p class="mute" style="margin-top:0">Novos alunos entram automaticamente com 7 dias de acesso. Confirme para liberar definitivamente — caso contrário, o acesso é cancelado automaticamente após 7 dias.</p>' +
          (pendentes.length
            ? '<div class="tab-scroll"><table class="tab"><tr><th>Aluno</th><th>Situação</th><th>Cadastro</th><th>Decisão</th></tr>' + rowsPend + '</table></div>'
            : '<div class="alerta-item ok">Nenhuma conta aguardando confirmação no momento.</div>') +
        '</div>';
    } else if (abaAtual === 'autorizados') {
      var rowsAut = autorizados.map(function (a) {
        var usado = !!a.usado_em;
        return '<tr>' +
          '<td><b>' + esc(a.email) + '</b></td>' +
          '<td><span class="prof-badge ' + (usado ? 'ativo' : 'pendente') + '">' + (usado ? 'Conta criada' : 'Aguardando 1º acesso') + '</span></td>' +
          '<td>' + esc(fmtDataCurta(a.acesso_ate)) + '</td>' +
          '<td><small class="mute">' + esc(a.observacao || '—') + '</small></td>' +
          '<td><button type="button" class="linkbtn" data-rm-aut="' + esc(a.email) + '" title="Remover autorização" style="color:var(--vermelho)">✕</button></td>' +
        '</tr>';
      }).join('');
      bodyHtml =
        '<div class="card sec">' +
          '<div class="olho">Liberação antecipada</div>' +
          '<h2 style="margin-bottom:6px">Pré-liberar e-mails de alunos</h2>' +
          '<p class="mute" style="margin-top:0">Cole 1 ou até 200 e-mails (separados por linha, vírgula ou espaço). Quem já tinha conta pendente é aprovado automaticamente.</p>' +
          '<form id="formAutorizar">' +
            '<label class="auth-lbl" for="autEmails">E-mails dos alunos</label>' +
            '<textarea class="campo" id="autEmails" rows="4" required placeholder="aluno1@gmail.com&#10;aluno2@gmail.com"></textarea>' +
            '<div class="grid g2" style="gap:10px;margin-top:6px">' +
              '<div><label class="auth-lbl" for="autAte">Validade do acesso (opcional)</label><input class="campo" id="autAte" type="date"></div>' +
              '<div><label class="auth-lbl" for="autObs">Observação (opcional)</label><input class="campo" id="autObs" type="text" maxlength="140" placeholder="Ex.: Turma 2027 · Pix confirmado"></div>' +
            '</div>' +
            '<div class="acoes"><button type="submit" class="btn" id="autEnviar">Liberar e-mails →</button></div>' +
          '</form>' +
        '</div>' +
        '<div class="card sec">' +
          '<h3>Lista pré-liberada (' + autorizados.length + ')</h3>' +
          (autorizados.length
            ? '<div class="tab-scroll"><table class="tab"><tr><th>E-mail</th><th>Situação</th><th>Validade</th><th>Observação</th><th></th></tr>' + rowsAut + '</table></div>'
            : '<p class="mute">Nenhum e-mail pré-liberado ainda.</p>') +
        '</div>';
    } else {
      bodyHtml =
        '<div class="card sec">' +
          '<div class="olho">Modo legado · WhatsApp</div>' +
          '<h2 style="margin-bottom:6px">Abrir plano por código ou link</h2>' +
          '<p class="mute" style="margin-top:0">Se um aluno enviar um código antigo (<code>#c=...</code>), cole abaixo para abrir o relatório completo.</p>' +
          '<textarea class="campo" id="cod" rows="4" placeholder="Cole o link ou o código do aluno"></textarea>' +
          '<div class="acoes"><button type="button" class="btn" id="ver">Ver plano →</button></div>' +
        '</div>';
    }

    root.innerHTML =
      '<div class="sec">' +
        '<div class="olho">Mentor autenticado · ' + esc((mentorPerfil && (mentorPerfil.nome || mentorPerfil.email)) || '') + '</div>' +
        '<h1>Painel da turma</h1>' +
      '</div>' +
      avisoHtml + tabsHtml + bodyHtml;

    var pfBusca = document.getElementById('pfBusca');
    if (pfBusca) {
      pfBusca.oninput = function () {
        filtroBusca = pfBusca.value;
        var pos = pfBusca.selectionStart;
        renderPainelNuvem('turma');
        var novo = document.getElementById('pfBusca');
        if (novo) { novo.focus(); try { novo.setSelectionRange(pos, pos); } catch (e) {} }
      };
    }
    var pfFiltro = document.getElementById('pfFiltro');
    if (pfFiltro) {
      pfFiltro.onchange = function () { filtroStatus = pfFiltro.value; renderPainelNuvem('turma'); };
    }
    var pfReload = document.getElementById('pfReload');
    if (pfReload) pfReload.onclick = function () {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
        navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); }).catch(function () {});
      }
      carregarPainelNuvem(abaAtual);
    };
    var pfCsv = document.getElementById('pfCsv');
    if (pfCsv) pfCsv.onclick = exportarCSVNuvem;
    var pfBackup = document.getElementById('pfBackup');
    if (pfBackup) {
      pfBackup.onclick = function () {
        pfBackup.disabled = true; pfBackup.textContent = 'Exportando…';
        C.client().invoke('mentor-alunos', { action: 'exportar_turma' }).then(function (res) {
          if (!res || !res.ok) throw new Error((res && res.error) || 'Erro ao exportar turma.');
          baixarJson(res, 'backup-turma-promover-' + E.hoje() + '.json');
        }).catch(function (err) {
          avisarProf('Erro ao gerar backup', (err && err.message) || 'Tente novamente.');
        }).finally(function () {
          pfBackup.disabled = false; pfBackup.textContent = '💾 Backup (.json)';
        });
      };
    }
    var verCod = document.getElementById('ver');
    if (verCod) verCod.onclick = function () { abrir(document.getElementById('cod').value); };

    var fAut = document.getElementById('formAutorizar');
    if (fAut) {
      fAut.onsubmit = function (ev) {
        ev.preventDefault();
        var emails = document.getElementById('autEmails').value;
        var ate = document.getElementById('autAte').value || null;
        var obs = document.getElementById('autObs').value.trim();
        var bt = document.getElementById('autEnviar');
        bt.disabled = true; bt.textContent = 'Liberando…';
        C.client().invoke('mentor-alunos', {
          action: 'autorizar_emails',
          emails: emails,
          acesso_ate: ate,
          observacao: obs
        }).then(function (res) {
          var txt = '<b>' + esc(res.adicionados || 0) + '</b> e-mail(s) pré-liberado(s).';
          if (res.aprovados_auto) txt += ' <b>' + esc(res.aprovados_auto) + '</b> conta(s) pendente(s) aprovada(s) automaticamente!';
          bannerAviso = { cls: 'ok', txt: txt };
          carregarPainelNuvem('autorizados');
        }).catch(function (err) {
          bt.disabled = false; bt.textContent = 'Liberar e-mails →';
          avisarProf('Erro ao liberar e-mails', (err && err.message) || 'Confira os e-mails e tente novamente.');
        });
      };
    }

    root.onclick = function (e) {
      var tabBtn = e.target.closest('[data-pf-tab]');
      if (tabBtn) { renderPainelNuvem(tabBtn.getAttribute('data-pf-tab')); return; }

      var opUid = e.target.closest('[data-open-uid]');
      if (opUid) { abrirAlunoNuvem(opUid.getAttribute('data-open-uid')); return; }

      var rsUid = e.target.closest('[data-reset-uid]');
      if (rsUid) {
        var alR = acharPerfil(rsUid.getAttribute('data-reset-uid'));
        if (!alR) return;
        confirmarProf(
          'Gerar nova senha temporária?',
          'A senha atual de "' + (alR.nome || alR.email) + '" será substituída e o aluno precisará escolher uma nova senha ao entrar.',
          function () {
            C.client().invoke('mentor-alunos', { action: 'resetar_senha', user_id: alR.user_id }).then(function (res) {
              renderModalSenhaTemp(res, alR.whatsapp || '');
            }).catch(function (err) {
              avisarProf('Erro ao redefinir senha', (err && err.message) || 'Tente novamente.');
            });
          },
          'Gerar senha'
        );
        return;
      }

      var acUid = e.target.closest('[data-acesso-uid]');
      if (acUid) {
        var alA = acharPerfil(acUid.getAttribute('data-acesso-uid'));
        if (alA) renderModalAcesso(alA);
        return;
      }

      var apUid = e.target.closest('[data-aprovar-uid]');
      if (apUid) {
        var alP = acharPerfil(apUid.getAttribute('data-aprovar-uid'));
        if (alP) renderModalAprovar(alP);
        return;
      }

      var rcUid = e.target.closest('[data-recusar-uid]');
      if (rcUid) {
        var alRc = acharPerfil(rcUid.getAttribute('data-recusar-uid'));
        if (!alRc) return;
        confirmarProf(
          'Recusar e excluir conta não confirmada?',
          'A conta não confirmada de "' + (alRc.nome || alRc.email) + '" (' + alRc.email + ') será removida permanentemente.',
          function () {
            C.client().invoke('mentor-alunos', { action: 'recusar_aluno', user_id: alRc.user_id }).then(function () {
              bannerAviso = { cls: 'ok', txt: 'Solicitação de <b>' + esc(alRc.email) + '</b> recusada e removida.' };
              carregarPainelNuvem('pendentes');
            }).catch(function (err) {
              avisarProf('Erro ao recusar conta', (err && err.message) || 'Tente novamente.');
            });
          },
          'Recusar e apagar'
        );
        return;
      }

      var rmAut = e.target.closest('[data-rm-aut]');
      if (rmAut) {
        var em = rmAut.getAttribute('data-rm-aut');
        confirmarProf(
          'Remover pré-liberação?',
          'O e-mail "' + em + '" deixará de entrar automaticamente no 1º acesso (contas já aprovadas continuam ativas).',
          function () {
            C.client().invoke('mentor-alunos', { action: 'remover_autorizacao', email: em }).then(function () {
              bannerAviso = { cls: 'ok', txt: 'Pré-liberação removida para <b>' + esc(em) + '</b>.' };
              carregarPainelNuvem('autorizados');
            }).catch(function (err) {
              avisarProf('Erro ao remover', (err && err.message) || 'Tente novamente.');
            });
          },
          'Remover'
        );
      }
    };
  }

  /* ---------- inicialização ---------- */
  if (cloudAtivo) {
    var cli = C.client();
    var sessCache = cli.getSessionSync();
    if (!sessCache) {
      renderLoginMentor();
    } else {
      cli.getSession().then(function (sess) {
        if (!sess) return renderLoginMentor();
        return verificarEEntrarMentor(sess);
      }).catch(function () {
        renderLoginMentor();
      });
    }
  } else {
    if (hashInicial) abrir(hashInicial);
    else entrada();
  }
})();
