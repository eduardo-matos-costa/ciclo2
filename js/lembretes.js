/* Rotina de estudos e redação: horários, notificações do navegador/PWA e exportação .ics */
(function () {
  'use strict';
  var E = window.MOTOR, A = window.APP;
  if (!E || !A) return;

  var DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  var DIAS_ICS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  var timerId = null;
  var iniciado = false;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isoData(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  function parseMin(hhmm) {
    var str = String(hhmm || '');
    if (!/^\d{2}:\d{2}$/.test(str)) return null;
    var h = +str.slice(0, 2), m = +str.slice(3, 5);
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
  }

  function formatarDias(dias) {
    if (!Array.isArray(dias) || !dias.length) return 'Nenhum dia';
    var ord = dias.filter(function (d) { return d >= 0 && d <= 6; }).slice().sort(function (a, b) { return a - b; });
    if (!ord.length) return 'Nenhum dia';
    if (ord.length === 7) return 'Todos os dias';
    if (ord.length === 5 && ord.join(',') === '1,2,3,4,5') return 'Seg a Sex';
    if (ord.length === 2 && ord.join(',') === '0,6') return 'Sáb e Dom';
    return ord.map(function (d) { return DIAS_CURTOS[d]; }).join(', ');
  }

  function statusPermissao() {
    if (typeof window === 'undefined' || !('Notification' in window) || (window.location && window.location.protocol === 'file:')) {
      return 'unsupported';
    }
    return Notification.permission || 'default';
  }

  function temaEscolhido(s) {
    var lista = window.TEMAS_REDACAO || [];
    var red = (s && s.redacao) || {};
    if (!lista.length || !red.temaEscolhido) return null;
    for (var i = 0; i < lista.length; i++) {
      if (lista[i].id === red.temaEscolhido) return lista[i];
    }
    return null;
  }

  function temaSugerido(s) {
    var esc = temaEscolhido(s);
    if (esc) return esc;
    var lista = window.TEMAS_REDACAO || [];
    if (!lista.length) return null;
    var feitos = s && s.redacao && Array.isArray(s.redacao.temasFeitos) ? s.redacao.temasFeitos : [];
    for (var i = 0; i < lista.length; i++) {
      if (feitos.indexOf(lista[i].id) < 0) return lista[i];
    }
    return lista[0];
  }

  function propostaParaLembrete(s) {
    var esc = temaEscolhido(s);
    if (esc) return { tema: esc, escolhida: true };
    var sug = temaSugerido(s);
    if (sug) return { tema: sug, escolhida: false };
    return null;
  }

  function sortearProposta(s) {
    var lista = window.TEMAS_REDACAO || [];
    if (!lista.length) return null;
    var red = (s && s.redacao) || null;
    var feitos = red && Array.isArray(red.temasFeitos) ? red.temasFeitos : [];
    var pend = lista.filter(function (t) { return feitos.indexOf(t.id) < 0; });
    var pool = pend.length ? pend : lista.slice();
    var atualId = red ? red.temaEscolhido : null;
    if (pool.length > 1 && atualId) {
      var semAtual = pool.filter(function (t) { return t.id !== atualId; });
      if (semAtual.length) pool = semAtual;
    }
    var pick = pool[Math.floor(Math.random() * pool.length)];
    if (red && pick) red.temaEscolhido = pick.id;
    return pick;
  }

  function resumoCurto(s) {
    var rot = (s && s.rotina) || { ativo: false, estudoAtivo: true, estudoDias: [1, 2, 3, 4, 5], estudoHora: '19:00', redacaoAtiva: true, redacaoDias: [0], redacaoHora: '15:00' };
    var estudoTxt = rot.estudoAtivo ? (formatarDias(rot.estudoDias) + ' · ' + rot.estudoHora) : 'Desativado';
    var redacaoTxt = rot.redacaoAtiva ? (formatarDias(rot.redacaoDias) + ' · ' + rot.redacaoHora) : 'Desativado';
    return { estudoTxt: estudoTxt, redacaoTxt: redacaoTxt, ativo: !!rot.ativo };
  }

  function atualizarBotaoTopo() {
    if (!A.S || !A.S.rotina) return;
    var on = !!(A.S.rotina.ativo && statusPermissao() === 'granted');
    var bt = document.getElementById('btnLembretes');
    if (bt) {
      bt.classList.toggle('on', on);
      bt.title = on ? 'Lembretes ativos · Clique para editar horários' : 'Configurar horários de estudo, redação e notificações';
    }
    var bm = document.getElementById('btnLembMob');
    if (bm) {
      bm.setAttribute('aria-label', on ? 'Lembretes ativos. Editar horários e notificações' : 'Configurar horários e notificações');
      var dot = bm.querySelector('i');
      if (on && !dot) {
        dot = document.createElement('i');
        dot.className = 'on-verde';
        bm.appendChild(dot);
      } else if (!on && dot) {
        dot.remove();
      }
    }
  }

  function enviarNotificacao(titulo, corpo, rota, tag) {
    if (statusPermissao() !== 'granted') return Promise.resolve(false);
    var opts = {
      body: corpo,
      icon: 'img/icon-192.png',
      badge: 'img/icon-192.png',
      tag: tag || 'promover-enem',
      renotify: true,
      data: { url: './index.html' + (rota || '#/') }
    };
    var fallback = function () {
      try {
        var n = new Notification(titulo, { body: corpo, icon: 'img/icon-192.png', tag: tag || 'promover-enem' });
        n.onclick = function () {
          try { window.focus(); } catch (e) {}
          if (rota && A.go) A.go(rota.replace(/^#/, ''));
          n.close();
        };
        return true;
      } catch (e) {
        return false;
      }
    };
    if (typeof navigator !== 'undefined' && navigator.serviceWorker && navigator.serviceWorker.ready) {
      return navigator.serviceWorker.ready.then(function (reg) {
        if (reg && typeof reg.showNotification === 'function') {
          return reg.showNotification(titulo, opts).then(function () { return true; }).catch(fallback);
        }
        return fallback();
      }).catch(fallback);
    }
    return Promise.resolve(fallback());
  }

  function verificarAgora(agora) {
    if (!A.S || !A.S.perfil) return { estudo: false, redacao: false };
    var rot = A.S.rotina;
    if (!rot || !rot.ativo) return { estudo: false, redacao: false };
    agora = agora instanceof Date ? agora : new Date();
    var hoje = isoData(agora);
    var dow = agora.getDay();
    var minAtual = agora.getHours() * 60 + agora.getMinutes();
    var disparou = { estudo: false, redacao: false };

    if (rot.estudoAtivo && Array.isArray(rot.estudoDias) && rot.estudoDias.indexOf(dow) >= 0 && rot.ultimoEstudo !== hoje) {
      var estMin = parseMin(rot.estudoHora);
      var estudouHoje = Array.isArray(A.S.diasEstudo) && A.S.diasEstudo.indexOf(hoje) >= 0;
      if (estMin != null && !estudouHoje && minAtual >= estMin && minAtual <= estMin + 120) {
        rot.ultimoEstudo = hoje;
        A.salvar();
        var prox = E.proximo(A.S);
        var corpoEst = 'Hora de estudar!';
        if (prox) {
          var rProx = E.rotulo(prox);
          corpoEst = 'Hora de estudar! Próximo bloco: ' + rProx.materia + ' · ' + rProx.titulo + '.';
        }
        enviarNotificacao('⏰ Hora de estudar — Promover ENEM', corpoEst, '#/', 'promover-estudo-' + hoje);
        disparou.estudo = true;
      }
    }

    if (rot.redacaoAtiva && Array.isArray(rot.redacaoDias) && rot.redacaoDias.indexOf(dow) >= 0 && rot.ultimaRedacao !== hoje) {
      var redMin = parseMin(rot.redacaoHora);
      var fezRedHoje = A.S.redacao && Array.isArray(A.S.redacao.historico) && A.S.redacao.historico.some(function (x) { return x && x.data === hoje; });
      if (redMin != null && !fezRedHoje && minAtual >= redMin && minAtual <= redMin + 180) {
        rot.ultimaRedacao = hoje;
        A.salvar();
        var infoRed = propostaParaLembrete(A.S);
        var corpoRed = infoRed
          ? 'Hoje é seu dia de redação! ' + (infoRed.escolhida ? 'Proposta escolhida: ' : 'Proposta sugerida: ') + 'ENEM ' + infoRed.tema.ano + ' — ' + infoRed.tema.titulo
          : 'Hoje é seu dia de redação! Abra as propostas oficiais do ENEM (2020–2026) no app e escreva suas 30 linhas.';
        enviarNotificacao('📝 Dia de Redação — Promover ENEM', corpoRed, '#/redacao', 'promover-redacao-' + hoje);
        disparou.redacao = true;
      }
    }

    return disparou;
  }

  function bannerHoje(s) {
    if (!s || !s.rotina) return '';
    var rot = s.rotina;
    var agora = new Date();
    var hoje = isoData(agora);
    var dow = agora.getDay();
    var minAtual = agora.getHours() * 60 + agora.getMinutes();
    var html = '';

    var fezRedHoje = s.redacao && Array.isArray(s.redacao.historico) && s.redacao.historico.some(function (x) { return x && x.data === hoje; });
    if (rot.redacaoAtiva && Array.isArray(rot.redacaoDias) && rot.redacaoDias.indexOf(dow) >= 0 && !fezRedHoje) {
      var infoBan = propostaParaLembrete(s);
      html += '<div class="alerta-item warn"><b>📝 Hoje é seu dia de redação (às ' + A.esc(rot.redacaoHora) + ')!</b>' +
        (infoBan ? '<br>' + (infoBan.escolhida ? 'Proposta escolhida: ' : 'Proposta sugerida: ') + '<b>ENEM ' + A.esc(infoBan.tema.ano) + ' (' + A.esc(infoBan.tema.edicao) + ')</b> — ' + A.esc(infoBan.tema.titulo) : '<br>Abra as propostas oficiais do ENEM (2020–2026) e escreva suas 30 linhas.') +
        '<div class="acoes" style="margin-top:8px"><a class="btn peq" href="#/redacao">Abrir Redação →</a></div></div>';
    }

    var estMin = parseMin(rot.estudoHora);
    var estudouHoje = Array.isArray(s.diasEstudo) && s.diasEstudo.indexOf(hoje) >= 0;
    if (rot.estudoAtivo && Array.isArray(rot.estudoDias) && rot.estudoDias.indexOf(dow) >= 0 && estMin != null && minAtual >= estMin && !estudouHoje) {
      var prox = E.proximo(s);
      var lblProx = prox ? (E.rotulo(prox).materia + ' · ' + E.rotulo(prox).titulo) : 'revisar simulados e caderno de erros';
      html += '<div class="alerta-item"><b>⏰ Lembrete das ' + A.esc(rot.estudoHora) + ': hora do seu bloco de estudos!</b> Próximo bloco: ' + A.esc(lblProx) + '.</div>';
    }

    return html;
  }

  function icsEscape(t) {
    return String(t || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }

  function formatarDTLocal(d) {
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';
  }

  function proximaOcorrencia(dias, hhmm, agora) {
    var m = parseMin(hhmm);
    if (m == null) return null;
    var hh = Math.floor(m / 60), mm = m % 60;
    for (var offset = 0; offset <= 7; offset++) {
      var cand = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + offset, hh, mm, 0, 0);
      if (dias.indexOf(cand.getDay()) >= 0 && cand.getTime() > agora.getTime()) {
        return cand;
      }
    }
    var fb = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1, hh, mm, 0, 0);
    return fb;
  }

  function gerarICS(s, agora) {
    agora = agora instanceof Date ? agora : new Date();
    var rot = (s && s.rotina) || { estudoAtivo: true, estudoDias: [1, 2, 3, 4, 5], estudoHora: '19:00', redacaoAtiva: true, redacaoDias: [0], redacaoHora: '15:00' };
    var stamp = agora.getUTCFullYear() + pad(agora.getUTCMonth() + 1) + pad(agora.getUTCDate()) + 'T' + pad(agora.getUTCHours()) + pad(agora.getUTCMinutes()) + pad(agora.getUTCSeconds()) + 'Z';
    var linhas = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Mentoria Promover ENEM//Rotina//PT',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH'
    ];

    if (rot.estudoAtivo && Array.isArray(rot.estudoDias) && rot.estudoDias.length) {
      var diasEstOrd = rot.estudoDias.slice().sort(function (a, b) { return a - b; });
      var iniEst = proximaOcorrencia(diasEstOrd, rot.estudoHora, agora);
      if (iniEst) {
        var durEst = s && s.perfil && s.perfil.tempo ? parseInt(s.perfil.tempo, 10) : 60;
        if (!isFinite(durEst) || durEst < 20 || durEst > 240) durEst = 60;
        var fimEst = new Date(iniEst.getTime() + durEst * 60000);
        var byDayEst = diasEstOrd.map(function (d) { return DIAS_ICS[d]; }).join(',');
        linhas.push(
          'BEGIN:VEVENT',
          'UID:promover-estudo@ciclo-enem',
          'DTSTAMP:' + stamp,
          'DTSTART:' + formatarDTLocal(iniEst),
          'DTEND:' + formatarDTLocal(fimEst),
          'RRULE:FREQ=WEEKLY;BYDAY=' + byDayEst,
          'SUMMARY:' + icsEscape('Promover ENEM - Hora de estudar'),
          'DESCRIPTION:' + icsEscape('Abra seu ciclo de estudos e avance no próximo bloco da volta.'),
          'BEGIN:VALARM',
          'ACTION:DISPLAY',
          'TRIGGER:-PT10M',
          'DESCRIPTION:' + icsEscape('Em 10 minutos: bloco de estudos Promover ENEM'),
          'END:VALARM',
          'BEGIN:VALARM',
          'ACTION:DISPLAY',
          'TRIGGER:PT0M',
          'DESCRIPTION:' + icsEscape('Hora de estudar — Promover ENEM'),
          'END:VALARM',
          'END:VEVENT'
        );
      }
    }

    if (rot.redacaoAtiva && Array.isArray(rot.redacaoDias) && rot.redacaoDias.length) {
      var diasRedOrd = rot.redacaoDias.slice().sort(function (a, b) { return a - b; });
      var iniRed = proximaOcorrencia(diasRedOrd, rot.redacaoHora, agora);
      if (iniRed) {
        var fimRed = new Date(iniRed.getTime() + 60 * 60000);
        var byDayRed = diasRedOrd.map(function (d) { return DIAS_ICS[d]; }).join(',');
        var infoIcs = propostaParaLembrete(s);
        var descRed = 'Separe 60 min: 10 min para ler a proposta, 40 min para escrever as 30 linhas no papel e 10 min para revisar com o checklist.' +
          (infoIcs ? '\n' + (infoIcs.escolhida ? 'Proposta escolhida: ' : 'Proposta sugerida: ') + 'ENEM ' + infoIcs.tema.ano + ' (' + infoIcs.tema.edicao + ') - ' + infoIcs.tema.titulo : '');
        linhas.push(
          'BEGIN:VEVENT',
          'UID:promover-redacao@ciclo-enem',
          'DTSTAMP:' + stamp,
          'DTSTART:' + formatarDTLocal(iniRed),
          'DTEND:' + formatarDTLocal(fimRed),
          'RRULE:FREQ=WEEKLY;BYDAY=' + byDayRed,
          'SUMMARY:' + icsEscape('Promover ENEM - Dia de Redacao'),
          'DESCRIPTION:' + icsEscape(descRed),
          'BEGIN:VALARM',
          'ACTION:DISPLAY',
          'TRIGGER:-PT15M',
          'DESCRIPTION:' + icsEscape('Em 15 minutos: seu treino de Redação ENEM'),
          'END:VALARM',
          'BEGIN:VALARM',
          'ACTION:DISPLAY',
          'TRIGGER:PT0M',
          'DESCRIPTION:' + icsEscape('Dia de Redação — Promover ENEM'),
          'END:VALARM',
          'END:VEVENT'
        );
      }
    }

    linhas.push('END:VCALENDAR', '');
    return linhas.join('\r\n');
  }

  function baixarICS(s) {
    var conteudo = gerarICS(s || A.S);
    var blob = new Blob([conteudo], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'rotina-promover-enem.ics';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 500);
    if (A.toast) A.toast('📅 Agenda baixada! Abra o arquivo .ics para importar no calendário.');
  }

  function htmlStatusPerm(perm) {
    if (perm === 'granted') return '<span class="tag ok">🔔 Notificações permitidas</span>';
    if (perm === 'denied') return '<span class="tag re">🔕 Bloqueadas no navegador</span>';
    if (perm === 'unsupported') return '<span class="tag">ℹ Não suportado neste modo</span>';
    return '<span class="tag inc">🔔 Aguardando permissão</span>';
  }

  function htmlChipsDias(prefixo, selecionados) {
    return '<div class="dias-sem">' + DIAS_CURTOS.map(function (nome, idx) {
      var on = selecionados.indexOf(idx) >= 0;
      return '<button type="button" class="dia-chip' + (on ? ' on' : '') + '" data-' + prefixo + '="' + idx + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + nome + '</button>';
    }).join('') + '</div>';
  }

  function abrirModal(onSalvar) {
    if (!A.S) return;
    var rot = A.S.rotina || {};
    var estDias = Array.isArray(rot.estudoDias) ? rot.estudoDias.slice() : [1, 2, 3, 4, 5];
    var redDias = Array.isArray(rot.redacaoDias) ? rot.redacaoDias.slice() : [0];
    var perm = statusPermissao();
    var amb = A.ambiente ? A.ambiente() : {};
    var infoModal = propostaParaLembrete(A.S);

    var avisoIos = (amb.ios && !amb.standalone)
      ? '<div class="alerta-item warn" style="margin-top:10px"><b>No iPhone:</b> notificações web funcionam melhor depois de instalar o site na Tela de Início pelo Safari (<b>Compartilhar → Adicionar à Tela de Início</b>).</div>'
      : '';

    var avisoPerm = '';
    if (perm === 'denied') {
      avisoPerm = '<div class="alerta-item perigo" style="margin-top:10px">As notificações estão bloqueadas nas configurações do navegador. Libere a permissão no ícone de cadeado da barra de endereço para receber alertas do site.</div>';
    } else if (perm === 'unsupported') {
      avisoPerm = '<div class="alerta-item warn" style="margin-top:10px">Este navegador ou abertura por arquivo local (<code>file://</code>) não suporta notificações web. Use o botão <b>Baixar agenda (.ics)</b> abaixo para receber alarmes no celular.</div>';
    }

    var box = A.modal(
      '<div class="olho">Rotina semanal e lembretes</div>' +
      '<h2>Horários de estudo e redação</h2>' +
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px" id="lmPermBox">' + htmlStatusPerm(perm) + '</div>' +
      '<div class="acoes" style="margin-top:6px">' +
      (perm !== 'unsupported' && perm !== 'granted' ? '<button type="button" class="btn peq" id="lmPedirPerm">🔔 Ativar notificações</button>' : '') +
      '<button type="button" class="btn peq sec2" id="lmTestar">🧪 Testar notificação</button>' +
      '</div>' +
      avisoIos + avisoPerm +
      '<div style="margin-top:14px;padding-top:12px;border-top:1.5px dashed rgba(29,42,68,.25)">' +
      '<label style="display:flex;align-items:center;gap:8px;font-weight:800;cursor:pointer"><input type="checkbox" id="lmAtivo"' + (rot.ativo ? ' checked' : '') + ' style="width:18px;height:18px;accent-color:var(--verde)"> Ativar lembretes no site</label>' +
      '</div>' +
      '<div class="card" style="margin-top:12px;padding:12px;box-shadow:none;background:var(--papel)">' +
      '<label style="display:flex;align-items:center;gap:8px;font-weight:800;cursor:pointer"><input type="checkbox" id="lmEstAtivo"' + (rot.estudoAtivo !== false ? ' checked' : '') + ' style="width:18px;height:18px;accent-color:var(--mat)"> ⏰ Horário de estudar</label>' +
      '<div class="red-ag-grid" style="margin-top:8px">' +
      '<div><small class="mute" style="font-weight:700">Dias da semana</small>' + htmlChipsDias('lmed', estDias) + '</div>' +
      '<label style="font-size:.78rem;font-weight:800;color:var(--tinta2)">Horário<input type="time" class="campo" id="lmEstHora" value="' + A.esc(rot.estudoHora || '19:00') + '" style="margin-top:4px"></label>' +
      '</div></div>' +
      '<div class="card" style="margin-top:12px;padding:12px;box-shadow:none;background:var(--papel)">' +
      '<label style="display:flex;align-items:center;gap:8px;font-weight:800;cursor:pointer"><input type="checkbox" id="lmRedAtiva"' + (rot.redacaoAtiva !== false ? ' checked' : '') + ' style="width:18px;height:18px;accent-color:var(--red)"> 📝 Dia de fazer a redação</label>' +
      '<div class="red-ag-grid" style="margin-top:8px">' +
      '<div><small class="mute" style="font-weight:700">Dia(s) da semana</small>' + htmlChipsDias('lmrd', redDias) + '</div>' +
      '<label style="font-size:.78rem;font-weight:800;color:var(--tinta2)">Horário<input type="time" class="campo" id="lmRedHora" value="' + A.esc(rot.redacaoHora || '15:00') + '" style="margin-top:4px"></label>' +
      '</div>' +
      (infoModal ? '<p class="mute" style="font-size:.82rem;margin:10px 0 0">' + (infoModal.escolhida ? 'Proposta escolhida: ' : 'Proposta sugerida: ') + '<b>ENEM ' + A.esc(infoModal.tema.ano) + ' (' + A.esc(infoModal.tema.edicao) + ')</b> — ' + A.esc(infoModal.tema.titulo) + '</p>' : '') +
      '<button type="button" class="btn peq sec2" id="lmSortearTema" style="margin-top:8px">🎲 Escolher tema aleatório</button>' +
      '</div>' +
      '<div class="alerta-item" style="margin-top:12px;font-size:.84rem"><b>Alarme garantido mesmo com o navegador fechado:</b> como este site funciona sem servidor externo, as notificações do navegador disparam quando o app/aba está aberto ou em segundo plano. Para receber alerta no celular até bloqueado, importe o arquivo abaixo no seu Calendário (Google Agenda / Apple Calendário).<div class="acoes" style="margin-top:8px"><button type="button" class="btn peq sec2" id="lmBaixarIcs">📅 Baixar agenda (.ics) para o celular</button></div></div>' +
      '<div class="acoes" style="justify-content:space-between"><button type="button" class="btn sec2" id="lmFechar">Fechar</button><button type="button" class="btn" id="lmSalvar">✓ Salvar horários</button></div>'
    );

    function ligarChips(attr, arr) {
      Array.prototype.forEach.call(box.querySelectorAll('[data-' + attr + ']'), function (btn) {
        btn.onclick = function () {
          var d = +btn.getAttribute('data-' + attr);
          var pos = arr.indexOf(d);
          if (pos >= 0) arr.splice(pos, 1); else arr.push(d);
          var on = arr.indexOf(d) >= 0;
          btn.classList.toggle('on', on);
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        };
      });
    }
    ligarChips('lmed', estDias);
    ligarChips('lmrd', redDias);

    function aplicarFormNoEstado() {
      var eh = box.querySelector('#lmEstHora').value;
      var rh = box.querySelector('#lmRedHora').value;
      A.S.rotina = Object.assign({}, A.S.rotina, {
        ativo: !!box.querySelector('#lmAtivo').checked,
        estudoAtivo: !!box.querySelector('#lmEstAtivo').checked,
        estudoHora: parseMin(eh) != null ? eh : '19:00',
        estudoDias: estDias.slice().sort(function (a, b) { return a - b; }),
        redacaoAtiva: !!box.querySelector('#lmRedAtiva').checked,
        redacaoHora: parseMin(rh) != null ? rh : '15:00',
        redacaoDias: redDias.slice().sort(function (a, b) { return a - b; })
      });
    }

    var btSortTema = box.querySelector('#lmSortearTema');
    if (btSortTema) {
      btSortTema.onclick = function () {
        aplicarFormNoEstado();
        var pick = sortearProposta(A.S);
        A.salvar();
        if (pick) A.toast('🎲 Tema sorteado: ENEM ' + pick.ano + ' (' + pick.edicao + ')');
        abrirModal(onSalvar);
      };
    }

    var btPerm = box.querySelector('#lmPedirPerm');
    if (btPerm) {
      btPerm.onclick = function () {
        if (statusPermissao() === 'unsupported') return A.toast('Seu navegador não suporta notificações neste modo.');
        Notification.requestPermission().then(function (res) {
          aplicarFormNoEstado();
          if (res === 'granted') {
            A.S.rotina.ativo = true;
            if (A.tutorial && A.tutorial.marcarHorario) A.tutorial.marcarHorario();
            A.salvar();
            atualizarBotaoTopo();
            A.toast('✓ Notificações ativadas!');
          } else {
            A.salvar();
            A.toast(res === 'denied' ? 'Permissão negada no navegador.' : 'Permissão não concedida ainda.');
          }
          abrirModal(onSalvar);
        }).catch(function () {
          A.toast('Não foi possível pedir permissão agora.');
        });
      };
    }

    box.querySelector('#lmTestar').onclick = function () {
      var st = statusPermissao();
      if (st === 'granted') {
        var infoTeste = propostaParaLembrete(A.S);
        var sufixoTeste = infoTeste ? ' Proposta: ENEM ' + infoTeste.tema.ano + ' (' + infoTeste.tema.edicao + ').' : '';
        enviarNotificacao('🔔 Teste — Promover ENEM', 'Tudo certo! Você vai receber avisos nos horários de estudo e redação.' + sufixoTeste, '#/redacao', 'promover-teste');
        A.toast('Notificação de teste enviada!');
      } else if (st === 'default') {
        Notification.requestPermission().then(function (res) {
          if (res === 'granted') {
            A.S.rotina.ativo = true;
            if (A.tutorial && A.tutorial.marcarHorario) A.tutorial.marcarHorario();
            A.salvar();
            atualizarBotaoTopo();
            enviarNotificacao('🔔 Teste — Promover ENEM', 'Notificações ativadas com sucesso!', '#/', 'promover-teste');
            A.toast('✓ Notificações ativadas e teste enviado!');
            abrirModal(onSalvar);
          } else {
            A.toast('Libere as notificações no navegador para testar.');
          }
        }).catch(function () { A.toast('Não foi possível ativar notificações.'); });
      } else {
        A.toast(st === 'denied' ? 'Notificações bloqueadas no navegador. Libere no cadeado da barra.' : 'Notificações web indisponíveis aqui; use o arquivo .ics.');
      }
    };

    box.querySelector('#lmBaixarIcs').onclick = function () {
      aplicarFormNoEstado();
      if (A.tutorial && A.tutorial.marcarHorario) A.tutorial.marcarHorario();
      A.salvar();
      baixarICS(A.S);
    };

    box.querySelector('#lmFechar').onclick = A.fecharModal;

    box.querySelector('#lmSalvar').onclick = function () {
      aplicarFormNoEstado();
      if (A.tutorial && A.tutorial.marcarHorario) A.tutorial.marcarHorario();
      A.salvar();
      atualizarBotaoTopo();
      A.fecharModal();
      A.toast('✓ Horários salvos!');
      verificarAgora();
      if (typeof onSalvar === 'function') {
        onSalvar();
      } else {
        var r = location.hash.replace(/^#\/?/, '').split('/')[0];
        if ((r === '' || r === 'painel') && A.views.painel) A.views.painel();
        else if (r === 'redacao' && A.views.redacao) A.views.redacao();
      }
    };
  }

  function iniciar() {
    if (iniciado) return;
    iniciado = true;
    atualizarBotaoTopo();
    setTimeout(function () { verificarAgora(); }, 1500);
    timerId = setInterval(function () { verificarAgora(); }, 30000);
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden) verificarAgora();
      });
    }
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('focus', function () { verificarAgora(); });
    }
  }

  A.lembretes = {
    DIAS_CURTOS: DIAS_CURTOS,
    DIAS_ICS: DIAS_ICS,
    parseMin: parseMin,
    formatarDias: formatarDias,
    statusPermissao: statusPermissao,
    temaEscolhido: temaEscolhido,
    temaSugerido: temaSugerido,
    propostaParaLembrete: propostaParaLembrete,
    sortearProposta: sortearProposta,
    resumoCurto: resumoCurto,
    atualizarBotaoTopo: atualizarBotaoTopo,
    enviarNotificacao: enviarNotificacao,
    verificarAgora: verificarAgora,
    bannerHoje: bannerHoje,
    gerarICS: gerarICS,
    baixarICS: baixarICS,
    abrirModal: abrirModal,
    iniciar: iniciar
  };
})();
