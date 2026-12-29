/* Tutorial leve e prático para novos alunos: Primeiros passos, dica na 1ª missão e tour rápido (5 passos) */
(function () {
  'use strict';
  var A = window.APP;
  if (!A) return;

  var KEY = 'promover_guia_v1';
  var overlayEl = null;
  var trapOff = null;
  var keyFn = null;
  var prevFocus = null;
  var stepIdx = 0;
  var posTimers = [];
  var scrollBound = null;
  var resizeBound = null;
  var pendingStart = null;
  var iniciarAposRota = false;

  function padrao() {
    return {
      tourVisto: false,
      cardDispensado: false,
      dicaMissaoVista: false,
      abriuMissao: false,
      horarioToc: false,
      celebrou: false
    };
  }

  function loadGuia() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return padrao();
      var obj = JSON.parse(raw);
      return Object.assign(padrao(), obj && typeof obj === 'object' ? obj : {});
    } catch (e) {
      return padrao();
    }
  }

  function saveGuia(g) {
    try { localStorage.setItem(KEY, JSON.stringify(g)); } catch (e) {}
  }

  function estado() { return loadGuia(); }

  function marcarMissaoAberta() {
    var g = loadGuia();
    if (!g.abriuMissao) { g.abriuMissao = true; saveGuia(g); }
  }

  function marcarHorario() {
    var g = loadGuia();
    if (!g.horarioToc) { g.horarioToc = true; saveGuia(g); }
  }

  function dispensarCard() {
    var g = loadGuia();
    g.cardDispensado = true;
    saveGuia(g);
  }

  function reabrirCard() {
    var g = loadGuia();
    g.cardDispensado = false;
    g.celebrou = false;
    saveGuia(g);
  }

  function dispensarDicaMissao() {
    var g = loadGuia();
    g.dicaMissaoVista = true;
    saveGuia(g);
  }

  function htmlPrimeirosPassos(s, proxHref, proxId) {
    if (!s || !s.perfil) return '';
    var g = loadGuia();
    if (g.cardDispensado) return '';

    var temHorario = !!(g.horarioToc || (s.rotina && s.rotina.ativo));
    var temMissao = !!(g.abriuMissao || (s.missoes && Object.keys(s.missoes).length > 0));
    var temEnvio = !!(s.envios && (s.envios.plano || s.envios.progresso));

    var itens = [
      {
        feito: true,
        titulo: 'Montar seu ciclo',
        nota: 'Pronto! Suas prioridades e a volta já estão organizadas.',
        tipo: 'estatico'
      },
      {
        feito: temHorario,
        titulo: 'Configurar seu horário de estudo',
        nota: 'Ative lembretes ou baixe sua agenda (.ics) no celular.',
        tipo: 'btn',
        attr: 'data-a="lembretes"'
      },
      {
        feito: temMissao,
        titulo: proxId ? 'Abrir sua 1ª missão (ou marcar "Estudei por fora")' : 'Explorar um assunto no seu ciclo',
        nota: 'Teoria direta, dicas e questões reais do ENEM.',
        tipo: 'link',
        href: proxHref || '#/ciclo'
      },
      {
        feito: temEnvio,
        titulo: 'Enviar seu plano ao professor',
        nota: 'O WhatsApp abre com a mensagem pronta: é só tocar em enviar.',
        tipo: 'link',
        href: '#/enviar/plano'
      }
    ];

    var feitos = itens.filter(function (it) { return it.feito; }).length;
    if (feitos === itens.length) {
      if (!g.celebrou) {
        g.celebrou = true;
        saveGuia(g);
        setTimeout(function () {
          if (A.toast) A.toast('🎉 Primeiros passos concluídos! Se precisar rever, use o ? Como usar.');
        }, 250);
      }
      return '';
    }

    var listaHtml = itens.map(function (it) {
      var chk = '<span class="guia-chk' + (it.feito ? ' ok' : '') + '" aria-hidden="true">' + (it.feito ? '✓' : '') + '</span>';
      var corpo = '<span class="guia-txt"><b>' + A.esc(it.titulo) + '</b><small>' + A.esc(it.nota) + '</small></span>';
      if (it.feito || it.tipo === 'estatico') {
        return '<div class="guia-item' + (it.feito ? ' ok' : '') + '">' + chk + corpo + '</div>';
      }
      if (it.tipo === 'btn') {
        return '<button type="button" class="guia-item acao" ' + it.attr + '>' + chk + corpo + '<span class="guia-seta" aria-hidden="true">→</span></button>';
      }
      return '<a class="guia-item acao" href="' + A.esc(it.href) + '">' + chk + corpo + '<span class="guia-seta" aria-hidden="true">→</span></a>';
    }).join('');

    var pct = Math.round(100 * feitos / itens.length);
    return '<div class="card sec guia-card" id="cardPrimeirosPassos">' +
      '<div class="guia-topo">' +
      '<div><div class="olho">Guia para começar · ' + feitos + ' de ' + itens.length + '</div><h2 style="margin-bottom:4px">Seus primeiros passos</h2></div>' +
      '<div class="acoes" style="margin-top:0">' +
      '<button type="button" class="btn peq" data-a="tour">✨ Fazer tour rápido (30s)</button>' +
      '<button type="button" class="linkbtn guia-disp" data-a="dispensar-guia">Dispensar</button>' +
      '</div></div>' +
      '<div class="barra" style="--c:var(--verde);margin:8px 0 12px"><i style="width:' + pct + '%"></i></div>' +
      '<div class="guia-lista">' + listaHtml + '</div>' +
      '</div>';
  }

  function htmlDicaMissao() {
    if (loadGuia().dicaMissaoVista) return '';
    return '<div class="dica-guia" id="dicaMissaoGuia" role="note">' +
      '<span>💡 <b>Primeira missão?</b> Siga as 6 abas acima na ordem — ou pule direto para <b>Praticar</b> se já dominar a teoria.</span>' +
      '<button type="button" class="btn peq sec2" data-a="fechar-dica-missao">Entendi</button>' +
      '</div>';
  }

  function isMobile() {
    return !!(window.matchMedia && window.matchMedia('(max-width:760px)').matches);
  }

  function passosTour() {
    return [
      {
        olho: 'Passo 1 de 5 · Sem dúvida do que estudar',
        titulo: 'Comece sempre pelo próximo bloco',
        texto: 'Você nunca precisa escolher a matéria do dia. Toque em "Começar →" para abrir teoria resumida, dicas e questões do ENEM.',
        alvoFn: function () { return document.querySelector('.proximo') || document.querySelector('.hero'); }
      },
      {
        olho: 'Passo 2 de 5 · Sem culpa se falhar um dia',
        titulo: 'A Roda do Ciclo acompanha seu ritmo',
        texto: 'Cada fatia é um bloco da semana. Perdeu um dia? Sem estresse: o ciclo continua de onde parou, sem acumular matéria atrasada.',
        alvoFn: function () { return document.querySelector('.roda-wrap'); }
      },
      {
        olho: 'Passo 3 de 5 · Estude onde preferir',
        titulo: 'Já viu esse assunto fora do site?',
        texto: 'Se aprendeu no cursinho, livro ou YouTube, toque em "Estudei por fora" para marcar como concluído e seguir em frente.',
        alvoFn: function () { return document.querySelector('.proximo [data-a="externo"]') || document.querySelector('.proximo'); }
      },
      {
        olho: 'Passo 4 de 5 · Revisão automática + Redação',
        titulo: 'Erros, Redação e Simulados num só lugar',
        texto: 'Questões erradas voltam sozinhas em 3, 7, 21 e 45 dias no Caderno de Erros. Em Redação você lê as 13 folhas oficiais do ENEM e pode sortear temas.',
        alvoFn: function () { return isMobile() ? document.querySelector('.tabbar') : document.querySelector('.topo .nav'); }
      },
      {
        olho: 'Passo 5 de 5 · Tudo pronto!',
        titulo: 'Ative seus horários e avise o professor',
        texto: 'No sininho 🔔 você escolhe dias e horários de estudo e redação. Quando fechar uma volta, mande seu progresso pelo WhatsApp em 💬 Enviar.',
        alvoFn: function () {
          return isMobile()
            ? (document.querySelector('.topo-acoes') || document.querySelector('.lemb-resumo'))
            : (document.getElementById('btnLembretes') || document.querySelector('.lemb-resumo'));
        }
      }
    ];
  }

  function limparTimersPos() {
    while (posTimers.length) clearTimeout(posTimers.pop());
  }

  function atualizarOverlayScrollLock() {
    if (A.atualizarTravaScroll) A.atualizarTravaScroll();
  }

  function emBarraFixa(el) {
    if (!el || !el.closest) return false;
    return !!(el.closest('.topo') || el.closest('.tabbar') || el.classList.contains('tabbar') || el.classList.contains('topo-acoes'));
  }

  function posicionarPasso(rolar) {
    if (!overlayEl || !overlayEl.isConnected) return;
    var passos = passosTour();
    var p = passos[stepIdx];
    var alvo = p && p.alvoFn ? p.alvoFn() : null;
    var focoEl = overlayEl.querySelector('.tour-foco');
    var cardEl = overlayEl.querySelector('.tour-card');
    if (!focoEl || !cardEl) return;

    var ehTopo = !!(alvo && alvo.closest && alvo.closest('.topo'));
    var ehTabbar = !!(alvo && (alvo.classList.contains('tabbar') || (alvo.closest && alvo.closest('.tabbar'))));

    if (ehTopo && rolar) {
      document.documentElement.classList.remove('modal-aberto');
      document.body.classList.remove('modal-aberto');
      window.scrollTo({ top: 0, behavior: 'auto' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      atualizarOverlayScrollLock();
    } else if (alvo && rolar && !ehTabbar) {
      try { alvo.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { alvo.scrollIntoView(); }
    }

    function aplicarRect() {
      if (!overlayEl || !overlayEl.isConnected) return;
      var vw = window.innerWidth || document.documentElement.clientWidth || 360;
      var vh = window.innerHeight || document.documentElement.clientHeight || 640;
      var mobileCard = vw <= 680;

      focoEl.classList.toggle('tabbar-foco', ehTabbar);

      if (alvo && alvo.isConnected) {
        var r = alvo.getBoundingClientRect();
        var top, left, w, h, bottom;
        if (ehTabbar) {
          top = Math.max(0, r.top - 2);
          left = 0;
          w = vw;
          h = Math.max(24, vh - top);
          bottom = vh;
        } else {
          var pad = 6;
          top = Math.max(4, r.top - pad);
          left = Math.max(4, r.left - pad);
          var right = Math.min(vw - 4, r.right + pad);
          bottom = Math.min(vh - 4, r.bottom + pad);
          w = Math.max(24, right - left);
          h = Math.max(24, bottom - top);
        }
        focoEl.style.display = 'block';
        focoEl.style.top = top + 'px';
        focoEl.style.left = left + 'px';
        focoEl.style.width = w + 'px';
        focoEl.style.height = h + 'px';

        if (mobileCard) {
          cardEl.style.left = '12px';
          cardEl.style.right = '12px';
          if (ehTabbar || r.bottom > vh * 0.62) {
            cardEl.style.top = 'calc(14px + env(safe-area-inset-top, 0px))';
            cardEl.style.bottom = 'auto';
          } else {
            cardEl.style.top = 'auto';
            cardEl.style.bottom = 'calc(14px + env(safe-area-inset-bottom, 0px))';
          }
        } else {
          var ch = cardEl.offsetHeight || 220;
          var cw = cardEl.offsetWidth || 380;
          var cardTop;
          if (r.bottom < 0 || r.top > vh) {
            cardTop = (vh - ch) / 2;
          } else if (vh - bottom - 14 >= ch) {
            cardTop = bottom + 14;
          } else if (top - 14 >= ch) {
            cardTop = top - ch - 14;
          } else {
            cardTop = (vh - ch) / 2;
          }
          cardTop = Math.max(14, Math.min(vh - ch - 14, cardTop));

          var cardLeft = left + w / 2 - cw / 2;
          cardLeft = Math.max(14, Math.min(vw - cw - 14, cardLeft));

          cardEl.style.right = 'auto';
          cardEl.style.bottom = 'auto';
          cardEl.style.top = Math.round(cardTop) + 'px';
          cardEl.style.left = Math.round(cardLeft) + 'px';
        }
      } else {
        focoEl.style.display = 'none';
        if (mobileCard) {
          cardEl.style.left = '12px';
          cardEl.style.right = '12px';
          cardEl.style.top = 'auto';
          cardEl.style.bottom = 'calc(18px + env(safe-area-inset-bottom, 0px))';
        } else {
          var ch2 = cardEl.offsetHeight || 220;
          var cw2 = cardEl.offsetWidth || 380;
          cardEl.style.right = 'auto';
          cardEl.style.bottom = 'auto';
          cardEl.style.top = Math.max(14, Math.round((vh - ch2) / 2)) + 'px';
          cardEl.style.left = Math.max(14, Math.round((vw - cw2) / 2)) + 'px';
        }
      }
    }

    aplicarRect();
    limparTimersPos();
    if (rolar) {
      posTimers.push(setTimeout(aplicarRect, 180));
      posTimers.push(setTimeout(aplicarRect, 380));
    }
  }

  function renderPasso() {
    if (!overlayEl) return;
    var passos = passosTour();
    var p = passos[stepIdx];
    var ult = stepIdx === passos.length - 1;
    overlayEl.querySelector('#tourOlho').textContent = p.olho;
    overlayEl.querySelector('#tourTit').textContent = p.titulo;
    overlayEl.querySelector('#tourTxt').textContent = p.texto;
    var dots = overlayEl.querySelector('#tourDots');
    dots.innerHTML = passos.map(function (_, i) {
      return '<i class="' + (i === stepIdx ? 'on' : i < stepIdx ? 'ok' : '') + '"></i>';
    }).join('');
    var btAnt = overlayEl.querySelector('#tourAnt');
    btAnt.style.display = stepIdx > 0 ? '' : 'none';
    var btProx = overlayEl.querySelector('#tourProx');
    btProx.textContent = ult ? '✓ Começar a estudar!' : 'Próximo →';
    posicionarPasso(true);
  }

  function fecharTour(marcarVisto, concluirMsg) {
    if (pendingStart) { clearTimeout(pendingStart); pendingStart = null; }
    limparTimersPos();
    if (keyFn) { window.removeEventListener('keydown', keyFn); keyFn = null; }
    if (scrollBound) { window.removeEventListener('scroll', scrollBound, true); scrollBound = null; }
    if (resizeBound) { window.removeEventListener('resize', resizeBound); resizeBound = null; }
    if (trapOff) { trapOff(); trapOff = null; }
    if (overlayEl) { overlayEl.remove(); overlayEl = null; }
    atualizarOverlayScrollLock();

    if (marcarVisto) {
      iniciarAposRota = false;
      var g = loadGuia();
      g.tourVisto = true;
      saveGuia(g);
    }
    if (concluirMsg && A.toast) {
      A.toast('✓ Tudo pronto! Bons estudos — se precisar rever, use o ? Como usar.');
    }
    var pf = prevFocus; prevFocus = null;
    if (pf && pf.isConnected && typeof pf.focus === 'function') {
      try { pf.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function abrirOverlayTour() {
    fecharTour(false, false);
    prevFocus = document.activeElement;
    stepIdx = 0;

    var wrap = document.createElement('div');
    wrap.id = 'tourOverlay';
    wrap.className = 'tour-overlay';
    wrap.innerHTML =
      '<div class="tour-bg" aria-hidden="true"></div>' +
      '<div class="tour-foco" aria-hidden="true"></div>' +
      '<div class="tour-card card" role="dialog" aria-modal="true" aria-labelledby="tourTit">' +
      '<div class="tour-dots" id="tourDots" aria-hidden="true"></div>' +
      '<div class="olho" id="tourOlho"></div>' +
      '<h3 id="tourTit" style="margin:4px 0 6px;font-size:1.12rem"></h3>' +
      '<p id="tourTxt" class="mute" style="margin:0;font-size:.92rem;line-height:1.45"></p>' +
      '<div class="tour-acoes">' +
      '<button type="button" class="linkbtn" id="tourPular">Pular</button>' +
      '<div style="display:flex;gap:8px;align-items:center">' +
      '<button type="button" class="btn peq sec2" id="tourAnt">← Voltar</button>' +
      '<button type="button" class="btn peq" id="tourProx">Próximo →</button>' +
      '</div></div></div>';

    document.body.appendChild(wrap);
    overlayEl = wrap;
    atualizarOverlayScrollLock();

    wrap.querySelector('.tour-bg').onclick = function () { fecharTour(true, false); };
    wrap.querySelector('#tourPular').onclick = function () { fecharTour(true, false); };
    wrap.querySelector('#tourAnt').onclick = function () {
      if (stepIdx > 0) { stepIdx--; renderPasso(); }
    };
    wrap.querySelector('#tourProx').onclick = function () {
      var total = passosTour().length;
      if (stepIdx < total - 1) { stepIdx++; renderPasso(); }
      else fecharTour(true, true);
    };

    keyFn = function (e) {
      if (!overlayEl) return;
      var total = passosTour().length;
      if (e.key === 'Escape') { e.preventDefault(); fecharTour(true, false); }
      else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (stepIdx < total - 1) { stepIdx++; renderPasso(); }
        else fecharTour(true, true);
      } else if (e.key === 'ArrowLeft' && stepIdx > 0) {
        e.preventDefault();
        stepIdx--; renderPasso();
      }
    };
    window.addEventListener('keydown', keyFn);

    scrollBound = function () { posicionarPasso(false); };
    resizeBound = function () { posicionarPasso(false); };
    window.addEventListener('scroll', scrollBound, true);
    window.addEventListener('resize', resizeBound);

    renderPasso();
    if (A.ativarFocoDialogo) trapOff = A.ativarFocoDialogo(wrap.querySelector('.tour-card'));
  }

  function aposRota() {
    if (!iniciarAposRota) return;
    var r = location.hash.replace(/^#\/?/, '').split('/')[0];
    if (r !== '' && r !== 'painel') return;
    iniciarAposRota = false;
    if (pendingStart) clearTimeout(pendingStart);
    pendingStart = setTimeout(function () {
      pendingStart = null;
      abrirOverlayTour();
    }, 40);
  }

  function iniciarTour() {
    if (!A.S || !A.S.perfil) return;
    var r = location.hash.replace(/^#\/?/, '').split('/')[0];
    if (r !== '' && r !== 'painel') {
      iniciarAposRota = true;
      if (A.fecharModal) A.fecharModal();
      A.go('/');
      return;
    }
    iniciarAposRota = false;
    if (A.fecharModal) A.fecharModal();
    abrirOverlayTour();
  }

  A.tutorial = {
    estado: estado,
    marcarMissaoAberta: marcarMissaoAberta,
    marcarHorario: marcarHorario,
    dispensarCard: dispensarCard,
    reabrirCard: reabrirCard,
    dispensarDicaMissao: dispensarDicaMissao,
    htmlPrimeirosPassos: htmlPrimeirosPassos,
    htmlDicaMissao: htmlDicaMissao,
    iniciarTour: iniciarTour,
    fecharTour: fecharTour,
    aposRota: aposRota
  };
})();
