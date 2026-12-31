/* Dopamina saudável: micro-sons (Web Audio API, 0 KB), conquistas reais e cards 4:5 pros Stories/WhatsApp */
(function () {
  'use strict';
  var E = window.MOTOR, A = window.APP;
  if (!E || !A) return;

  var SOM_KEY = 'promover_som';
  var audioCtx = null;

  function somAtivo() {
    try { return localStorage.getItem(SOM_KEY) !== '0'; } catch (e) { return true; }
  }

  function getCtx() {
    if (audioCtx) return audioCtx;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try { audioCtx = new Ctx(); } catch (e) { return null; }
    return audioCtx;
  }

  function tocarNotas(notas, passoMs, tipoOnda, ganhoMax) {
    if (!somAtivo()) return;
    var ctx = getCtx();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().catch(function () {});
      }
      var agora = ctx.currentTime;
      var dur = (passoMs || 80) / 1000;
      var gMax = ganhoMax || 0.085;
      notas.forEach(function (freq, i) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = tipoOnda || 'triangle';
        osc.frequency.setValueAtTime(freq, agora + i * dur);
        g.gain.setValueAtTime(0.0001, agora + i * dur);
        g.gain.linearRampToValueAtTime(gMax, agora + i * dur + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, agora + i * dur + dur + 0.16);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(agora + i * dur);
        osc.stop(agora + i * dur + dur + 0.18);
      });
    } catch (e) {}
  }

  function som(tipo) {
    if (tipo === 'acerto') return tocarNotas([523.25, 659.25], 75, 'triangle', 0.08);
    if (tipo === 'combo') return tocarNotas([523.25, 659.25, 783.99], 70, 'triangle', 0.09);
    if (tipo === 'revanche') return tocarNotas([587.33, 739.99, 880.0], 75, 'triangle', 0.09);
    if (tipo === 'conquista') return tocarNotas([523.25, 659.25, 783.99, 1046.5], 95, 'sine', 0.10);
  }

  function toggleSom() {
    var novo = !somAtivo();
    try { localStorage.setItem(SOM_KEY, novo ? '1' : '0'); } catch (e) {}
    var bt = document.getElementById('btnSom');
    if (bt) {
      bt.textContent = novo ? '🔊' : '🔇';
      bt.setAttribute('aria-label', novo ? 'Silenciar micro-sons de estudo' : 'Ativar micro-sons de estudo');
      bt.setAttribute('title', novo ? 'Micro-sons ativados (clique para silenciar)' : 'Micro-sons silenciados (clique para ativar)');
      bt.classList.toggle('on', novo);
    }
    if (novo) som('acerto');
    A.toast(novo ? '🔊 Micro-sons ativados' : '🔇 Micro-sons silenciados');
    return novo;
  }

  function garantirMotivacao(s) {
    if (!s.motivacao || typeof s.motivacao !== 'object') {
      s.motivacao = { errosVencidos: 0, revanches: 0, melhorSeq: 0, conquistas: [] };
    }
    if (!Array.isArray(s.motivacao.conquistas)) s.motivacao.conquistas = [];
    return s.motivacao;
  }

  /* Na 1ª abertura após a atualização, grava conquistas já batidas em silêncio para não disparar spam */
  function sincronizarSilencioso(s) {
    if (!s || !s.perfil || typeof E.conquistas !== 'function') return;
    var mot = garantirMotivacao(s);
    var seedKey = 'promover_mot_seed_' + E.getStorageKey();
    var jaSeeded = false;
    try { jaSeeded = localStorage.getItem(seedKey) === '1'; } catch (e) {}
    if (jaSeeded) return;
    var lista = E.conquistas(s);
    var mudou = false;
    lista.forEach(function (c) {
      if (c.ok && mot.conquistas.indexOf(c.id) < 0) {
        mot.conquistas.push(c.id);
        mudou = true;
      }
    });
    try { localStorage.setItem(seedKey, '1'); } catch (e) {}
    if (mudou && A.salvar) A.salvar();
  }

  function verificarConquistas(s) {
    if (!s || !s.perfil || typeof E.conquistas !== 'function') return [];
    var mot = garantirMotivacao(s);
    var lista = E.conquistas(s);
    var novas = [];
    lista.forEach(function (c) {
      if (c.ok && mot.conquistas.indexOf(c.id) < 0) {
        mot.conquistas.push(c.id);
        novas.push(c);
      }
    });
    if (novas.length) {
      som('conquista');
      if (A.confete) A.confete();
      A.toast('🏅 Nova conquista: ' + novas[0].titulo + (novas.length > 1 ? ' (+' + (novas.length - 1) + ')' : ''));
    }
    return novas;
  }

  function rrPath(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function quebrarLinhas(ctx, txt, maxW, maxLinhas) {
    var palavras = String(txt || '').split(/\s+/);
    var linhas = [], atual = '';
    for (var i = 0; i < palavras.length; i++) {
      var cand = atual ? (atual + ' ' + palavras[i]) : palavras[i];
      if (ctx.measureText(cand).width <= maxW) {
        atual = cand;
      } else {
        if (atual) linhas.push(atual);
        atual = palavras[i];
        if (maxLinhas && linhas.length >= maxLinhas - 1) break;
      }
    }
    if (atual) linhas.push(atual);
    if (maxLinhas && linhas.length > maxLinhas) linhas = linhas.slice(0, maxLinhas);
    return linhas;
  }

  function gerarCardDataUrl(opts) {
    opts = opts || {};
    var W = 1080, H = 1350;
    var canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');

    // Fundo azul-marinho profundo + gradiente suave
    var bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0D121C');
    bg.addColorStop(0.65, '#131D30');
    bg.addColorStop(1, '#090D15');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Brilho dourado sutil no canto superior direito
    var glow = ctx.createRadialGradient(890, 260, 20, 890, 260, 520);
    glow.addColorStop(0, 'rgba(255,210,63,0.20)');
    glow.addColorStop(1, 'rgba(255,210,63,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Grade de pontos discreta
    ctx.fillStyle = 'rgba(255,255,255,0.055)';
    for (var py = 36; py < H; py += 38) {
      for (var px = 36; px < W; px += 38) {
        ctx.beginPath();
        ctx.arc(px, py, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Marca editorial no topo ("Promover" com marca-texto #FFD23F + "ENEM")
    ctx.textBaseline = 'alphabetic';
    ctx.font = '800 44px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
    var wProm = ctx.measureText('Promover').width;
    ctx.fillStyle = '#FFD23F';
    ctx.fillRect(76, 108, wProm + 6, 20);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Promover', 78, 122);
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = '700 44px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
    ctx.fillText(' ENEM', 78 + wProm + 8, 122);

    // Badge amarela no topo direito
    var badgeTxt = String(opts.badge || 'CONQUISTA DESBLOQUEADA').toUpperCase();
    ctx.font = '800 21px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
    var bW = Math.min(480, ctx.measureText(badgeTxt).width + 48);
    rrPath(ctx, W - 78 - bW, 82, bW, 52, 26);
    ctx.fillStyle = '#FFD23F';
    ctx.fill();
    ctx.fillStyle = '#0D121C';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeTxt, W - 78 - bW / 2, 109);

    // Linha divisória superior
    ctx.fillStyle = 'rgba(255,210,63,0.75)';
    ctx.fillRect(78, 162, W - 156, 3);

    // Card central
    rrPath(ctx, 78, 224, W - 156, 820, 38);
    ctx.fillStyle = '#141E30';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#FFD23F';
    ctx.stroke();

    // Destaque circular/arredondado centralizado atrás do ícone
    ctx.fillStyle = '#FFD23F';
    rrPath(ctx, (W - 132) / 2, 276, 132, 132, 32);
    ctx.globalAlpha = 0.16;
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '74px "Segoe UI Emoji", "Apple Color Emoji", Arial, sans-serif';
    ctx.fillText(opts.ico || '🏆', W / 2, 342);

    // Nome do aluno
    var aluno = String(opts.aluno || '').trim();
    if (aluno) {
      ctx.font = '700 28px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = '#94A3B8';
      ctx.fillText(aluno.toUpperCase() + ' · NO RITMO DO ENEM', W / 2, 466);
    }

    // Destaque grande
    ctx.font = '800 72px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    var linhasDest = quebrarLinhas(ctx, opts.destaque || 'Evolução real!', W - 260, 2);
    var yDest = linhasDest.length > 1 ? 560 : 590;
    linhasDest.forEach(function (ln, idx) {
      ctx.fillText(ln, W / 2, yDest + idx * 86);
    });

    // Subtítulo
    ctx.font = '600 32px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = '#CBD5E1';
    var linhasSub = quebrarLinhas(ctx, opts.subtitulo || 'Estudando com estratégia e revisão automática', W - 260, 3);
    var ySub = yDest + linhasDest.length * 86 + 38;
    linhasSub.forEach(function (ln, idx) {
      ctx.fillText(ln, W / 2, ySub + idx * 44);
    });

    // Barra decorativa com as 5 cores fixas do ENEM
    var cores = ['#E4572E', '#E8A33D', '#2A9D8F', '#3D5A98', '#8E5BB5'];
    var sq = 22, gap = 14, totW = cores.length * sq + (cores.length - 1) * gap;
    var startX = (W - totW) / 2;
    cores.forEach(function (c, idx) {
      rrPath(ctx, startX + idx * (sq + gap), 908, sq, sq, 6);
      ctx.fillStyle = c;
      ctx.fill();
    });
    ctx.font = '700 22px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = '#FFD23F';
    ctx.fillText('Ciclo adaptativo guiado pela TRI', W / 2, 976);

    // Rodapé
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(78, 1170, W - 156, 2);
    ctx.textAlign = 'left';
    ctx.font = '700 24px "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText('PROMOVER ENEM', 78, 1228);
    ctx.textAlign = 'right';
    ctx.font = '700 26px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = '#FFD23F';
    ctx.fillText('promover-enem.pages.dev', W - 78, 1228);

    return canvas.toDataURL('image/png');
  }

  function dataUrlParaBlob(url) {
    var parts = url.split(',');
    var bin = atob(parts[1]);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: 'image/png' });
  }

  function abrirCard(opts) {
    opts = opts || {};
    var url;
    try { url = gerarCardDataUrl(opts); } catch (e) { return A.toast('Não foi possível gerar o card neste navegador.'); }
    var nomeArq = 'promover-enem-card-' + E.hoje() + '.png';
    var podeShare = false;
    try {
      var blobTeste = dataUrlParaBlob(url);
      var fTeste = new File([blobTeste], nomeArq, { type: 'image/png' });
      podeShare = !!(navigator.canShare && navigator.canShare({ files: [fTeste] }));
    } catch (e) { podeShare = false; }

    var box = A.modal(
      '<div class="olho">Card pros Stories / WhatsApp (4:5)</div>' +
      '<h2>Compartilhe sua conquista</h2>' +
      '<p class="mute" style="margin-top:-6px">Salve a imagem ou compartilhe direto no WhatsApp e Instagram.</p>' +
      '<div class="card-preview-wrap"><img class="card-preview-img" src="' + url + '" alt="Card de conquista Promover ENEM"></div>' +
      '<div class="acoes" style="justify-content:center">' +
      '<button type="button" class="btn" id="cardBaixar">⬇ Baixar PNG</button>' +
      (podeShare ? '<button type="button" class="btn zap" id="cardShare">📤 Compartilhar</button>' : '') +
      '<button type="button" class="btn sec2" id="cardFechar">Fechar</button></div>'
    );
    box.querySelector('#cardFechar').onclick = A.fecharModal;
    box.querySelector('#cardBaixar').onclick = function () {
      var a = document.createElement('a');
      a.href = url; a.download = nomeArq;
      document.body.appendChild(a); a.click();
      setTimeout(function () { a.remove(); }, 300);
      A.toast('✓ Card PNG baixado!');
    };
    var bSh = box.querySelector('#cardShare');
    if (bSh) {
      bSh.onclick = function () {
        try {
          var blob = dataUrlParaBlob(url);
          var file = new File([blob], nomeArq, { type: 'image/png' });
          navigator.share({ files: [file], title: 'Promover ENEM', text: (opts.destaque || 'Minha conquista no Promover ENEM!') + ' — promover-enem.pages.dev' }).catch(function () {});
        } catch (e) { A.toast('Use "Baixar PNG" para compartilhar.'); }
      };
    }
  }

  function abrirCardProgresso(s) {
    s = s || A.S;
    var st = E.stats(s);
    var c = E.constanciaSemana(s);
    var mot = garantirMotivacao(s);
    var prim = (s.perfil && s.perfil.nome) ? s.perfil.nome.split(' ')[0] : '';
    var vN = (s.ciclo && s.ciclo.volta && s.ciclo.volta.n) || 1;
    var destaque = c.sequencia >= 2 ? (c.sequencia + ' dias seguidos 🔥') : (st.feitas + ' missões concluídas!');
    var sub = 'Volta ' + vN + ' · ' + st.feitas + '/' + st.total + ' assuntos concluídos' + (mot.errosVencidos ? ' · ' + mot.errosVencidos + ' erros vencidos' : '');
    abrirCard({
      badge: 'MEU PROGRESSO',
      ico: c.sequencia >= 2 ? '🔥' : '🚀',
      aluno: prim,
      destaque: destaque,
      subtitulo: sub
    });
  }

  function abrirModalConquistas(s) {
    s = s || A.S;
    sincronizarSilencioso(s);
    var lista = E.conquistas(s);
    var desb = lista.filter(function (c) { return c.ok; }).length;
    var mot = garantirMotivacao(s);
    var c = E.constanciaSemana(s);
    var prim = (s.perfil && s.perfil.nome) ? s.perfil.nome.split(' ')[0] : '';
    var on = somAtivo();

    var grid = lista.map(function (it) {
      return '<div class="conq-card ' + (it.ok ? 'ok' : 'lock') + '">' +
        '<div class="conq-ico">' + it.ico + '</div>' +
        '<div class="conq-txt"><b>' + A.esc(it.titulo) + '</b><small>' + A.esc(it.desc) + '</small></div>' +
        (it.ok ? '<button type="button" class="btn peq sec2" data-card-id="' + it.id + '">📸 Card</button>' : '<span class="tag pulo">bloqueada</span>') +
        '</div>';
    }).join('');

    var devidosRev = (typeof E.stats === 'function') ? E.stats(s).devidos : 0;
    var statusHoje = c.estudouHoje ? '<b style="color:var(--verde)">✓ Hoje</b>' : '<span>⚡ Falta estudar hoje</span>';
    var btRevRap = (!c.estudouHoje && devidosRev > 0)
      ? '<div class="acoes" style="margin:0 0 10px"><button type="button" class="btn peq" id="conqRevRap">⚡ Revisão rápida (2 min)</button></div>'
      : '';

    var box = A.modal(
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">' +
      '<div><div class="olho">Conquistas reais · sem XP vazio</div><h2 style="margin-bottom:4px">' + desb + ' de ' + lista.length + ' desbloqueadas</h2></div>' +
      '<button type="button" class="btn peq sec2" id="conqSom">' + (on ? '🔊 Sons ligados' : '🔇 Sons silenciados') + '</button></div>' +
      '<p class="mute" style="margin-top:0">Ofensiva: <b>🔥 ' + c.sequencia + ' dia(s)</b> (melhor: ' + Math.max(c.sequencia, mot.melhorSeq || 0) + ') · 🛡️ ' + c.escudosSemana + ' folga(s)/sem · ' + statusHoje + '<br>Erros vencidos: <b>' + (mot.errosVencidos || 0) + '</b> · Revanches: <b>' + (mot.revanches || 0) + '</b></p>' +
      btRevRap +
      '<div class="conq-grid">' + grid + '</div>' +
      '<div class="acoes" style="justify-content:space-between;margin-top:16px">' +
      '<button type="button" class="btn" id="conqCardGeral">📸 Gerar card do meu progresso</button>' +
      '<button type="button" class="btn sec2" id="conqFechar">Fechar</button></div>'
    );

    box.querySelector('#conqFechar').onclick = A.fecharModal;
    var btRev = box.querySelector('#conqRevRap');
    if (btRev) btRev.onclick = function () { A.fecharModal(); A.go('/erros?rapida=1'); };
    box.querySelector('#conqCardGeral').onclick = function () { abrirCardProgresso(s); };
    box.querySelector('#conqSom').onclick = function () {
      var ativo = toggleSom();
      box.querySelector('#conqSom').textContent = ativo ? '🔊 Sons ligados' : '🔇 Sons silenciados';
    };
    Array.prototype.forEach.call(box.querySelectorAll('[data-card-id]'), function (bt) {
      bt.onclick = function () {
        var cid = bt.getAttribute('data-card-id');
        var item = lista.filter(function (x) { return x.id === cid; })[0];
        if (!item) return;
        abrirCard({
          badge: item.titulo.toUpperCase(),
          ico: item.ico,
          aluno: prim,
          destaque: item.valorCard,
          subtitulo: item.subCard
        });
      };
    });
  }

  function flutuar(texto, tipo) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var el = document.createElement('div');
    el.className = 'mot-float' + (tipo ? ' ' + tipo : '');
    el.setAttribute('aria-hidden', 'true');
    el.textContent = texto;
    document.body.appendChild(el);
    setTimeout(function () { if (el && el.parentNode) el.remove(); }, 1180);
  }

  var M = {
    somAtivo: somAtivo,
    som: som,
    toggleSom: toggleSom,
    flutuar: flutuar,
    sincronizarSilencioso: sincronizarSilencioso,
    verificarConquistas: verificarConquistas,
    gerarCardDataUrl: gerarCardDataUrl,
    abrirCard: abrirCard,
    abrirCardProgresso: abrirCardProgresso,
    abrirModalConquistas: abrirModalConquistas
  };
  window.MOTIVACAO = M;
  A.motivacao = M;
})();
