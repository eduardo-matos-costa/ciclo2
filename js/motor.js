/* Motor do ciclo de estudos: estado, prioridades, voltas, caderno de erros, relatórios e código do aluno.
   Usado pelo site do aluno (app.js) e pela página do professor (professor.js). */
(function () {
  'use strict';
  var M = window.MAPA;
  var DEFAULT_KEY = 'promover_enem_v1';
  var KEY = DEFAULT_KEY;
  var E = {};
  E.DEFAULT_KEY = DEFAULT_KEY;
  E.getStorageKey = function () { return KEY; };
  E.setStorageKey = function (k) { KEY = k ? String(k) : DEFAULT_KEY; };

  /* ---------- datas ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  E.hoje = function () { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  E.somarDias = function (iso, n) { var p = iso.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  E.br = function (iso) { if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(String(iso))) return '—'; var p = String(iso).split('-'); return p[2] + '/' + p[1] + '/' + p[0]; };
  E.agoraBR = function () { var d = new Date(); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' às ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };

  /* ---------- estado ---------- */
  E.novo = function () {
    return E.migrar({ perfil: null, teste: {}, testeAssuntos: {}, testeTempo: null, testeVistos: [], ciclo: { pulados: [], reestudar: [], adiantados: [], volta: null }, missoes: {}, erros: {}, redacao: { enviadas: 0 }, envios: {}, criado: Date.now() });
  };
  E.MOTIVOS = { conteudo: 'Faltou conteúdo', interpretacao: 'Interpretação', desatencao: 'Desatenção/conta', tempo: 'Faltou tempo' };
  E.DOMINIO = { 1: 'Domino', 2: 'Médio', 3: 'Dificuldade' };
  /* Schema v2: completa campos novos sem apagar nada do aluno já salvo. */
  E.migrar = function (s) {
    if (!s || typeof s !== 'object') return s;
    s.teste = s.teste || {};
    if (!s.testeAssuntos || typeof s.testeAssuntos !== 'object') s.testeAssuntos = {};
    if (s.testeTempo === undefined) s.testeTempo = null;
    if (!Array.isArray(s.testeVistos)) s.testeVistos = [];
    s.ciclo = s.ciclo || {};
    ['pulados', 'reestudar', 'adiantados'].forEach(function (k) { if (!Array.isArray(s.ciclo[k])) s.ciclo[k] = []; });
    if (s.ciclo.volta === undefined) s.ciclo.volta = null;
    s.missoes = s.missoes || {};
    s.erros = s.erros || {};
    s.envios = s.envios || {};
    if (s.perfil) {
      if (!s.perfil.metaNota) s.perfil.metaNota = 780;
      if (!s.perfil.autoAssunto || typeof s.perfil.autoAssunto !== 'object') s.perfil.autoAssunto = {};
    }
    s.redacao = Object.assign({ enviadas: 0, metaSemanal: 1, metaNota: 920, historico: [], temasFeitos: [], temaEscolhido: null }, s.redacao || {});
    if (!Array.isArray(s.redacao.historico)) s.redacao.historico = [];
    if (!Array.isArray(s.redacao.temasFeitos)) s.redacao.temasFeitos = [];
    if (s.redacao.temaEscolhido === undefined) s.redacao.temaEscolhido = null;
    if (!Array.isArray(s.simulados)) s.simulados = [];
    if (!Array.isArray(s.diasEstudo)) s.diasEstudo = [];
    if (s.ultimoBackup === undefined) s.ultimoBackup = null;
    s.motivos = Object.assign({ conteudo: 0, interpretacao: 0, desatencao: 0, tempo: 0 }, s.motivos || {});
    var motIn = (s.motivacao && typeof s.motivacao === 'object') ? s.motivacao : {};
    s.motivacao = {
      errosVencidos: Math.max(0, Math.round(Number(motIn.errosVencidos) || 0)),
      revanches: Math.max(0, Math.round(Number(motIn.revanches) || 0)),
      melhorSeq: Math.max(0, Math.round(Number(motIn.melhorSeq) || 0)),
      conquistas: Array.isArray(motIn.conquistas) ? motIn.conquistas.filter(function (x) { return typeof x === 'string'; }) : []
    };
    var rotIn = (s.rotina && typeof s.rotina === 'object') ? s.rotina : {};
    var normHora = function (v, def) {
      var str = String(v || '');
      if (!/^\d{2}:\d{2}$/.test(str)) return def;
      var hh = +str.slice(0, 2), mm = +str.slice(3, 5);
      return (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59) ? str : def;
    };
    var normDias = function (arr, def) {
      if (!Array.isArray(arr)) return def.slice();
      var out = [];
      arr.forEach(function (d) {
        if (d === '' || d == null) return;
        var n = Math.round(Number(d));
        if (isFinite(n) && n >= 0 && n <= 6 && out.indexOf(n) < 0) out.push(n);
      });
      return out;
    };
    var redDiasPadrao = rotIn.redacaoDia != null ? [rotIn.redacaoDia] : [0];
    s.rotina = {
      ativo: !!rotIn.ativo,
      estudoAtivo: rotIn.estudoAtivo !== false,
      estudoHora: normHora(rotIn.estudoHora, '19:00'),
      estudoDias: normDias(rotIn.estudoDias, [1, 2, 3, 4, 5]),
      redacaoAtiva: rotIn.redacaoAtiva !== false,
      redacaoDias: normDias(rotIn.redacaoDias, redDiasPadrao),
      redacaoHora: normHora(rotIn.redacaoHora, '15:00'),
      ultimoEstudo: /^\d{4}-\d{2}-\d{2}$/.test(String(rotIn.ultimoEstudo || '')) ? String(rotIn.ultimoEstudo) : '',
      ultimaRedacao: /^\d{4}-\d{2}-\d{2}$/.test(String(rotIn.ultimaRedacao || '')) ? String(rotIn.ultimaRedacao) : ''
    };
    s.versaoSchema = 2;
    return s;
  };
  E.registrarEstudo = function (s) {
    if (!s) return;
    s.diasEstudo = s.diasEstudo || [];
    var h = E.hoje();
    if (s.diasEstudo.indexOf(h) < 0) s.diasEstudo.push(h);
    if (s.diasEstudo.length > 90) s.diasEstudo = s.diasEstudo.slice(-90);
    s.motivacao = s.motivacao || { errosVencidos: 0, revanches: 0, melhorSeq: 0, conquistas: [] };
    var c = E.constanciaSemana(s);
    if (c.sequencia > (s.motivacao.melhorSeq || 0)) s.motivacao.melhorSeq = c.sequencia;
  };
  E.constanciaSemana = function (s) {
    var set = {}; (s.diasEstudo || []).forEach(function (d) { set[d] = 1; });
    var hoje = new Date();
    var dow = (hoje.getDay() + 6) % 7; // 0=Seg .. 6=Dom
    var seg = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - dow);
    var nomes = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    var dias = [], feitosSemana = 0, hojeIso = E.hoje();
    for (var i = 0; i < 7; i++) {
      var d = new Date(seg.getFullYear(), seg.getMonth(), seg.getDate() + i);
      var iso = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
      var ok = !!set[iso];
      if (ok) feitosSemana++;
      dias.push({ nome: nomes[i], iso: iso, ok: ok, hoje: iso === hojeIso });
    }
    var estudouHoje = !!set[hojeIso];
    var metaDias = Math.max(1, Math.min(7, +((s.perfil && s.perfil.dias) || 5)));
    var escudosSemana = Math.min(2, Math.max(1, 7 - metaDias));
    var seq = 0, cur = estudouHoje ? hojeIso : E.somarDias(hojeIso, -1);
    var falhasSeguidas = 0, escudosUsadosJanela = 0, escudosUsadosTotal = 0, diasJanela = 0;
    for (var g = 0; g < 90; g++) {
      if (set[cur]) {
        seq++;
        falhasSeguidas = 0;
      } else if (falhasSeguidas === 0 && escudosUsadosJanela < escudosSemana && set[E.somarDias(cur, -1)]) {
        falhasSeguidas = 1;
        escudosUsadosJanela++;
        escudosUsadosTotal++;
      } else {
        break;
      }
      diasJanela++;
      if (diasJanela >= 7) { diasJanela = 0; escudosUsadosJanela = 0; }
      cur = E.somarDias(cur, -1);
    }
    return {
      dias: dias,
      feitosSemana: feitosSemana,
      sequencia: seq,
      estudouHoje: estudouHoje,
      metaDias: metaDias,
      escudosSemana: escudosSemana,
      escudosUsados: escudosUsadosTotal,
      escudosRestantes: Math.max(0, escudosSemana - escudosUsadosTotal)
    };
  };
  E.diasEntre = function (isoA, isoB) {
    if (!isoA || !isoB) return null;
    var a = isoA.split('-'), b = isoB.split('-');
    var da = new Date(+a[0], +a[1] - 1, +a[2]), db = new Date(+b[0], +b[1] - 1, +b[2]);
    return Math.round((db - da) / 86400000);
  };
  E.diasParaEnem = function () {
    if (!M.enem || !M.enem.data) return null;
    var d = E.diasEntre(E.hoje(), M.enem.data);
    return d != null && d > 0 ? d : null;
  };
  E.alertaRitmo = function (s) {
    if (!M.enem || !M.enem.data) return null;
    var est = E.estimativa(s);
    if (!est.blocos) return null;
    var diff = E.diasEntre(M.enem.data, est.fim);
    if (diff > 0) {
      var semAtraso = Math.ceil(diff / 7);
      return { atrasado: true, semanas: semAtraso, fim: est.fim, dataEnem: M.enem.data };
    }
    return { atrasado: false, folgaSemanas: Math.floor(-diff / 7), fim: est.fim, dataEnem: M.enem.data };
  };
  E.precisaBackup = function (s) {
    var st = E.stats(s);
    if (st.feitas < 3 && !(s.simulados && s.simulados.length)) return false;
    if (!s.ultimoBackup) return true;
    var d = E.diasEntre(s.ultimoBackup, E.hoje());
    return d != null && d >= 14;
  };
  E.loadChave = function (k) {
    try { var s = JSON.parse(localStorage.getItem(k)); return s && s.ciclo ? E.migrar(s) : null; } catch (e) { return null; }
  };
  E.load = function () { return E.loadChave(KEY); };
  E.save = function (s) { s.atualizado = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };

  /* ---------- backup em arquivo .json ---------- */
  E.exportarBackup = function (s) {
    var ACENTOS = new RegExp('[' + String.fromCharCode(0x300) + '-' + String.fromCharCode(0x36f) + ']', 'g');
    var nome = ((s.perfil && s.perfil.nome) || 'aluno').normalize('NFD').replace(ACENTOS, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
    s.ultimoBackup = E.hoje(); E.save(s);
    var conteudo = JSON.stringify({ app: 'promover_enem', versaoSchema: 2, exportado: new Date().toISOString(), dados: s }, null, 1);
    var blob = new Blob([conteudo], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'promover-enem-' + (nome || 'aluno') + '-' + E.hoje() + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 500);
  };
  /* Devolve o estado restaurado ou lança um erro com mensagem para o aluno. */
  E.importarBackup = function (jsonStr) {
    var obj;
    try { obj = JSON.parse(jsonStr); } catch (e) { throw new Error('O arquivo não é um backup válido.'); }
    var s = obj && obj.app === 'promover_enem' ? obj.dados : obj;
    if (!s || typeof s !== 'object' || !s.ciclo || !s.perfil) throw new Error('Este arquivo não parece ser um backup do Promover ENEM.');
    s = E.migrar(s);
    E.save(s);
    return s;
  };

  /* ---------- consultas ao mapa ---------- */
  E.area = function (id) { for (var i = 0; i < M.areas.length; i++) if (M.areas[i].id === id) return M.areas[i]; return null; };
  E.materia = function (id) { for (var i = 0; i < M.materias.length; i++) if (M.materias[i].id === id) return M.materias[i]; return null; };
  E.assunto = function (id) {
    for (var i = 0; i < M.materias.length; i++) {
      var m = M.materias[i];
      for (var j = 0; j < m.assuntos.length; j++) if (m.assuntos[j].id === id) return { a: m.assuntos[j], m: m, i: j };
    }
    return null;
  };
  E.lingua = function (s) { return (s.perfil && s.perfil.lingua) || 'ing'; };
  E.materiasAtivas = function (s) { return M.materias.filter(function (m) { return !m.lingua || m.lingua === E.lingua(s); }); };
  E.publicada = function (id) { var x = E.assunto(id); return !!(x && x.a.pub); };
  E.disponivel = function (item) { return item === 'rev' || item === 'red-livre' || !!E.assunto(item); };

  /* ---------- domínio por assunto e prioridades ---------- */
  var SELF = { 1: 0.6, 2: 1, 3: 1.5 };
  var FATOR_DOM = { 1: 0.72, 2: 1.0, 3: 1.30 };
  E.dominioAssunto = function (s, id) {
    var v = s && s.perfil && s.perfil.autoAssunto ? +s.perfil.autoAssunto[id] : 0;
    return (v === 1 || v === 2 || v === 3) ? v : 0;
  };
  E.fatorAssunto = function (s, id) {
    return FATOR_DOM[E.dominioAssunto(s, id)] || 1.0;
  };
  E.setDominioAssunto = function (s, id, val, opts) {
    if (!s || !s.perfil || !E.assunto(id)) return;
    s.perfil.autoAssunto = s.perfil.autoAssunto || {};
    var v = +val;
    if (v === 1 || v === 2 || v === 3) s.perfil.autoAssunto[id] = v;
    else delete s.perfil.autoAssunto[id];
    if (!(opts && opts.semRecalcular)) E.recalcularVolta(s);
  };
  E.setDominioMateria = function (s, mid, val) {
    var m = E.materia(mid); if (!s || !s.perfil || !m) return;
    m.assuntos.forEach(function (a) { E.setDominioAssunto(s, a.id, val, { semRecalcular: true }); });
    E.recalcularVolta(s);
  };
  E.resumoDominio = function (s) {
    var out = { total: 0, avaliados: 0, domino: 0, medio: 0, dificuldade: 0 };
    E.materiasAtivas(s).forEach(function (m) {
      m.assuntos.forEach(function (a) {
        out.total++;
        var v = E.dominioAssunto(s, a.id);
        if (v === 1) { out.avaliados++; out.domino++; }
        else if (v === 2) { out.avaliados++; out.medio++; }
        else if (v === 3) { out.avaliados++; out.dificuldade++; }
      });
    });
    return out;
  };
  E.desempenhoMateria = function (s, mid) {
    var m = E.materia(mid), ac = 0, tot = 0;
    if (m && s && s.missoes) {
      m.assuntos.forEach(function (a) {
        var r = s.missoes[a.id];
        if (r && r.feita && r.total > 0 && r.primeira != null) { ac += +r.primeira; tot += +r.total; }
      });
    }
    return { ac: ac, tot: tot, acc: tot > 0 ? ac / tot : null };
  };
  E.autoEfetiva = function (s, mid) {
    var auto = s && s.perfil && s.perfil.auto ? s.perfil.auto[mid] : null;
    var fsMat = SELF[auto] || 1;
    var m = E.materia(mid);
    if (!m || !s || !s.perfil || !s.perfil.autoAssunto) return fsMat;
    var marcados = [];
    m.assuntos.forEach(function (a) {
      if (!E.pendente(s, a.id)) return;
      var v = E.dominioAssunto(s, a.id);
      if (v) marcados.push(SELF[v] || 1);
    });
    if (!marcados.length) return fsMat;
    var fsAssuntos = marcados.reduce(function (p, c) { return p + c; }, 0) / marcados.length;
    var cov = Math.min(1, marcados.length / Math.max(1, Math.min(3, m.assuntos.length)));
    return (1 - cov) * fsMat + cov * fsAssuntos;
  };
  E.dificuldade = function (s, mid) {
    var fs = E.autoEfetiva(s, mid);
    var t = s && s.teste && s.teste[mid];
    var hasTest = !!(t && t[1] > 0);
    var ft = hasTest ? (1.5 - 0.9 * (t[0] / t[1])) : fs;
    var dm = E.desempenhoMateria(s, mid);
    var confM = dm.tot > 0 ? Math.min(1, dm.tot / 20) : 0;
    var fm = dm.tot > 0 ? (1.5 - 0.9 * dm.acc) : fs;
    var wM = 0.75 * confM;
    var wT = hasTest ? 0.70 * (1 - confM) : 0;
    var wS = 1 - wM - wT;
    return wS * fs + wT * ft + wM * fm;
  };
  E.fatorEnem = function (s, areaId) {
    var n = s.perfil && s.perfil.enem ? +s.perfil.enem[areaId] : 0;
    if (!n) return 1;
    var ar = E.area(areaId), f = (ar && ar.faixasEnem) || [500, 650, 750];
    if (n < f[0]) return 1.3; if (n < f[1]) return 1.1; if (n < f[2]) return 0.95; return 0.8;
  };
  /* Quanto pior o desempenho nos últimos 3 simulados, mais a área sobe na prioridade. */
  E.fatorLacunaSimulado = function (s, areaId) {
    var sims = (s.simulados || []).slice().sort(function (a, b) { return (a.data || '').localeCompare(b.data || ''); }).slice(-3);
    var vals = [];
    sims.forEach(function (x) {
      if (areaId === 'red') { if (x.notas && x.notas.red != null && x.notas.red !== '') vals.push(+x.notas.red / 1000); }
      else if (x.acertos && x.acertos[areaId] != null && x.acertos[areaId] !== '') vals.push(+x.acertos[areaId] / 45);
    });
    if (!vals.length) return 1;
    var acc = vals.reduce(function (p, c) { return p + c; }, 0) / vals.length;
    return Math.max(0.8, Math.min(1.35, 1.35 - 0.65 * acc));
  };
  E.metaNota = function (s) { return (s.perfil && +s.perfil.metaNota) || 780; };
  E.pesoArea = function (s, areaId) { var ar = E.area(areaId); return E.metaNota(s) >= 720 && ar.pesoTRI ? ar.pesoTRI : ar.peso; };
  E.pesoMateria = function (s, m) { return E.pesoArea(s, m.area) * m.parte * E.dificuldade(s, m.id) * E.fatorEnem(s, m.area) * E.fatorLacunaSimulado(s, m.area); };

  /* Estimativa de nota TRI a partir dos acertos (interpolação linear em medianas aproximadas).
     É só uma referência: se o aluno tiver a nota oficial, ela vale mais. */
  var TRI = {
    ling: [[0, 300], [15, 480], [25, 565], [35, 635], [40, 683], [45, 794]],
    hum:  [[0, 320], [15, 500], [25, 590], [35, 685], [40, 747], [45, 830]],
    nat:  [[0, 320], [15, 515], [25, 625], [35, 730], [40, 790], [45, 865]],
    mat:  [[0, 340], [15, 585], [25, 715], [35, 830], [40, 910], [45, 980]]
  };
  E.estimarTRI = function (areaId, acertos) {
    var t = TRI[areaId]; if (!t || acertos == null || acertos === '') return null;
    var x = Math.max(0, Math.min(45, +acertos));
    for (var i = 1; i < t.length; i++) {
      if (x <= t[i][0]) { var a = t[i - 1], b = t[i]; return Math.round(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); }
    }
    return t[t.length - 1][1];
  };
  E.incNorm = function (m, a) {
    var known = m.assuntos.filter(function (x) { return x.inc != null; }).map(function (x) { return x.inc; });
    var mean = known.length ? known.reduce(function (p, c) { return p + c; }, 0) / known.length : 1;
    return (a.inc != null ? a.inc : mean) / mean;
  };
  /* Prioridades das disciplinas objetivas (Redação tem bloco fixo toda semana fora dessa fila). */
  E.prioridades = function (s) {
    var lista = E.materiasAtivas(s).filter(function (m) { return m.area !== 'red'; }).map(function (m) { return { m: m, peso: E.pesoMateria(s, m) }; });
    var tot = lista.reduce(function (p, c) { return p + c.peso; }, 0) || 1;
    lista.forEach(function (x) { x.pct = Math.round(100 * x.peso / tot); });
    return lista.sort(function (a, b) { return b.peso - a.peso; });
  };

  /* ---------- situação dos assuntos ---------- */
  E.feita = function (s, id) { return !!(s.missoes[id] && s.missoes[id].feita); };
  E.pendente = function (s, id) {
    var c = s.ciclo;
    if (c.pulados.indexOf(id) >= 0) return false;
    if (c.reestudar.indexOf(id) >= 0) return true;
    return !E.feita(s, id);
  };
  E.blocosDia = function (s) { return ({ '40': 1, '60': 2, '90': 3 })[s.perfil.tempo] || 1; };
  E.blocosSemana = function (s) { return Math.max(4, (+s.perfil.dias || 6) * E.blocosDia(s)); };

  /* ---------- níveis, trilhas e pré-requisitos ---------- */
  var MODULARES = { bio: 1, geo: 1, his: 1, fil: 1, soc: 1, por: 1 };
  E.nivel = function (id) { var x = E.assunto(id); return (x && (x.a.nivel || x.a.trilha)) || 1; };
  E.trilha = E.nivel;
  E.fatorNivel = function (nivel) { return ({ 1: 1.25, 2: 1.0, 3: 0.8 })[nivel] || 1; };
  E.prereqs = function (id) { var x = E.assunto(id); return (x && x.a.prereqs) || []; };
  /* Pré-requisito resolvido = concluído (no site ou por fora) ou pulado. */
  E.prereqsOk = function (s, id) {
    return E.prereqs(id).every(function (p) { return E.feita(s, p) || s.ciclo.pulados.indexOf(p) >= 0; });
  };
  E.prereqsPendentes = function (s, id) {
    return E.prereqs(id).filter(function (p) { return !(E.feita(s, p) || s.ciclo.pulados.indexOf(p) >= 0); });
  };
  /* Ordena os assuntos de uma matéria:
     - Sempre nivel crescente (1→2→3) e respeita pré-requisitos presentes na fila.
     - Dentro do mesmo nível: Dificuldade (3) → neutro/Médio (2) → Domino (1).
     - Desempate: matérias modulares por inc decrescente; demais pela ordem pedagógica do mapa. */
  function ordenarMateria(s, m, ids) {
    var pos = {}, inc = {}, niv = {}, dom = {};
    ids.forEach(function (id, i) {
      var x = E.assunto(id);
      var d = E.dominioAssunto(s, id);
      pos[id] = i;
      inc[id] = (x && x.a.inc != null) ? x.a.inc : 0;
      niv[id] = (x && (x.a.nivel || x.a.trilha)) || 1;
      dom[id] = d === 3 ? 3 : d === 1 ? 1 : 2;
    });
    var modular = !!MODULARES[m.id];
    var resto = ids.slice().sort(function (a, b) {
      if (niv[a] !== niv[b]) return niv[a] - niv[b];
      if (dom[a] !== dom[b]) return dom[b] - dom[a];
      if (modular && inc[a] !== inc[b]) return inc[b] - inc[a];
      return pos[a] - pos[b];
    });
    var out = [], colocado = {};
    while (resto.length) {
      var k = -1;
      for (var i = 0; i < resto.length; i++) {
        var id = resto[i];
        var livreFila = E.prereqs(id).every(function (p) { return colocado[p] || pos[p] == null; });
        var livreGeral = E.prereqs(id).every(function (p) { return colocado[p] || E.feita(s, p) || s.ciclo.pulados.indexOf(p) >= 0; });
        if (livreFila && livreGeral) { k = i; break; }
      }
      if (k < 0) {
        for (var j = 0; j < resto.length; j++) {
          var id2 = resto[j];
          if (E.prereqs(id2).every(function (p) { return colocado[p] || pos[p] == null; })) { k = j; break; }
        }
      }
      if (k < 0) k = 0;
      var pick = resto.splice(k, 1)[0];
      colocado[pick] = true; out.push(pick);
    }
    return out;
  }

  /* Fila do ciclo (sem Redação): calcula o passo pelo próximo assunto da ponta ANTES de escolher,
     pondera por incidência, nível (Base TRI → Núcleo → 780+), domínio por assunto e fator anti-repetição de área (× 1.15).
     Assuntos adiantados têm prioridade absoluta. */
  E.fila = function (s, opts) {
    opts = opts || {};
    var ad = s.ciclo.adiantados;
    var listas = E.materiasAtivas(s).filter(function (m) { return m.area !== 'red'; }).map(function (m) {
      var ids = m.assuntos.map(function (a) { return a.id; }).filter(function (id) { return E.pendente(s, id) && (!opts.apenasPublicados || E.publicada(id)); });
      ids = ordenarMateria(s, m, ids);
      var adm = ad.filter(function (id) { return ids.indexOf(id) >= 0; });
      ids = adm.concat(ids.filter(function (id) { return adm.indexOf(id) < 0; }));
      return { m: m, ids: ids, pass: 0, peso: E.pesoMateria(s, m) };
    });
    function calcStep(l) {
      var prox = E.assunto(l.ids[0]).a;
      var niv = prox.nivel || prox.trilha || 1;
      return 1 / (l.peso * E.incNorm(l.m, prox) * E.fatorNivel(niv) * E.fatorAssunto(s, prox.id));
    }
    var out = [], ultimaArea = null;
    for (var guard = 0; guard < 1000; guard++) {
      var vivos = listas.filter(function (l) { return l.ids.length; });
      if (!vivos.length) break;
      var pick = null;
      for (var k = 0; k < ad.length && !pick; k++) {
        for (var v = 0; v < vivos.length; v++) if (vivos[v].ids[0] === ad[k]) { pick = vivos[v]; break; }
      }
      if (!pick) {
        var haOutraArea = vivos.some(function (l) { return l.m.area !== ultimaArea; });
        vivos.sort(function (x, y) {
          var sx = (x.pass + calcStep(x)) * (haOutraArea && x.m.area === ultimaArea ? 1.15 : 1);
          var sy = (y.pass + calcStep(y)) * (haOutraArea && y.m.area === ultimaArea ? 1.15 : 1);
          return (sx - sy) || (y.peso - x.peso);
        });
        pick = vivos[0];
      }
      var stp = calcStep(pick);
      var id = pick.ids.shift();
      out.push(id);
      pick.pass += stp;
      ultimaArea = pick.m.area;
    }
    return out;
  };
  E.filaRed = function (s, opts) {
    opts = opts || {};
    var m = E.materia('red');
    var ad = s.ciclo.adiantados;
    var ids = m.assuntos.map(function (a) { return a.id; }).filter(function (id) { return E.pendente(s, id) && (!opts.apenasPublicados || E.publicada(id)); });
    var pos = {}, prio = {}, ta = s.testeAssuntos || {};
    ids.forEach(function (id, i) {
      pos[id] = i;
      var d = E.dominioAssunto(s, id);
      prio[id] = (ta[id] === 0 || d === 3) ? 3 : (d === 1 ? 1 : 2);
    });
    var resto = ids.slice().sort(function (a, b) {
      if (prio[a] !== prio[b]) return prio[b] - prio[a];
      return pos[a] - pos[b];
    });
    var ord = [], colocado = {};
    while (resto.length) {
      var k = -1;
      for (var i = 0; i < resto.length; i++) {
        var id = resto[i];
        var livreFila = E.prereqs(id).every(function (p) { return colocado[p] || pos[p] == null; });
        var livreGeral = E.prereqs(id).every(function (p) { return colocado[p] || E.feita(s, p) || s.ciclo.pulados.indexOf(p) >= 0; });
        if (livreFila && livreGeral) { k = i; break; }
      }
      if (k < 0) {
        for (var j = 0; j < resto.length; j++) {
          var id2 = resto[j];
          if (E.prereqs(id2).every(function (p) { return colocado[p] || pos[p] == null; })) { k = j; break; }
        }
      }
      if (k < 0) k = 0;
      var pick = resto.splice(k, 1)[0];
      colocado[pick] = true; ord.push(pick);
    }
    var adm = ad.filter(function (id) { return ord.indexOf(id) >= 0; });
    return adm.concat(ord.filter(function (id) { return adm.indexOf(id) < 0; }));
  };

  /* Uma volta = blocos de uma semana: matérias pela fila, 1 bloco de Redação no meio e a revisão no fim.
     Prioriza assuntos já publicados; se sobrarem vagas na semana, completa com os demais pendentes
     (que podem ser concluídos via "Estudei por fora"). */
  E.montarItens = function (s, manter) {
    manter = manter || [];
    var size = E.blocosSemana(s);
    var filaPub = E.fila(s, { apenasPublicados: true }).filter(function (id) { return manter.indexOf(id) < 0; });
    var filaTodas = E.fila(s).filter(function (id) { return manter.indexOf(id) < 0 && filaPub.indexOf(id) < 0; });
    var fila = filaPub.concat(filaTodas);
    var red = E.filaRed(s, { apenasPublicados: true }).filter(function (id) { return manter.indexOf(id) < 0; });
    var temRed = manter.some(function (i) { return i.indexOf('red') === 0; });
    var base = manter.filter(function (i) { return i !== 'rev'; });
    var slots = size - base.length - 1 - (temRed ? 0 : 1);
    var corpo = fila.slice(0, Math.max(0, slots));
    if (!temRed) corpo.splice(Math.floor(corpo.length / 2), 0, red[0] || 'red-livre');
    return base.concat(corpo).concat(['rev']);
  };
  /* Todos os itens do ciclo podem ser concluídos (publicados ou via "Estudei por fora"). */
  E.voltaCompleta = function (v) { return v.itens.every(function (i) { return v.feitos.indexOf(i) >= 0 || !E.disponivel(i); }); };
  E.garantirVolta = function (s) {
    var v = s.ciclo.volta;
    if (!v) { s.ciclo.volta = { n: 1, inicio: E.hoje(), itens: E.montarItens(s), feitos: [] }; return; }
    var invalidos = v.itens.some(function (i) { return v.feitos.indexOf(i) < 0 && !E.disponivel(i); });
    if (invalidos && !E._recalculando) { E._recalculando = true; try { E.recalcularVolta(s); } finally { E._recalculando = false; } v = s.ciclo.volta; }
    if (E.voltaCompleta(v)) {
      s.ciclo.volta = { n: v.n + 1, inicio: E.hoje(), itens: E.montarItens(s), feitos: [] };
    }
  };
  E.recalcularVolta = function (s) {
    var v = s.ciclo.volta;
    if (!v) return E.garantirVolta(s);
    var manter = v.itens.filter(function (i) { return v.feitos.indexOf(i) >= 0; });
    v.itens = E.montarItens(s, manter);
    v.feitos = v.feitos.filter(function (i) { return v.itens.indexOf(i) >= 0; });
    E.garantirVolta(s);
  };
  E.marcarFeito = function (s, item) {
    var v = s.ciclo.volta;
    if (v && v.itens.indexOf(item) >= 0 && v.feitos.indexOf(item) < 0) v.feitos.push(item);
  };
  E.proximo = function (s) {
    var v = s.ciclo.volta; if (!v) return null;
    for (var i = 0; i < v.itens.length; i++) {
      var it = v.itens[i];
      if (v.feitos.indexOf(it) < 0 && E.disponivel(it)) return it;
    }
    return null;
  };
  E.estimativa = function (s) {
    var total = E.fila(s).length + E.filaRed(s).length;
    var porSemana = Math.max(1, E.blocosSemana(s) - 1);
    var semanas = Math.ceil(total / porSemana);
    return { blocos: total, semanas: semanas, fim: E.somarDias(E.hoje(), semanas * 7) };
  };
  E.rotulo = function (item) {
    if (item === 'rev') return { titulo: 'Revisão do caderno de erros', materia: 'Revisão', cor: 'var(--cor-rev)', area: null };
    if (item === 'red-livre') return { titulo: 'Redação completa', materia: 'Redação', cor: E.area('red').cor, area: 'red' };
    var x = E.assunto(item); if (!x) return { titulo: item, materia: '', cor: '#999' };
    return {
      titulo: x.a.nome, materia: x.m.nome, cor: E.area(x.m.area).cor, area: x.m.area,
      num: pad(x.i + 1), etapa: x.a.etapa || x.m.etapa,
      nivel: x.a.nivel || x.a.trilha || 1, trilha: x.a.nivel || x.a.trilha || 1,
      notaInc: x.a.notaInc || null, inc: x.a.inc != null ? x.a.inc : null, pub: !!x.a.pub
    };
  };

  /* ---------- ações ---------- */
  function tirar(arr, id) { var i = arr.indexOf(id); if (i >= 0) arr.splice(i, 1); }
  /* Se o aluno tinha marcado "Estudei por fora" e depois faz as questões, os números entram
     normalmente (a 1ª tentativa é a primeira vez que ele faz as questões) e a marca "externo" fica. */
  E.concluirMissao = function (s, id, acertos, total, min) {
    var r = s.missoes[id] || { tent: 0 };
    if (r.primeira == null || !r.total) r.primeira = acertos;
    r.melhor = Math.max(r.melhor || 0, acertos);
    r.total = total; r.tent = (r.tent || 0) + 1; r.feita = true; r.data = E.hoje(); r.min = min;
    s.missoes[id] = r;
    var domMudanca = null;
    if (s.perfil && s.perfil.autoAssunto && total > 0) {
      var domAtual = E.dominioAssunto(s, id);
      if (domAtual) {
        var domNovo = domAtual;
        if (acertos === total && domAtual > 1) domNovo = 1;
        else if (acertos / total >= 0.8 && domAtual === 3) domNovo = 2;
        if (domNovo !== domAtual) {
          s.perfil.autoAssunto[id] = domNovo;
          domMudanca = { domAnterior: domAtual, domNovo: domNovo };
        }
      }
    }
    tirar(s.ciclo.reestudar, id); tirar(s.ciclo.adiantados, id); tirar(s.ciclo.pulados, id);
    E.marcarFeito(s, id);
    E.registrarEstudo(s);
    var x = E.assunto(id);
    if (x && x.m.area === 'red') E.marcarFeito(s, 'red-livre');
    E.garantirVolta(s);
    return domMudanca;
  };
  /* "Estudei por fora": conclui o assunto no ciclo sem passar pela teoria nem pelas questões do site.
     Vale também para assuntos ainda não publicados. Se o aluno já tinha feito as questões antes
     (ex.: estava em "Reestudar"), os números antigos são mantidos. */
  E.concluirExterno = function (s, id, opts) {
    var x = E.assunto(id); if (!x) return;
    var velho = s.missoes[id], fonte = String((opts && opts.fonte) || '').trim().slice(0, 40);
    if (velho && velho.total) {
      velho.feita = true; velho.externo = true; velho.fonte = fonte || velho.fonte || ''; velho.data = E.hoje();
    } else {
      s.missoes[id] = { feita: true, externo: true, fonte: fonte, primeira: null, melhor: null, total: 0, tent: 0, data: E.hoje(), min: 0 };
    }
    tirar(s.ciclo.reestudar, id); tirar(s.ciclo.adiantados, id); tirar(s.ciclo.pulados, id);
    E.marcarFeito(s, id);
    E.registrarEstudo(s);
    if (x.m.area === 'red') E.marcarFeito(s, 'red-livre');
    E.garantirVolta(s);
  };
  /* Marca de conclusão para mostrar na tela: nunca "null/0". */
  E.marcaFeita = function (r) {
    if (!r || !r.feita) return '';
    if (!r.total) return 'por fora';
    return r.primeira + '/' + r.total + (r.externo ? ' · por fora' : '');
  };
  E.pular = function (s, id) { if (s.ciclo.pulados.indexOf(id) < 0) s.ciclo.pulados.push(id); tirar(s.ciclo.reestudar, id); tirar(s.ciclo.adiantados, id); E.recalcularVolta(s); };
  E.desfazerPulo = function (s, id) { tirar(s.ciclo.pulados, id); E.recalcularVolta(s); };
  E.reestudar = function (s, id) { tirar(s.ciclo.pulados, id); if (s.ciclo.reestudar.indexOf(id) < 0) s.ciclo.reestudar.push(id); E.recalcularVolta(s); };
  E.adiantar = function (s, id) {
    tirar(s.ciclo.adiantados, id); s.ciclo.adiantados.unshift(id); tirar(s.ciclo.pulados, id);
    var v = s.ciclo.volta;
    if (!E.disponivel(id)) return;
    if (v && v.itens.indexOf(id) < 0) {
      // entra na volta atual no lugar do último bloco ainda não feito
      var idx = -1;
      for (var i = v.itens.length - 1; i >= 0; i--) { var it = v.itens[i]; if (it !== 'rev' && it.indexOf('red') !== 0 && v.feitos.indexOf(it) < 0) { idx = i; break; } }
      if (idx >= 0) v.itens[idx] = id; else v.itens.splice(v.itens.length - 1, 0, id);
    }
    if (v) { var pos = v.itens.indexOf(id); var first = 0; while (first < v.itens.length && v.feitos.indexOf(v.itens[first]) >= 0) first++; if (pos > first) { v.itens.splice(pos, 1); v.itens.splice(first, 0, id); } }
  };

  /* ---------- caderno de erros (revisão espaçada: 3 → 7 → 21 → 45 dias) ---------- */
  var INTERVALOS_REV = [3, 7, 21, 45];
  E.INTERVALOS_REV = INTERVALOS_REV;
  E.questaoDiag = function (qid) {
    var lista = M.diagnostico || [];
    for (var i = 0; i < lista.length; i++) if (lista[i].id === qid) return lista[i];
    return null;
  };
  E.rotuloDiag = function (q) {
    if (!q) return { materia: 'Diagnóstico', titulo: 'Questão diagnóstica', cor: 'var(--cor-rev)', assunto: null };
    if (q.assunto && E.assunto(q.assunto)) {
      var r = E.rotulo(q.assunto);
      return { materia: r.materia, titulo: r.titulo, cor: r.cor, assunto: q.assunto };
    }
    var m = E.materia(q.materia);
    var ar = m ? E.area(m.area) : null;
    return { materia: m ? m.nome : 'Diagnóstico', titulo: 'Teste diagnóstico', cor: ar ? ar.cor : 'var(--cor-rev)', assunto: null };
  };
  E.marcarDiagVisto = function (s, qid) {
    if (!s || !qid) return;
    if (!Array.isArray(s.testeVistos)) s.testeVistos = [];
    var idx = s.testeVistos.indexOf(qid);
    if (idx >= 0) s.testeVistos.splice(idx, 1);
    s.testeVistos.push(qid);
    if (s.testeVistos.length > 120) s.testeVistos = s.testeVistos.slice(-120);
  };
  E.slotsDiagnosticoAtivos = function (s, linguaOpt) {
    var ling = linguaOpt || E.lingua(s);
    var mapa = {}, ordem = [];
    (M.diagnostico || []).forEach(function (q) {
      var m = E.materia(q.materia);
      if (m && m.lingua && m.lingua !== ling) return;
      var sl = q.slot || q.id;
      if (!mapa[sl]) {
        mapa[sl] = {
          slot: sl,
          rodada: q.rodada || 1,
          materia: q.materia,
          area: m ? m.area : '',
          variantes: []
        };
        ordem.push(mapa[sl]);
      }
      mapa[sl].variantes.push(q);
    });
    return ordem;
  };
  E.sortearDiagnostico = function (s, rng) {
    var rand = typeof rng === 'function' ? rng : Math.random;
    var vistos = (s && Array.isArray(s.testeVistos)) ? s.testeVistos : [];
    var slots = E.slotsDiagnosticoAtivos(s);
    var porRodada = {};
    slots.forEach(function (sl) {
      var naoVistas = sl.variantes.filter(function (q) { return vistos.indexOf(q.id) < 0; });
      var candidatas = naoVistas;
      if (!candidatas.length) {
        var ordenadas = sl.variantes.slice().sort(function (a, b) {
          return vistos.indexOf(a.id) - vistos.indexOf(b.id);
        });
        candidatas = ordenadas.length >= 2 ? ordenadas.slice(0, ordenadas.length - 1) : ordenadas;
      }
      var pick = candidatas[Math.floor(rand() * candidatas.length)];
      var r = pick.rodada || sl.rodada || 1;
      if (!porRodada[r]) porRodada[r] = [];
      porRodada[r].push(pick);
    });
    function areaDe(q) {
      var m = E.materia(q.materia);
      return m ? m.area : q.materia;
    }
    var rodadas = Object.keys(porRodada).map(Number).sort(function (a, b) { return a - b; });
    var out = [];
    rodadas.forEach(function (r) {
      var pool = porRodada[r].slice();
      for (var i = pool.length - 1; i > 0; i--) {
        var j = Math.floor(rand() * (i + 1));
        var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
      }
      var arr = [], ultima = null;
      while (pool.length) {
        var cnt = {};
        pool.forEach(function (q) { var ar = areaDe(q); cnt[ar] = (cnt[ar] || 0) + 1; });
        var candIdx = [];
        for (var ci = 0; ci < pool.length; ci++) {
          if (areaDe(pool[ci]) !== ultima) candIdx.push(ci);
        }
        if (!candIdx.length) { arr.push(pool.shift()); ultima = areaDe(arr[arr.length - 1]); continue; }
        var critico = -1;
        for (var m = 0; m < candIdx.length; m++) {
          if (cnt[areaDe(pool[candIdx[m]])] * 2 >= pool.length) { critico = candIdx[m]; break; }
        }
        var pickIdx = critico >= 0 ? critico : candIdx[0];
        var item = pool.splice(pickIdx, 1)[0];
        arr.push(item);
        ultima = areaDe(item);
      }
      out = out.concat(arr);
    });
    return out;
  };
  E.addErroDiag = function (s, qid) {
    if (!s || !E.questaoDiag(qid)) return false;
    var key = 'diag:' + qid, velho = s.erros[key];
    s.erros[key] = { m: 'diag', q: qid, est: 0, prox: E.somarDias(E.hoje(), INTERVALOS_REV[0]), c: (velho && velho.c) || E.hoje(), mt: (velho && velho.mt) || null };
    return true;
  };
  E.addErro = function (s, missao, q, motivo) {
    var key = missao + ':' + q, velho = s.erros[key];
    s.erros[key] = { m: missao, q: q, est: 0, prox: E.somarDias(E.hoje(), INTERVALOS_REV[0]), c: (velho && velho.c) || E.hoje(), mt: (velho && velho.mt) || null };
    if (motivo) E.motivoErro(s, missao, q, motivo);
  };
  /* Registra por que o aluno errou. Conta no resumo mesmo depois que a questão sai do caderno. */
  E.motivoErro = function (s, missao, q, motivo) {
    if (!E.MOTIVOS[motivo]) return;
    var e = s.erros[missao + ':' + q];
    s.motivos = s.motivos || {};
    if (e && e.mt && e.mt !== motivo && s.motivos[e.mt] > 0) s.motivos[e.mt]--;
    if (!e || e.mt !== motivo) s.motivos[motivo] = (s.motivos[motivo] || 0) + 1;
    if (e) e.mt = motivo;
  };
  E.errosDevidos = function (s) {
    var h = E.hoje();
    return Object.keys(s.erros).filter(function (k) { return s.erros[k].prox <= h; });
  };
  E.revisar = function (s, key, acertou) {
    var e = s.erros[key]; if (!e) return null;
    s.motivacao = s.motivacao || { errosVencidos: 0, revanches: 0, melhorSeq: 0, conquistas: [] };
    if (acertou) {
      s.motivacao.revanches = (s.motivacao.revanches || 0) + 1;
      if (e.est >= INTERVALOS_REV.length - 1) {
        delete s.erros[key];
        s.motivacao.errosVencidos = (s.motivacao.errosVencidos || 0) + 1;
        return { ok: true, venceu: true, estagio: INTERVALOS_REV.length, totalEstagios: INTERVALOS_REV.length, proxDias: 0 };
      }
      e.est++;
      e.prox = E.somarDias(E.hoje(), INTERVALOS_REV[e.est]);
      return { ok: true, venceu: false, estagio: e.est, totalEstagios: INTERVALOS_REV.length, proxDias: INTERVALOS_REV[e.est] };
    } else {
      e.est = 0;
      e.prox = E.somarDias(E.hoje(), INTERVALOS_REV[0]);
      return { ok: false, venceu: false, estagio: 0, totalEstagios: INTERVALOS_REV.length, proxDias: INTERVALOS_REV[0] };
    }
  };
  E.conquistas = function (s) {
    if (!s || !s.perfil) return [];
    var st = E.stats(s);
    var c = E.constanciaSemana(s);
    var mot = s.motivacao || {};
    var voltaN = (s.ciclo && s.ciclo.volta && s.ciclo.volta.n) || 1;
    var melhorSeq = Math.max(c.sequencia || 0, mot.melhorSeq || 0);
    var baseFeitas = 0;
    E.materiasAtivas(s).forEach(function (m) {
      m.assuntos.forEach(function (a) {
        if ((a.nivel || a.trilha || 1) === 1 && E.feita(s, a.id)) baseFeitas++;
      });
    });
    var reds = (s.redacao && Array.isArray(s.redacao.historico)) ? s.redacao.historico : [];
    var maxRed = reds.reduce(function (mx, h) { return Math.max(mx, +(h && h.total) || 0); }, 0);
    var sims = (Array.isArray(s.simulados) ? s.simulados : []).slice().sort(function (a, b) { return (a.data || '').localeCompare(b.data || ''); });
    var meta = E.metaNota(s);
    var simSubiu = (sims.length >= 2 && (+sims[sims.length - 1].media > +sims[0].media)) || sims.some(function (x) { return +x.media >= meta; });
    return [
      { id: 'primeira_missao', ico: '🚀', titulo: 'Primeiro Passo', desc: 'Conclua sua 1ª missão no ciclo', ok: st.feitas >= 1, valorCard: st.feitas + (st.feitas === 1 ? ' missão concluída' : ' missões concluídas'), subCard: 'Jornada iniciada no ciclo adaptativo' },
      { id: 'volta_1', ico: '🔄', titulo: 'Volta Completa', desc: 'Feche uma volta inteira da roda do ciclo', ok: voltaN >= 2, valorCard: 'Volta ' + Math.max(1, voltaN - 1) + ' fechada', subCard: 'Ritmo completo com revisão e redação' },
      { id: 'constancia_7', ico: '🔥', titulo: '7 Dias no Ritmo', desc: 'Alcance 7 dias de ofensiva com constância', ok: melhorSeq >= 7, valorCard: melhorSeq + ' dias seguidos', subCard: 'Constância protegida pelo ciclo' },
      { id: 'revanche_1', ico: '⚔️', titulo: 'Primeira Revanche', desc: 'Acerte uma revisão no Caderno de Erros', ok: (mot.revanches || 0) >= 1 || (mot.errosVencidos || 0) >= 1, valorCard: (mot.revanches || 0) + ((mot.revanches || 0) === 1 ? ' revanche' : ' revanches'), subCard: 'Transformando erros em pontos na TRI' },
      { id: 'erros_vencidos_5', ico: '🏆', titulo: 'Caçador de Erros', desc: 'Vença 5 erros de vez (4/4 acertos no caderno)', ok: (mot.errosVencidos || 0) >= 5, valorCard: (mot.errosVencidos || 0) + ' erros vencidos', subCard: 'Erre aqui, não no ENEM' },
      { id: 'base_tri', ico: '🎯', titulo: 'Base TRI Forte', desc: 'Conclua 10 assuntos de nível Base TRI', ok: baseFeitas >= 10, valorCard: baseFeitas + ' blocos Base TRI', subCard: 'Blindando os pontos mais valiosos da TRI' },
      { id: 'redacao_900', ico: '📝', titulo: 'Redação 900+', desc: 'Alcance 900 pontos ou mais em uma redação', ok: maxRed >= 900, valorCard: maxRed + ' pts na Redação', subCard: 'Rumo à nota mil nas 5 competências' },
      { id: 'simulado_up', ico: '📈', titulo: 'Evolução Real', desc: 'Suba sua média entre simulados ou bata a meta', ok: simSubiu, valorCard: 'Evolução confirmada', subCard: 'Subindo na curva TRI com estratégia' }
    ];
  };

  /* ---------- estatísticas ---------- */
  E.stats = function (s) {
    var ativos = E.materiasAtivas(s), total = 0, feitas = 0, externas = 0, por = {};
    M.areas.forEach(function (a) { por[a.id] = { ac: 0, tot: 0, feitas: 0, total: 0, externas: 0 }; });
    ativos.forEach(function (m) {
      m.assuntos.forEach(function (a) {
        total++; por[m.area].total++;
        var r = s.missoes[a.id];
        if (r && r.feita) {
          feitas++; por[m.area].feitas++;
          // acertos só contam quando o aluno fez as questões do site
          if (r.total > 0 && r.primeira != null) { por[m.area].ac += +r.primeira; por[m.area].tot += +r.total; }
          else { externas++; por[m.area].externas++; }
        }
      });
    });
    return { total: total, feitas: feitas, externas: externas, porArea: por, erros: Object.keys(s.erros).length, devidos: E.errosDevidos(s).length };
  };

  /* ---------- código do aluno (payload v3 ultra-compacto, retrocompatível com v1/v2) ---------- */
  function listaIdsMapa() {
    var out = [];
    M.materias.forEach(function (m) { m.assuntos.forEach(function (a) { out.push(a.id); }); });
    return out;
  }
  E.hash = function (str) { var h = 5381; for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36).toUpperCase().slice(0, 5); };
  function stableStringify(v) {
    if (v === null || typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(function (x) { return stableStringify(x === undefined ? null : x); }).join(',') + ']';
    var ks = Object.keys(v).filter(function (k) { return v[k] !== undefined; }).sort();
    return '{' + ks.map(function (k) { return JSON.stringify(k) + ':' + stableStringify(v[k]); }).join(',') + '}';
  }
  E.hashConteudo = function (s) {
    if (!s || typeof s !== 'object') return '0:0:0';
    var copy = {};
    Object.keys(s).forEach(function (k) { if (k !== 'atualizado') copy[k] = s[k]; });
    var str;
    try { str = stableStringify(copy); } catch (e) { return '0:0:0'; }
    var rev = str.split('').reverse().join('');
    return str.length + ':' + E.hash(str) + ':' + E.hash(rev);
  };
  E.resumoCarteira = function (s) {
    if (!s || !s.perfil) return {};
    var st = E.stats(s);
    var sims = (s.simulados || []).slice().sort(function (a, b) { return (a.data || '').localeCompare(b.data || ''); });
    var reds = (s.redacao && s.redacao.historico ? s.redacao.historico : []).slice().sort(function (a, b) { return (a.data || '').localeCompare(b.data || ''); });
    var dias = Array.isArray(s.diasEstudo) ? s.diasEstudo.slice().sort() : [];
    var ritmo = null;
    try { ritmo = E.alertaRitmo(s); } catch (e) {}
    var ultSim = sims.length ? sims[sims.length - 1].media : null;
    var ultRed = reds.length ? reds[reds.length - 1].total : null;
    var alertas = 0;
    if (ritmo && ritmo.atrasado) alertas++;
    if (st.devidos >= 5) alertas++;
    if (st.externas >= 3 && st.externas >= Math.ceil(st.feitas * 0.5)) alertas++;
    return {
      meta: E.metaNota(s),
      feitas: st.feitas,
      total: st.total,
      externas: st.externas,
      ultSim: ultSim,
      ultRed: ultRed,
      errosVenc: st.devidos,
      errosTot: st.erros,
      voltaN: (s.ciclo && s.ciclo.volta && s.ciclo.volta.n) || 0,
      ultimoEstudo: dias.length ? dias[dias.length - 1] : null,
      alertas: alertas
    };
  };
  E.payload = function (s) {
    var ids = listaIdsMapa(), idxOf = {};
    ids.forEach(function (id, i) { idxOf[id] = i; });
    var encId = function (id) { return idxOf[id] != null ? idxOf[id] : id; };
    var m = [];
    // [idx, 1ª, melhor, total, min, tent, (fonte|1 se externo)]
    Object.keys(s.missoes).forEach(function (k) {
      var r = s.missoes[k]; if (!r.feita) return;
      var arr = [encId(k), r.primeira == null ? null : r.primeira, r.melhor == null ? null : r.melhor, r.total || 0, r.min || 0, r.tent != null ? r.tent : 1];
      if (r.externo) arr.push(r.fonte ? String(r.fonte).slice(0, 20) : 1);
      m.push(arr);
    });
    var p = s.perfil, v = s.ciclo.volta || { n: 0, itens: [], feitos: [] };
    var out = {
      v: 3, n: p.nome, l: p.lingua, d: p.dias, t: p.tempo, a: p.auto, e: p.enem || 0, mn: p.metaNota || 780, x: s.teste || {},
      p: s.ciclo.pulados.map(encId), r: s.ciclo.reestudar.map(encId), ad: s.ciclo.adiantados.map(encId), m: m,
      vn: v.n, vi: v.itens.map(encId), vf: v.feitos.map(encId), er: Object.keys(s.erros).length, ed: E.errosDevidos(s).length,
      rv: s.redacao.enviadas || 0, ts: Date.now()
    };
    if (p.autoAssunto && typeof p.autoAssunto === 'object') {
      var dd = [], dm = [], da = [];
      Object.keys(p.autoAssunto).forEach(function (k) {
        var dv = +p.autoAssunto[k];
        if (dv === 3) dd.push(encId(k));
        else if (dv === 1) dm.push(encId(k));
        else if (dv === 2) da.push(encId(k));
      });
      if (dd.length) out.dd = dd;
      if (dm.length) out.dm = dm;
      if (da.length) out.da = da;
    }
    var sims = (s.simulados || []).slice().sort(function (a, b) { return (a.data || '').localeCompare(b.data || ''); }).slice(-4);
    if (sims.length) {
      out.sm = sims.map(function (x) {
        var ac = x.acertos || {}, nt = x.notas || {};
        return [x.data || '', String(x.nome || '').slice(0, 36), x.tipo || 'completo', x.media || 0,
          [ac.ling != null ? ac.ling : null, ac.hum != null ? ac.hum : null, ac.nat != null ? ac.nat : null, ac.mat != null ? ac.mat : null],
          [nt.ling != null ? nt.ling : null, nt.hum != null ? nt.hum : null, nt.nat != null ? nt.nat : null, nt.mat != null ? nt.mat : null, nt.red != null ? nt.red : null]];
      });
    }
    var reds = (s.redacao && s.redacao.historico ? s.redacao.historico : []).slice().sort(function (a, b) { return (a.data || '').localeCompare(b.data || ''); }).slice(-4);
    if (reds.length) {
      out.rh = reds.map(function (x) { return [x.data || '', String(x.tema || '').slice(0, 36), x.total || 0, x.c1 || 0, x.c2 || 0, x.c3 || 0, x.c4 || 0, x.c5 || 0]; });
    }
    var mot = s.motivos || {};
    var em = [mot.conteudo || 0, mot.interpretacao || 0, mot.desatencao || 0, mot.tempo || 0];
    if (em[0] + em[1] + em[2] + em[3] > 0) out.em = em;
    return out;
  };
  E.codificar = function (s) {
    var json = JSON.stringify(E.payload(s));
    var b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return b64 + '.' + E.hash(json);
  };
  E.decodificar = function (code) {
    code = String(code || '').trim();
    var i = code.indexOf('#c='); if (i >= 0) code = code.slice(i + 3);
    var j = code.indexOf('c='); if (j === 0) code = code.slice(2);
    code = code.replace(/\s+/g, '');
    var parts = code.split('.');
    var b64 = parts[0].replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    var json = decodeURIComponent(escape(atob(b64)));
    var p = JSON.parse(json);
    return { p: p, ok: parts[1] === E.hash(json) };
  };
  E.estadoDePayload = function (p) {
    p = (p && typeof p === 'object') ? p : {};
    var ids = listaIdsMapa();
    var decId = function (x) { return typeof x === 'number' && ids[x] ? ids[x] : (typeof x === 'string' ? x : ''); };
    var num = function (v, def) { var n = Number(v); return (v === '' || v == null || !isFinite(n)) ? def : n; };
    var numOrNull = function (v) { if (v === '' || v == null) return null; var n = Number(v); return isFinite(n) ? n : null; };
    var isoDate = function (v) { var s = String(v || ''); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ''; };
    var s = E.novo();
    var autoIn = (p.a && typeof p.a === 'object') ? p.a : {};
    var autoClean = {};
    Object.keys(autoIn).forEach(function (k) {
      var av = Math.round(num(autoIn[k], 0));
      if (av >= 1 && av <= 3) autoClean[k] = av;
    });
    var enemClean = null;
    if (p.e && typeof p.e === 'object') {
      var tmpE = {};
      M.areas.forEach(function (ar) {
        var ev = numOrNull(p.e[ar.id]);
        if (ev != null && ev >= 0 && ev <= 1000) tmpE[ar.id] = Math.round(ev);
      });
      if (Object.keys(tmpE).length) enemClean = tmpE;
    }
    var tempos = { '40': '40', '60': '60', '90': '90' };
    var autoAssuntoClean = {};
    if (Array.isArray(p.da)) p.da.forEach(function (x) { var k = decId(x); if (k && E.assunto(k)) autoAssuntoClean[k] = 2; });
    if (Array.isArray(p.dm)) p.dm.forEach(function (x) { var k = decId(x); if (k && E.assunto(k)) autoAssuntoClean[k] = 1; });
    if (Array.isArray(p.dd)) p.dd.forEach(function (x) { var k = decId(x); if (k && E.assunto(k)) autoAssuntoClean[k] = 3; });
    s.perfil = {
      nome: String(p.n || '').slice(0, 120),
      lingua: p.l === 'esp' ? 'esp' : 'ing',
      dias: Math.max(1, Math.min(7, Math.round(num(p.d, 5)))),
      tempo: tempos[String(p.t)] || '60',
      auto: autoClean,
      autoAssunto: autoAssuntoClean,
      enem: enemClean,
      metaNota: Math.max(400, Math.min(1000, Math.round(num(p.mn, 780))))
    };
    var testeIn = (p.x && typeof p.x === 'object') ? p.x : {};
    Object.keys(testeIn).forEach(function (k) {
      var tv = testeIn[k];
      if (Array.isArray(tv)) s.teste[k] = [Math.max(0, Math.round(num(tv[0], 0))), Math.max(0, Math.round(num(tv[1], 0)))];
    });
    s.ciclo.pulados = (Array.isArray(p.p) ? p.p : []).map(decId).filter(Boolean);
    s.ciclo.reestudar = (Array.isArray(p.r) ? p.r : []).map(decId).filter(Boolean);
    s.ciclo.adiantados = (Array.isArray(p.ad) ? p.ad : []).map(decId).filter(Boolean);
    if (Array.isArray(p.m)) {
      p.m.forEach(function (r) {
        if (!Array.isArray(r)) return;
        var k = decId(r[0]); if (!k) return;
        var o = {
          feita: true,
          primeira: numOrNull(r[1]),
          melhor: numOrNull(r[2]),
          total: Math.max(0, Math.round(num(r[3], 0))),
          min: Math.max(0, Math.round(num(r[4], 0))),
          tent: Math.max(0, Math.round(num(r[5], 1)))
        };
        if (r.length > 6 && r[6]) { o.externo = true; o.fonte = typeof r[6] === 'string' ? r[6].slice(0, 40) : ''; }
        s.missoes[k] = o;
      });
    } else if (p.m && typeof p.m === 'object') {
      Object.keys(p.m).forEach(function (k) {
        var r = p.m[k]; if (!Array.isArray(r)) return;
        var o = {
          feita: true,
          primeira: numOrNull(r[0]),
          melhor: numOrNull(r[1]),
          total: Math.max(0, Math.round(num(r[2], 0))),
          min: Math.max(0, Math.round(num(r[3], 0))),
          tent: Math.max(0, Math.round(num(r[4], 1)))
        };
        if (r.length > 5 && r[5]) { o.externo = true; o.fonte = typeof r[5] === 'string' ? r[5].slice(0, 40) : ''; }
        s.missoes[k] = o;
      });
    }
    s.ciclo.volta = {
      n: Math.max(1, Math.round(num(p.vn, 1))),
      itens: (Array.isArray(p.vi) ? p.vi : []).map(decId).filter(Boolean),
      feitos: (Array.isArray(p.vf) ? p.vf : []).map(decId).filter(Boolean)
    };
    s.redacao.enviadas = Math.max(0, Math.round(num(p.rv, 0)));
    var tiposSim = { completo: 'completo', dia1: 'dia1', dia2: 'dia2' };
    if (Array.isArray(p.sm)) {
      s.simulados = p.sm.filter(Array.isArray).map(function (x, i) {
        var ac = Array.isArray(x[4]) ? x[4] : [], nt = Array.isArray(x[5]) ? x[5] : [];
        return {
          id: 'p-sim-' + i,
          data: isoDate(x[0]),
          nome: String(x[1] || '').slice(0, 60),
          tipo: tiposSim[x[2]] || 'completo',
          media: Math.max(0, Math.min(1000, Math.round(num(x[3], 0)))),
          acertos: { ling: numOrNull(ac[0]), hum: numOrNull(ac[1]), nat: numOrNull(ac[2]), mat: numOrNull(ac[3]) },
          notas: { ling: numOrNull(nt[0]), hum: numOrNull(nt[1]), nat: numOrNull(nt[2]), mat: numOrNull(nt[3]), red: numOrNull(nt[4]) }
        };
      });
    }
    if (Array.isArray(p.rh)) {
      s.redacao.historico = p.rh.filter(Array.isArray).map(function (x, i) {
        return {
          id: 'p-red-' + i,
          data: isoDate(x[0]),
          tema: String(x[1] || '').slice(0, 120),
          total: Math.max(0, Math.min(1000, Math.round(num(x[2], 0)))),
          c1: Math.max(0, Math.min(200, Math.round(num(x[3], 0)))),
          c2: Math.max(0, Math.min(200, Math.round(num(x[4], 0)))),
          c3: Math.max(0, Math.min(200, Math.round(num(x[5], 0)))),
          c4: Math.max(0, Math.min(200, Math.round(num(x[6], 0)))),
          c5: Math.max(0, Math.min(200, Math.round(num(x[7], 0))))
        };
      });
    }
    if (Array.isArray(p.em)) {
      s.motivos = {
        conteudo: Math.max(0, Math.round(num(p.em[0], 0))),
        interpretacao: Math.max(0, Math.round(num(p.em[1], 0))),
        desatencao: Math.max(0, Math.round(num(p.em[2], 0))),
        tempo: Math.max(0, Math.round(num(p.em[3], 0)))
      };
    }
    return E.migrar(s);
  };

  /* ---------- textos ---------- */
  var TEMPO = { '40': '30 a 40 min por dia', '60': 'cerca de 1 hora por dia', '90': '1h30 ou mais por dia' };
  var AUTO = { 1: 'domino', 2: 'mais ou menos', 3: 'tenho dificuldade' };
  E.TEMPO = TEMPO; E.AUTO = AUTO;
  E.linkProfessor = function (s) {
    var code = E.codificar(s);
    var loc = window.location;
    if (/^https?:$/.test(loc.protocol)) {
      var base = loc.href.split('#')[0].replace(/[^\/]*$/, '');
      return { link: base + 'professor.html#c=' + code, code: code };
    }
    return { link: null, code: code };
  };
  E.textoPlano = function (s) {
    var p = s.perfil, pr = E.prioridades(s), v = s.ciclo.volta, est = E.estimativa(s), lk = E.linkProfessor(s);
    var L = [];
    L.push('📚 *Promover ENEM — Meu plano*');
    L.push('👤 ' + (p.nome || '(sem nome)'));
    L.push('🌎 ' + (p.lingua === 'esp' ? 'Espanhol' : 'Inglês') + ' · 🎯 Meta ' + E.metaNota(s) + '+ · 🗓️ ' + p.dias + ' dias/semana · ⏱ ' + TEMPO[p.tempo]);
    L.push('');
    L.push('*Prioridades*');
    pr.slice(0, 5).forEach(function (x, i) { L.push((i + 1) + '. ' + x.m.nome + ' — ' + x.pct + '%'); });
    L.push('');
    L.push('*Ciclo — volta ' + v.n + '*');
    v.itens.forEach(function (it) { var r = E.rotulo(it); L.push((v.feitos.indexOf(it) >= 0 ? '✅ ' : '⬜ ') + (r.materia ? r.materia + ' · ' : '') + r.titulo); });
    if (s.ciclo.pulados.length) L.push('⏭ Pulados: ' + s.ciclo.pulados.map(function (i) { return E.rotulo(i).titulo; }).join('; '));
    if (s.ciclo.reestudar.length) L.push('↻ Reestudar: ' + s.ciclo.reestudar.map(function (i) { return E.rotulo(i).titulo; }).join('; '));
    L.push('');
    L.push('🏁 Fim estimado do conteúdo: ' + E.br(est.fim) + ' (' + est.semanas + ' semanas)');
    L.push('');
    if (lk.link) L.push('🔎 Plano completo: ' + lk.link);
    else L.push('🔎 Código do aluno: ' + lk.code);
    L.push('Enviado em ' + E.agoraBR());
    return L.join('\n');
  };
  E.textoProgresso = function (s) {
    var p = s.perfil, st = E.stats(s), lk = E.linkProfessor(s), L = [];
    L.push('📈 *Promover ENEM — Meu progresso*');
    L.push('👤 ' + (p.nome || '(sem nome)'));
    L.push('✅ Assuntos concluídos: ' + st.feitas + ' de ' + st.total + (st.externas ? ' (' + st.externas + ' estudados por fora)' : ''));
    L.push('');
    L.push('*Acertos na 1ª tentativa* (só conta onde fez as questões)');
    M.areas.forEach(function (a) {
      var x = st.porArea[a.id];
      if (x.total) L.push('• ' + a.curto + ': ' + (x.tot ? Math.round(100 * x.ac / x.tot) + '% (' + x.ac + '/' + x.tot + ')' : '—') + ' · ' + x.feitas + '/' + x.total + ' assuntos');
    });
    L.push('');
    var feitas = Object.keys(s.missoes).filter(function (k) { return s.missoes[k].feita; }).sort(function (a, b) { return (s.missoes[b].data || '').localeCompare(s.missoes[a].data || ''); });
    if (feitas.length) {
      L.push('*Últimas missões*');
      feitas.slice(0, 6).forEach(function (k) {
        var r = s.missoes[k], ro = E.rotulo(k), res;
        if (!r.total) res = 'estudo externo' + (r.fonte ? ' (' + r.fonte + ')' : '');
        else res = r.primeira + '/' + r.total + (r.melhor > r.primeira ? ' (refez: ' + r.melhor + '/' + r.total + ')' : '') + (r.externo ? ' · estudou por fora' + (r.fonte ? ' (' + r.fonte + ')' : '') : '') + (r.min ? ' · ⏱ ' + r.min + ' min' : '');
        L.push('• ' + E.br(r.data) + ' ' + ro.materia + ' · ' + ro.titulo + ' — ' + res);
      });
      L.push('');
    }
    L.push('📒 Caderno de erros: ' + st.erros + ' pendentes (' + st.devidos + ' para revisar hoje)');
    if (s.redacao.enviadas) L.push('📝 Redações enviadas: ' + s.redacao.enviadas);
    L.push('');
    if (lk.link) L.push('🔎 Detalhes: ' + lk.link);
    else L.push('🔎 Código do aluno: ' + lk.code);
    L.push('Enviado em ' + E.agoraBR());
    return L.join('\n');
  };
  E.whatsapp = function (texto) { return 'https://wa.me/' + M.whatsapp + '?text=' + encodeURIComponent(texto); };

  window.MOTOR = E;
})();
