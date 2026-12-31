/* Player da missão e caderno de erros */
(function () {
  'use strict';
  var M = window.MAPA, E = window.MOTOR, A = window.APP;
  var ETAPAS = [['abertura', 'Abertura'], ['teoria', 'Teoria'], ['dica', 'Dica do Prof'], ['resolvidos', 'Resolvidos'], ['pegadinhas', 'Pegadinhas'], ['praticar', 'Praticar']];

  A.views.missao = function (id) {
    var x = E.assunto(id);
    if (!x) return A.go('/biblioteca');
    if (A.tutorial && A.tutorial.marcarMissaoAberta) A.tutorial.marcarMissaoAberta();
    var cor = E.area(x.m.area).cor;
    if (!x.a.pub) {
      var regNP = A.S.missoes[id], pend = E.pendente(A.S, id);
      A.shell('<div class="sec"><div class="card" style="--c:' + cor + '"><div class="olho">' + x.m.nome + ' · assunto ' + (x.i + 1) + '</div><h1>' + A.esc(x.a.nome) + '</h1>' +
        (regNP && regNP.feita ? '<p><span class="tag ok">✓ estudado por fora' + (regNP.fonte ? ' · ' + A.esc(regNP.fonte) : '') + ' · ' + E.br(regNP.data) + '</span></p>' : '') +
        '<p>A missão deste assunto entra no site na <b>etapa ' + (x.a.etapa || x.m.etapa) + '</b>. Você não precisa esperar: estude pelo seu livro, apostila, videoaula ou cursinho e marque aqui. O ciclo segue em frente.</p>' +
        '<p class="mute">Quando a missão for publicada, ela vai ter: abertura com quanto o assunto cai, teoria em cartões, Dica do Prof, exercícios resolvidos, as pegadinhas e pelo menos 5 questões do ENEM com gabarito comentado. Aí você pode praticar quando quiser.</p>' +
        '<div class="acoes">' + (pend ? '<button class="btn" id="fora">✓ Estudei por fora · marcar como concluído</button>' : '') + '<a class="btn sec2" href="#/biblioteca">Voltar à Biblioteca</a></div></div></div>', 'biblioteca');
      var bf = document.getElementById('fora');
      if (bf) bf.onclick = function () { A.estudeiFora(id, function () { A.views.missao(id); }); };
      return;
    }
    A.shell('<div class="vazio">Carregando a missão…</div>', '');
    A.carregarMissao(id).then(function (mis) { player(mis, x, cor); }).catch(function () {
      A.shell('<div class="sec card"><h2>Não consegui abrir esta missão</h2><p class="mute">Verifique a conexão e tente de novo.</p><a class="btn" href="#/">Voltar</a></div>', '');
    });
  };

  function player(mis, x, cor) {
    var inicio = Date.now(), atual = 0, vistos = {}, pratica = { i: 0, res: [], combo: 0 };
    var reg = A.S.missoes[mis.id];
    // veio de "Estudei por fora → Ir direto para as questões"
    var viaFora = A.abrirEm && A.abrirEm.id === mis.id ? A.abrirEm : null;
    A.abrirEm = null;
    if (viaFora) atual = ETAPAS.length - 1;

    function cabeca() {
      var orig = A.origemMissao || { href: '#/', label: '← Início' };
      return '<div class="m-topo" style="--c:' + cor + '"><div class="wrap"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px"><a href="' + A.esc(orig.href) + '" class="linkbtn">' + A.esc(orig.label) + '</a><span class="olho">' + x.m.nome + ' · ' + (x.i + 1 < 10 ? '0' : '') + (x.i + 1) + '</span></div><div class="passos">' +
        ETAPAS.map(function (e, i) { return '<button data-p="' + i + '" class="' + (i === atual ? 'on' : vistos[i] ? 'ok' : '') + '">' + (vistos[i] && i !== atual ? '✓ ' : '') + e[1] + '</button>'; }).join('') + '</div></div></div>';
    }
    function rodapeNav() {
      var ult = atual === ETAPAS.length - 1;
      return ult ? '' : '<div class="acoes" style="justify-content:space-between">' + (atual ? '<button class="btn sec2" data-n="-1">← ' + ETAPAS[atual - 1][1] + '</button>' : '<span></span>') + '<button class="btn" data-n="1">' + ETAPAS[atual + 1][1] + ' →</button></div>';
    }
    function corpo() {
      var k = ETAPAS[atual][0], h = '';
      if (k === 'abertura') {
        var ab = mis.abertura, tagReg = '';
        reg = A.S.missoes[mis.id];
        if (reg && reg.feita) tagReg = reg.total ? '<span class="tag ok">✓ já feita · 1ª tentativa ' + reg.primeira + '/' + reg.total + (reg.externo ? ' · estudou por fora' : '') + '</span>' : '<span class="tag ok">✓ estudado por fora' + (reg.fonte ? ' · ' + A.esc(reg.fonte) : '') + '</span> <span class="mute" style="font-size:.84rem">Que tal fazer as questões para conferir?</span>';
        var pend = E.pendente(A.S, mis.id);
        var domMis = E.dominioAssunto(A.S, mis.id);
        var tagDom = domMis === 3 ? ' <span class="tag dom-dif">🔴 Marcado como dificuldade</span>' : '';
        var bannerDom = (domMis === 1 && pend && x.a.pub && A.S.ciclo.adiantados.indexOf(mis.id) < 0)
          ? '<div class="dom-banner"><b>🟢 Você marcou que domina este assunto.</b> Quer ir direto para as questões ou provar com 2 questões para pular?' +
            '<div class="acoes"><button type="button" class="btn peq" data-a="ir-praticar">Ir direto para as questões →</button>' +
            '<button type="button" class="btn peq sec2" data-a="pular-dom">Provar com 2 questões</button></div></div>'
          : '';
        var dicaGuia = A.tutorial && A.tutorial.htmlDicaMissao ? A.tutorial.htmlDicaMissao() : '';
        h = dicaGuia + '<div class="m-cabeca"><div><div class="olho">Missão · cerca de ' + mis.minutos + ' min</div><h1>' + A.esc(mis.titulo) + '</h1><p class="mute">' + mis.gancho + '</p>' + tagReg + tagDom + bannerDom +
          (pend ? '<p style="margin:10px 0 0"><button class="linkbtn" data-a="externo">Já estudei por fora · marcar como concluído</button></p>' : '') + '</div>' + A.iconeArea(x.m.area) + '</div>' +
          '<div class="card"><span class="incid">📊 ' + ab.incidencia + '</span><h3>Por que cai</h3><p>' + ab.porque + '</p><h3 style="margin-top:16px">O que estudar primeiro</h3><ol class="lista-num">' + ab.estudar.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>' +
          (ab.formulas ? '<div class="formulas">' + ab.formulas.map(function (f) { return '<div><b>' + f[0] + '</b><span>' + f[1] + '</span></div>'; }).join('') + '</div>' : '') +
          (ab.napratica ? '<div class="exemplo" style="margin-top:16px"><b>Na prática.</b> ' + ab.napratica + '</div>' : '') + '</div>';
      } else if (k === 'teoria') {
        h = '<div class="sec">' + mis.teoria.map(function (t, i) {
          var imgs = [];
          if (t.imagem) imgs.push(t.imagem);
          if (Array.isArray(t.imagens)) imgs = imgs.concat(t.imagens);
          var imgHtml = imgs.map(function (im) { return A.renderImagem(im); }).join('');
          return '<div class="card teoria-card"><div class="olho">Teoria ' + (i + 1) + ' de ' + mis.teoria.length + '</div><h3>' + t.titulo + '</h3>' + t.html + imgHtml + '<div class="guarde">' + t.guarde + '</div></div>';
        }).join('') + '</div>';
      } else if (k === 'dica') {
        h = '<div class="sec card"><div class="olho">Dica do Prof</div><h2>Atalhos que resolvem rápido</h2>' + mis.dica.itens.map(function (d, i) { return '<div class="dica-item" data-n="0' + (i + 1) + '"><div><b>' + d[0] + '</b><br><span class="mute">' + d[1] + '</span></div></div>'; }).join('') +
          '<div class="mnemo"><b>“' + (mis.dica.mnemonico || '') + '”</b>' + (mis.dica.mnemonicoNota || '') + '</div></div>';
      } else if (k === 'resolvidos') {
        h = '<div class="sec">' + mis.resolvidos.map(function (r, i) { return '<div class="card"><div class="olho">Exercício resolvido ' + (i + 1) + ' · tente antes de ver</div><div id="rq' + i + '"></div><div id="rp' + i + '"></div></div>'; }).join('') + '</div>';
      } else if (k === 'pegadinhas') {
        h = '<div class="sec"><div class="olho">Onde a prova derruba</div><h2>As ' + mis.pegadinhas.length + ' confusões que custam ponto</h2>' + mis.pegadinhas.map(function (p, i) { return '<details class="peg"' + (i === 0 ? ' open' : '') + '><summary>' + p[0] + '</summary><div>' + p[1] + '</div></details>'; }).join('') +
          (mis.checagem ? '<div class="card"><h3>Checagem de 30 segundos antes de marcar</h3><ul class="check" style="padding:0;margin:0">' + mis.checagem.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul></div>' : '') + '</div>';
      } else if (k === 'praticar') {
        h = '<div class="sec"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div><div class="olho">Hora de praticar · sem consulta<span class="so-teclado"> · teclas A–E + Enter</span></div><h2 style="margin-bottom:4px">' + mis.praticar.length + (mis.rotuloPratica || (mis.materia === 'red' ? ' exercícios de diagnóstico' : ' questões do ENEM')) + '</h2></div><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span class="combo-live" id="qCombo" style="display:none"></span><span class="timer-q" id="qTimer">⏱ 00:00 · meta 3:00</span></div></div>' + (mis.avisoPratica ? '<p class="mute">' + mis.avisoPratica + '</p>' : '') + '<div class="placar" id="placar">' + mis.praticar.map(function () { return '<i></i>'; }).join('') + '</div><div class="card" style="margin-top:14px"><div id="pq"></div><div id="pn"></div></div></div>';
      }
      return h;
    }
    function render() {
      vistos[atual] = true;
      A.shell(cabeca() + '<div class="etapa" style="--c:' + cor + '">' + corpo() + rodapeNav() + '</div>', '');
      var root = A.app();
      root.onclick = function (e) {
        var fd = e.target.closest('[data-a=fechar-dica-missao]');
        if (fd) {
          if (A.tutorial && A.tutorial.dispensarDicaMissao) A.tutorial.dispensarDicaMissao();
          var elDica = document.getElementById('dicaMissaoGuia');
          if (elDica) elDica.remove();
          return;
        }
        var ex = e.target.closest('[data-a=externo]'); if (ex) { return A.estudeiFora(mis.id, function () { atual = 0; render(); }); }
        var irPr = e.target.closest('[data-a=ir-praticar]'); if (irPr) { atual = ETAPAS.length - 1; return render(); }
        var pulDom = e.target.closest('[data-a=pular-dom]');
        if (pulDom && A.testePulo) {
          return A.testePulo(mis.id, function (pulado) { if (pulado) A.go('/ciclo'); else render(); });
        }
        var p = e.target.closest('[data-p]');
        if (p) {
          var destino = +p.getAttribute('data-p');
          if (destino === atual) return;
          var msg = A.guardaSaida ? A.guardaSaida() : null;
          if (msg) {
            return A.confirmar({
              olho: 'Sair da prática?',
              titulo: 'Você tem questões em andamento',
              texto: msg,
              labelOk: 'Trocar de etapa',
              labelCancelar: 'Continuar respondendo',
              onConfirmar: function () { A.guardaSaida = null; pararTimer(); atual = destino; render(); }
            });
          }
          atual = destino; return render();
        }
        var n = e.target.closest('[data-n]'); if (n) { atual += +n.getAttribute('data-n'); return render(); }
      };
      if (ETAPAS[atual][0] === 'resolvidos') mis.resolvidos.forEach(function (r, i) { resolvido(r, i); });
      if (ETAPAS[atual][0] === 'praticar') {
        pratica = { i: 0, res: [], combo: 0 };
        A.guardaSaida = function () {
          var resp = pratica ? pratica.res.filter(function (v) { return v !== undefined; }).length : 0;
          return (resp > 0 && pratica.i < mis.praticar.length)
            ? 'Você respondeu ' + resp + ' de ' + mis.praticar.length + ' questões desta missão. Sair agora descarta esta tentativa.'
            : null;
        };
        questaoPratica();
      } else {
        A.guardaSaida = null;
      }
    }
    function resolvido(r, i) {
      var pbox = document.getElementById('rp' + i);
      A.questao(document.getElementById('rq' + i), r.questao, { semComentario: true, semTeclado: true }, function (ok) {
        var k = 0;
        pbox.innerHTML = '<div class="feedback ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '✓ Acertou! Confira se o seu caminho foi o mesmo.' : '✕ A resposta é ' + r.questao.correta + '. Veja o caminho passo a passo.') + '</b></div><div class="passos-res"></div><div class="acoes"><button class="btn sec2 maisp">Ver o 1º passo</button></div>';
        var lista = pbox.querySelector('.passos-res'), bt = pbox.querySelector('.maisp');
        bt.onclick = function () {
          lista.insertAdjacentHTML('beforeend', '<div class="passo"><b>' + (k + 1) + '</b><div>' + r.passos[k] + '</div></div>');
          k++;
          if (k >= r.passos.length) { bt.parentNode.outerHTML = r.atalho ? '<div class="atalho">' + r.atalho + '</div>' : ''; }
          else bt.textContent = 'Próximo passo (' + (k + 1) + ' de ' + r.passos.length + ')';
        };
      });
    }
    var timerId = null, segQuestao = 0;
    function pararTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
    function iniciarTimer() {
      pararTimer();
      var seg = 0, el = document.getElementById('qTimer');
      segQuestao = 0;
      if (!el) return;
      el.className = 'timer-q';
      el.textContent = '⏱ 00:00 · meta 3:00';
      timerId = setInterval(function () {
        if (!el.isConnected) return pararTimer();
        seg++; segQuestao = seg;
        var m = Math.floor(seg / 60), sc = seg % 60;
        el.textContent = '⏱ ' + (m < 10 ? '0' : '') + m + ':' + (sc < 10 ? '0' : '') + sc + ' · meta 3:00';
        el.className = 'timer-q' + (seg >= 240 ? ' over' : seg >= 180 ? ' warn' : '');
      }, 1000);
    }
    function rolarParaQuestao() {
      var alvo = document.getElementById('placar') || document.getElementById('pq');
      if (!alvo) return window.scrollTo({ top: 0, behavior: 'smooth' });
      var topo = document.querySelector('.topo'), mTopo = document.querySelector('.m-topo');
      var off = (topo ? topo.getBoundingClientRect().height : 0) + (mTopo ? mTopo.getBoundingClientRect().height : 0) + 12;
      var y = Math.max(0, alvo.getBoundingClientRect().top + window.pageYOffset - off);
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
    function questaoPratica() {
      var qs = mis.praticar, i = pratica.i;
      var marcas = document.querySelectorAll('#placar i');
      iniciarTimer();
      A.questao(document.getElementById('pq'), qs[i], { rotulo: 'Questão ' + (i + 1) + ' de ' + qs.length, semSomAuto: true }, function (ok) {
        pararTimer();
        pratica.res[i] = ok; marcas[i].className = ok ? 'ok' : 'no';
        var revRes = null, motPillHtml = '';
        if (!ok) {
          pratica.combo = 0;
          E.addErro(A.S, mis.id, i);
        } else {
          if (segQuestao >= 10) pratica.combo = (pratica.combo || 0) + 1;
          else pratica.combo = 0;
          if (A.S.erros[mis.id + ':' + i]) revRes = E.revisar(A.S, mis.id + ':' + i, true);
          if (revRes && revRes.venceu) {
            if (A.motivacao) { A.motivacao.som('conquista'); A.motivacao.flutuar('🏆 Erro vencido!', 'venceu'); }
            A.confete();
            motPillHtml = '<div class="revanche-banner venceu">🏆 <b>Erro vencido! (4/4)</b> — Saiu do seu Caderno de Erros!</div>';
          } else if (revRes) {
            if (A.motivacao) { A.motivacao.som('revanche'); A.motivacao.flutuar('⚔️ Revanche!', 'revanche'); }
            motPillHtml = '<div class="revanche-banner">⚔️ <b>Revanche no Caderno!</b> Estágio ' + revRes.estagio + '/' + revRes.totalEstagios + ' · volta em ' + revRes.proxDias + ' dias</div>';
          } else if (pratica.combo >= 3) {
            if (A.motivacao) { A.motivacao.som('combo'); A.motivacao.flutuar('🔥 Combo ×' + pratica.combo + '!', 'combo'); }
            motPillHtml = '<div class="mot-pill">🔥 <b>Combo ×' + pratica.combo + '!</b> Foco real nas questões</div>';
          } else {
            if (A.motivacao) { A.motivacao.som('acerto'); A.motivacao.flutuar('+1 Acerto ✓', 'acerto'); }
          }
        }
        var elCombo = document.getElementById('qCombo');
        if (elCombo) {
          if (pratica.combo >= 3) { elCombo.style.display = ''; elCombo.textContent = '🔥 COMBO ×' + pratica.combo + '!'; elCombo.className = 'combo-live hot'; }
          else if (pratica.combo === 2) { elCombo.style.display = ''; elCombo.textContent = '🔥 2 seguidas · +1 pro Combo!'; elCombo.className = 'combo-live'; }
          else if (pratica.combo === 1) { elCombo.style.display = ''; elCombo.textContent = '🔥 1 seguida'; elCombo.className = 'combo-live'; }
          else { elCombo.style.display = 'none'; }
        }
        A.salvar();
        var ult = i + 1 >= qs.length;
        var motivoHtml = !ok ? (
          '<div class="motivos" id="motivoBox"><div class="olho">Por que você errou esta questão? (opcional · ajuda a calibrar suas revisões)</div>' +
          '<div class="acoes">' + Object.keys(E.MOTIVOS).map(function (k) {
            return '<button type="button" class="motivo-btn" data-mt="' + k + '">' + E.MOTIVOS[k] + '</button>';
          }).join('') + '</div></div>'
        ) : '';
        document.getElementById('pn').innerHTML = motPillHtml + motivoHtml + '<div class="acoes"><button class="btn" id="pnx">' + (ult ? 'Ver resultado →' : 'Próxima questão →') + '</button></div>';
        if (!ok) {
          Array.prototype.forEach.call(document.querySelectorAll('#motivoBox [data-mt]'), function (b) {
            b.onclick = function () {
              var mt = b.getAttribute('data-mt');
              E.motivoErro(A.S, mis.id, i, mt); A.salvar();
              Array.prototype.forEach.call(document.querySelectorAll('#motivoBox [data-mt]'), function (x) { x.classList.toggle('sel', x === b); });
              A.toast('Causa registrada: ' + E.MOTIVOS[mt]);
            };
          });
        }
        var btnPnx = document.getElementById('pnx');
        btnPnx.onclick = function () { if (ult) resultado(); else { pratica.i++; document.getElementById('pn').innerHTML = ''; questaoPratica(); rolarParaQuestao(); } };
        if (A.teclaAvancar) A.teclaAvancar(btnPnx);
      });
    }
    function resultado() {
      A.guardaSaida = null;
      var tot = mis.praticar.length, ac = pratica.res.filter(Boolean).length, pct = Math.round(100 * ac / tot);
      var min = Math.max(1, Math.round((Date.now() - inicio) / 60000));
      var voltaAntes = (A.S.ciclo.volta && A.S.ciclo.volta.n) || 1;
      var domUp = E.concluirMissao(A.S, mis.id, ac, tot, min);
      var voltaFechou = !!(A.S.ciclo.volta && A.S.ciclo.volta.n > voltaAntes);
      if (viaFora) { var rf = A.S.missoes[mis.id]; rf.externo = true; if (viaFora.fonte) rf.fonte = viaFora.fonte.slice(0, 40); viaFora = null; }
      var novasConq = A.motivacao ? A.motivacao.verificarConquistas(A.S) : [];
      A.salvar({ imediato: true });
      var r = A.S.missoes[mis.id], prox = E.proximo(A.S);
      var msg = pct === 100 ? 'Gabaritou! Esse assunto está dominado.' : pct >= 75 ? 'Muito bem. O erro foi para o caderno e volta daqui a 3 dias.' : pct >= 50 ? 'Bom começo. Releia as pegadinhas: as questões erradas voltam em 3 dias.' : 'Este assunto pede mais uma rodada. As erradas voltam em 3 dias, e você pode marcar "Reestudar" na Biblioteca.';
      var domUpHtml = domUp ? '<p style="margin:8px 0"><span class="tag ok">↑ Domínio atualizado: ' + E.DOMINIO[domUp.domAnterior] + ' → ' + E.DOMINIO[domUp.domNovo] + '</span></p>' : '';
      var voltaHtml = voltaFechou ? '<div class="volta-banner">🎉 <b>Volta ' + voltaAntes + ' concluída!</b> Você fechou todos os blocos da semana — a Volta ' + A.S.ciclo.volta.n + ' já começou.</div>' : '';
      var C = 2 * Math.PI * 52;
      var proxBt = prox ? (function () { var ro = E.rotulo(prox); var href = prox === 'rev' ? '#/erros' : prox === 'red-livre' ? '#/redacao' : '#/missao/' + prox; return '<a class="btn" href="' + href + '">Próximo bloco: ' + A.esc(ro.materia) + ' →</a>'; })() : '';
      A.shell('<div class="sec resultado" style="--c:' + cor + '"><div class="card"><div class="olho">Missão concluída · ' + min + ' min</div>' +
        voltaHtml +
        '<svg class="anel" viewBox="0 0 120 120"><circle class="anel-trilha" cx="60" cy="60" r="52" fill="none" stroke-width="12"/><circle id="anelp" cx="60" cy="60" r="52" fill="none" stroke="' + cor + '" stroke-width="12" stroke-linecap="round" transform="rotate(-90 60 60)" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + C.toFixed(1) + '"/><text class="anel-txt" x="60" y="68" text-anchor="middle" font-size="26" font-weight="800" font-family="sans-serif">' + ac + '/' + tot + '</text></svg>' +
        '<div class="grande">' + pct + '%</div><p>' + msg + '</p>' + domUpHtml + (r.tent > 1 ? '<p class="mute">1ª tentativa: ' + r.primeira + '/' + tot + ' · melhor: ' + r.melhor + '/' + tot + '. O professor vê as duas.</p>' : '') +
        '<div class="acoes" style="justify-content:center">' + proxBt + '<button class="btn sec2" id="cardRes">📸 Card pro Stories</button><button class="btn sec2" id="refazer">Refazer questões</button><a class="btn sec2" href="#/">Voltar ao início</a></div></div></div>', '');
      setTimeout(function () { var c = document.getElementById('anelp'); if (c) c.style.strokeDashoffset = (C * (1 - ac / tot)).toFixed(1); }, 60);
      if (voltaFechou || (!novasConq.length && pct >= 75)) {
        A.confete();
        if (A.motivacao) A.motivacao.som('conquista');
      }
      var btnCard = document.getElementById('cardRes');
      if (btnCard && A.motivacao) {
        btnCard.onclick = function () {
          var prim = (A.S.perfil && A.S.perfil.nome) ? A.S.perfil.nome.split(' ')[0] : '';
          A.motivacao.abrirCard(voltaFechou ? {
            badge: 'VOLTA CONCLUÍDA',
            ico: '🎉',
            aluno: prim,
            destaque: 'Volta ' + voltaAntes + ' fechada!',
            subtitulo: 'Todos os blocos da semana concluídos no ciclo adaptativo'
          } : {
            badge: 'MISSÃO CONCLUÍDA',
            ico: pct === 100 ? '🏆' : '🚀',
            aluno: prim,
            destaque: ac + '/' + tot + ' (' + pct + '%)',
            subtitulo: x.m.nome + ' · ' + mis.titulo
          });
        };
      }
      document.getElementById('refazer').onclick = function () { inicio = Date.now(); atual = ETAPAS.length - 1; vistos = {}; render(); };
      if (A.S.ciclo.volta && E.voltaCompleta(A.S.ciclo.volta)) E.garantirVolta(A.S);
    }
    render();
  }

  /* ---------- caderno de erros ---------- */
  A.views.erros = function (opts) {
    var s = A.S, dev = E.errosDevidos(s), todas = Object.keys(s.erros);
    if (opts && opts.rapida && dev.length) return revisao(dev.slice(0, 2), { rapida: true });
    var mot = s.motivacao || { errosVencidos: 0, revanches: 0 };
    var kpiRevanche = ((mot.errosVencidos || 0) > 0 || (mot.revanches || 0) > 0)
      ? '<div class="card mot-strip sec"><div class="mot-stat"><span>🏆 <b>' + (mot.errosVencidos || 0) + '</b> erro(s) vencido(s) (4/4)</span><span>⚔️ <b>' + (mot.revanches || 0) + '</b> revanche(s) acertada(s)</span></div></div>'
      : '';
    var futuras = todas.filter(function (k) { return dev.indexOf(k) < 0; }).sort(function (a, b) { return s.erros[a].prox.localeCompare(s.erros[b].prox); });
    var revFeita = s.ciclo.volta && s.ciclo.volta.feitos.indexOf('rev') >= 0;
    var lista = futuras.slice(0, 10).map(function (k) {
      var e = s.erros[k];
      var tagMt = e.mt && E.MOTIVOS[e.mt] ? ' <span class="tag">' + E.MOTIVOS[e.mt] + '</span>' : '';
      if (e.m === 'diag') {
        var dq = E.questaoDiag(e.q);
        if (!dq) return '';
        var rd = E.rotuloDiag(dq);
        return '<div class="assunto"><span class="n">' + E.br(e.prox).slice(0, 5) + '</span><span class="t" style="color:' + rd.cor + '">' + A.esc(rd.materia) + ' <span style="color:var(--tinta)">· Diagnóstico · ' + A.esc(rd.titulo) + '</span>' + tagMt + '</span><span class="tag">' + ((e.est || 0) + 1) + 'ª revisão</span></div>';
      }
      var r = E.rotulo(e.m);
      return '<div class="assunto"><span class="n">' + E.br(e.prox).slice(0, 5) + '</span><span class="t" style="color:' + r.cor + '">' + r.materia + ' <span style="color:var(--tinta)">· ' + A.esc(r.titulo) + ' · questão ' + (e.q + 1) + '</span>' + tagMt + '</span><span class="tag">' + ((e.est || 0) + 1) + 'ª revisão</span></div>';
    }).filter(Boolean).join('');

    var motCausas = s.motivos || {};
    var totMot = Object.keys(E.MOTIVOS).reduce(function (p, k) { return p + (motCausas[k] || 0); }, 0);
    var coresMot = { conteudo: '#3D5A98', interpretacao: '#E4572E', desatencao: '#E8A33D', tempo: '#8E5BB5' };
    var cardMotivos = totMot ? (
      '<div class="card sec"><h3>Diagnóstico: por que você tem errado?</h3><p class="mute" style="font-size:.82rem;margin-top:-6px">Baseado nas ' + totMot + ' causas marcadas durante a prática.</p>' +
      Object.keys(E.MOTIVOS).map(function (k) {
        var n = motCausas[k] || 0, pct = Math.round(100 * n / totMot);
        return '<div class="area-linha motivo-linha"><b>' + E.MOTIVOS[k] + '</b><div class="barra" style="--c:' + coresMot[k] + '"><i style="width:' + pct + '%"></i></div><span>' + pct + '% (' + n + ')</span></div>';
      }).join('') + '</div>'
    ) : '';

    var acoesErr = dev.length
      ? '<button class="btn" id="comecar">Começar revisão →</button>' + (dev.length >= 3 ? '<button class="btn sec2" id="comecarRapida">⚡ Revisão rápida (2 questões · 2 min)</button>' : '')
      : (!revFeita ? '<button class="btn" id="marcar">Marcar a revisão da volta como feita</button>' : '<span class="tag ok">✓ revisão desta volta feita</span>');
    A.shell('<div class="sec"><div class="olho">Caderno de erros · Modo Revanche</div><h1>' + (dev.length ? dev.length + ' questões para revisar hoje' : 'Nada vencido hoje ✨') + '</h1><p class="mute">Erre aqui, não no ENEM: cada questão volta <b>3 dias</b> depois. Cada acerto avança a revanche (<b>7</b> → <b>21</b> → <b>45 dias</b>). Acertou 4/4, ela é vencida e sai do caderno!</p>' +
      '<div class="acoes">' + acoesErr + '</div></div>' +
      kpiRevanche +
      cardMotivos +
      (dev.length ? '' : '<div class="card"><h3>Sem questões vencidas?</h3><p class="mute">Use o bloco de revisão para reler a Dica do Prof e as pegadinhas das missões que você já fez. Dez minutos bastam.</p></div>') +
      '<div class="card"><h3>Próximas revisões (' + futuras.length + ')</h3>' + (lista || '<p class="mute">Nenhuma questão agendada.</p>') + '</div>', 'erros');
    var c = document.getElementById('comecar'); if (c) c.onclick = function () { revisao(dev); };
    var cr = document.getElementById('comecarRapida'); if (cr) cr.onclick = function () { revisao(dev.slice(0, 2), { rapida: true }); };
    var mk = document.getElementById('marcar'); if (mk) mk.onclick = function () { E.marcarFeito(s, 'rev'); E.registrarEstudo(s); E.garantirVolta(s); A.salvar(); A.toast('Revisão marcada como feita'); A.views.erros(); };
  };
  function revisao(chaves, opts) {
    var s = A.S, ids = {}, i = 0, ac = 0, vencidosSessao = 0;
    chaves.forEach(function (k) { var e = s.erros[k]; if (e && e.m && e.m !== 'diag') ids[e.m] = 1; });
    // uma missão que falhar ao carregar não derruba a revisão das outras
    Promise.all(Object.keys(ids).map(function (id) { return A.carregarMissao(id).catch(function () { return null; }); })).then(function () {
      // só fica o que ainda existe: questão apagada ou missão que não abriu sai da lista
      var perdidas = 0;
      chaves = chaves.filter(function (k) {
        var e = s.erros[k];
        if (!e) return false;
        if (e.m === 'diag') {
          var dq = E.questaoDiag(e.q);
          if (!dq) { delete s.erros[k]; perdidas++; return false; }
          return true;
        }
        var mis = window.MISSOES[e.m];
        var ok = !!(mis && mis.praticar && mis.praticar[e.q]);
        if (mis && !ok) { delete s.erros[k]; perdidas++; } // a questão não existe mais na missão
        return ok;
      });
      if (perdidas) A.salvar();
      if (!chaves.length) {
        A.toast('Não consegui carregar as questões. Verifique a internet e tente de novo.');
        return A.views.erros();
      }
      function tela() {
        if (i >= chaves.length) return fim();
        A.modoFoco = true;
        var e = s.erros[chaves[i]], q, r, subTitulo;
        if (e.m === 'diag') {
          q = E.questaoDiag(e.q);
          r = E.rotuloDiag(q);
          subTitulo = 'Diagnóstico · ' + r.titulo;
        } else {
          var mis = window.MISSOES[e.m];
          q = mis.praticar[e.q];
          r = E.rotulo(e.m);
          subTitulo = r.titulo;
        }
        A.shell('<div class="sec" style="--c:' + r.cor + '"><div class="olho">' + (opts && opts.rapida ? 'Revisão rápida · ' : 'Revanche · ') + (i + 1) + ' de ' + chaves.length + ' · ' + A.esc(r.materia) + '</div><div class="card" style="margin-top:12px"><div id="rq"></div><div id="rn"></div></div></div>', 'erros');
        A.questao(document.getElementById('rq'), q, { rotulo: subTitulo, semSomAuto: true }, function (ok) {
          var resRev = E.revisar(s, chaves[i], ok);
          var bannerHtml = '';
          if (ok) {
            ac++;
            if (resRev && resRev.venceu) {
              vencidosSessao++;
              if (A.motivacao) { A.motivacao.som('conquista'); A.motivacao.flutuar('🏆 Erro vencido!', 'venceu'); }
              A.confete();
              bannerHtml = '<div class="revanche-banner venceu">🏆 <b>ERRO VENCIDO! (4/4)</b> — Esta questão saiu do seu Caderno de Erros!</div>';
            } else if (resRev) {
              if (A.motivacao) { A.motivacao.som('revanche'); A.motivacao.flutuar('⚔️ Revanche!', 'revanche'); }
              bannerHtml = '<div class="revanche-banner">⚔️ <b>Revanche!</b> Estágio ' + resRev.estagio + '/' + resRev.totalEstagios + ' · volta só em ' + resRev.proxDias + ' dias</div>';
            }
          }
          A.salvar();
          document.getElementById('rn').innerHTML = bannerHtml + '<div class="acoes"><button class="btn" id="rnx">' + (i + 1 < chaves.length ? 'Próxima →' : 'Concluir') + '</button></div>';
          var btnRnx = document.getElementById('rnx');
          btnRnx.onclick = function () { i++; tela(); };
          if (A.teclaAvancar) A.teclaAvancar(btnRnx);
        });
      }
      function fim() {
        A.modoFoco = false;
        E.registrarEstudo(s);
        var restamDev = E.errosDevidos(s).length;
        if (!(opts && opts.rapida && restamDev > 0)) E.marcarFeito(s, 'rev');
        E.garantirVolta(s);
        if (A.motivacao) A.motivacao.verificarConquistas(s);
        A.salvar({ imediato: true });
        var extraTxt = vencidosSessao ? (' 🏆 <b>' + vencidosSessao + ' erro(s) vencido(s) de vez!</b>') : '';
        var avisoRap = (opts && opts.rapida && restamDev > 0) ? '<p class="mute">Sua ofensiva de hoje já está garantida! Ainda restam ' + restamDev + ' questão(ões) para revisar quando quiser.</p>' : '';
        A.shell('<div class="sec resultado"><div class="card"><div class="olho">' + (opts && opts.rapida ? 'Revisão rápida concluída' : 'Revanche concluída') + '</div><div class="grande">' + ac + '/' + chaves.length + '</div><p>As certas avançam no caderno; as erradas voltam em 3 dias.' + extraTxt + '</p>' + avisoRap + '<div class="acoes" style="justify-content:center">' + (ac > 0 ? '<button class="btn sec2" id="cardRev">📸 Card de Revanche</button>' : '') + (restamDev > 0 ? '<a class="btn sec2" href="#/erros">Ver restantes (' + restamDev + ')</a>' : '') + '<a class="btn" href="#/">Voltar ao início</a></div></div></div>', 'erros');
        if (ac === chaves.length && !vencidosSessao) {
          A.confete();
          if (A.motivacao) A.motivacao.som('conquista');
        }
        var bCr = document.getElementById('cardRev');
        if (bCr && A.motivacao) {
          bCr.onclick = function () {
            var prim = (s.perfil && s.perfil.nome) ? s.perfil.nome.split(' ')[0] : '';
            A.motivacao.abrirCard({
              badge: 'MODO REVANCHE',
              ico: vencidosSessao ? '🏆' : '⚔️',
              aluno: prim,
              destaque: vencidosSessao ? (vencidosSessao + (vencidosSessao === 1 ? ' erro vencido!' : ' erros vencidos!')) : (ac + '/' + chaves.length + ' na revanche!'),
              subtitulo: 'Erre aqui, não no ENEM · revisão espaçada concluída'
            });
          };
        }
      }
      tela();
    }).catch(function () { A.toast('Não consegui carregar as questões.'); });
  }
})();
