/* Camada de autenticação e sincronização local-first com Supabase (nuvem).
   Ativa automaticamente somente quando window.PROMOVER_CLOUD_CONFIG.url e .anonKey estiverem preenchidas.
   Compatível com index.html (aluno) e professor.html (mentor), em todos os 7 temas (incluindo All Black). */
(function () {
  'use strict';

  var cfg = window.PROMOVER_CLOUD_CONFIG || {};
  var URL_CFG = String(cfg.url || '').trim().replace(/\/+$/, '');
  var KEY_CFG = String(cfg.anonKey || '').trim();
  var ATIVO = !!(URL_CFG && KEY_CFG && window.SUPABASE_LITE && typeof window.SUPABASE_LITE.createClient === 'function');
  var client = ATIVO ? window.SUPABASE_LITE.createClient(URL_CFG, KEY_CFG) : null;

  var E = window.MOTOR;
  var M = window.MAPA;

  var sessaoAtual = null;
  var perfilAtual = null;
  var syncMeta = { versao: 0, hash: '', dirty: false, lastSyncAt: null };
  var statusSync = ATIVO ? 'idle' : 'local'; // 'local' | 'idle' | 'pending' | 'syncing' | 'synced' | 'offline' | 'error' | 'conflict'
  var debounceTimer = null;
  var syncing = false;
  var syncNovamente = false;
  var conflitoAberto = false;
  var modoVisitanteAtivo = false;
  var appCallback = null;
  var listenersLigados = false;

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function chaveSync(uid) { return 'promover_sync_u_' + uid; }
  function chavePerfil(uid) { return 'promover_perfil_u_' + uid; }
  function chaveDados(uid) { return 'promover_enem_u_' + uid; }

  function lerJson(k, def) {
    try {
      var raw = localStorage.getItem(k);
      if (!raw) return def;
      return JSON.parse(raw);
    } catch (e) { return def; }
  }

  function salvarJson(k, v) {
    try {
      if (v == null) localStorage.removeItem(k);
      else localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  }

  function lerMeta(uid) {
    var d = lerJson(chaveSync(uid), null);
    return {
      versao: d && typeof d.versao === 'number' ? d.versao : 0,
      hash: (d && typeof d.hash === 'string') ? d.hash : '',
      dirty: !!(d && d.dirty),
      lastSyncAt: (d && d.lastSyncAt) || null
    };
  }

  function salvarMeta() {
    if (sessaoAtual && sessaoAtual.user) salvarJson(chaveSync(sessaoAtual.user.id), syncMeta);
  }

  function acessoValido(p) {
    if (!p || p.status_acesso !== 'ativo') return false;
    if (p.acesso_ate) {
      var ts = Date.parse(p.acesso_ate);
      if (isFinite(ts) && ts < Date.now()) return false;
    }
    return true;
  }

  function fmtDataHora(iso) {
    if (!iso) return 'nunca';
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '—';
      return d.toLocaleDateString('pt-BR') + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return '—'; }
  }

  function fmtDataCurta(iso) {
    if (!iso) return 'sem validade definida';
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '—';
      return d.toLocaleDateString('pt-BR');
    } catch (e) { return '—'; }
  }

  function normalizarWhats(raw) {
    var d = String(raw || '').replace(/\D/g, '');
    if (d.length < 10 || d.length > 13) return '';
    return (d.length === 10 || d.length === 11) ? ('55' + d) : d;
  }

  function ehOrigemTeste(o) { return o === 'teste_7d' || o === 'teste_3d'; }
  function diasOrigemTeste(o) { return o === 'teste_3d' ? 3 : 7; }

  function mascararWhats(raw) {
    var d = String(raw || '').replace(/\D/g, '');
    if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2);
    d = d.slice(0, 11);
    if (!d.length) return '';
    if (d.length <= 2) return '(' + d;
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }

  function whatsappUrl(msg) {
    if (E && typeof E.whatsapp === 'function') return E.whatsapp(msg);
    var num = (M && M.whatsapp) || '';
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg);
  }

  function iconeSync() {
    if (statusSync === 'syncing' || statusSync === 'pending') return '⏳';
    if (statusSync === 'offline') return '📴';
    if (statusSync === 'error' || statusSync === 'conflict') return '⚠️';
    return '☁️';
  }

  function textoSync() {
    if (modoVisitanteAtivo) return 'Modo local (sem conta)';
    if (statusSync === 'syncing') return 'Sincronizando…';
    if (statusSync === 'pending') return 'Salvando na nuvem…';
    if (statusSync === 'offline') return 'Offline · salvo neste aparelho';
    if (statusSync === 'conflict') return 'Conflito entre aparelhos';
    if (statusSync === 'error') return 'Erro ao sincronizar · salvo local';
    if (statusSync === 'synced') return 'Salvo na nuvem (' + fmtDataHora(syncMeta.lastSyncAt) + ')';
    return 'Nuvem conectada';
  }

  function atualizarBadgeTopo() {
    var b = document.getElementById('btnConta');
    if (b) {
      b.textContent = iconeSync();
      b.title = textoSync() + ' · Clique para ver sua conta';
      b.setAttribute('aria-label', textoSync());
      b.classList.toggle('sync-warn', statusSync === 'offline' || statusSync === 'error' || statusSync === 'conflict');
      b.classList.toggle('sync-busy', statusSync === 'syncing' || statusSync === 'pending');
    }
    var bm = document.getElementById('btnContaMob');
    if (bm) {
      bm.setAttribute('aria-label', textoSync());
      var dot = bm.querySelector('i');
      if (dot) dot.className = (statusSync === 'offline' || statusSync === 'error' || statusSync === 'conflict') ? 'on-warn' : 'on-verde';
    }
  }

  function setStatus(st) {
    statusSync = st;
    atualizarBadgeTopo();
  }

  function ligarListenersRede() {
    if (listenersLigados || typeof window === 'undefined') return;
    listenersLigados = true;
    window.addEventListener('online', function () {
      if (ATIVO && sessaoAtual && perfilAtual && acessoValido(perfilAtual) && syncMeta.dirty) {
        sincronizarAgora({ silencioso: true });
      }
    });
    window.addEventListener('offline', function () {
      if (ATIVO && sessaoAtual && !modoVisitanteAtivo) setStatus('offline');
    });
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('visibilitychange', function () {
        if (document.hidden && ATIVO && sessaoAtual && syncMeta.dirty && !syncing) {
          sincronizarAgora({ silencioso: true });
        }
      });
    }
  }

  function garantirAppOk() {
    window.APP_OK = true;
  }

  function raiz() {
    return (window.APP && window.APP.app && window.APP.app()) || document.getElementById('app');
  }

  function btnTemaHtml() {
    var t = (window.TEMAS && typeof window.TEMAS.atual === 'function') ? window.TEMAS.atual() : { nome: 'Papel Clássico' };
    return '<button type="button" class="tema-btn" id="btnTemaAuth" aria-label="Escolher tema. Atual: ' + esc(t.nome) + '" title="Temas · atual: ' + esc(t.nome) + '">🎨</button>';
  }

  function ligarBtnTemaAuth() {
    var bt = document.getElementById('btnTemaAuth');
    if (bt) {
      bt.onclick = function () {
        if (window.TEMAS && typeof window.TEMAS.abrirSeletor === 'function') window.TEMAS.abrirSeletor();
      };
    }
  }

  function limparErro(box) {
    var el = box && box.querySelector('#authErro');
    if (el) { el.style.display = 'none'; el.textContent = ''; }
  }

  function mostrarErro(box, msg) {
    var el = box && box.querySelector('#authErro');
    if (el) { el.textContent = msg; el.style.display = 'block'; }
  }

  function ligarToggleSenha(box) {
    Array.prototype.forEach.call(box.querySelectorAll('[data-ver-senha]'), function (btn) {
      btn.onclick = function () {
        var inp = box.querySelector('#' + btn.getAttribute('data-ver-senha'));
        if (!inp) return;
        var vis = inp.type === 'text';
        inp.type = vis ? 'password' : 'text';
        btn.textContent = vis ? '👁' : '🙈';
        btn.setAttribute('aria-label', vis ? 'Mostrar senha' : 'Ocultar senha');
      };
    });
  }

  function renderCascaAuth(innerHtml) {
    var el = raiz();
    if (!el) return;
    el.innerHTML =
      '<div class="auth-wrap">' +
        '<div class="auth-topo">' +
          '<div class="marca"><b><em>Promover</em> ENEM</b></div>' +
          btnTemaHtml() +
        '</div>' +
        '<div class="card auth-card">' + innerHtml + '</div>' +
        '<p class="rodape" style="margin-top:18px">Seus estudos salvos com segurança na nuvem e disponíveis offline.</p>' +
      '</div>';
    ligarBtnTemaAuth();
    garantirAppOk();
  }

  function renderTelaLogin(abaInicial, msgInfo) {
    var aba = abaInicial === 'criar' ? 'criar' : 'entrar';
    var visitanteHtml = cfg.modoVisitante
      ? '<p style="text-align:center;margin:14px 0 0"><button type="button" class="linkbtn" id="authVisitante">Testar sem conta (só neste aparelho)</button></p>'
      : '';

    var formEntrar =
      '<form id="formEntrar" autocomplete="on">' +
        '<label class="auth-lbl" for="lgEmail">E-mail</label>' +
        '<input class="campo" id="lgEmail" type="email" inputmode="email" autocomplete="email" required placeholder="seuemail@exemplo.com">' +
        '<label class="auth-lbl" for="lgSenha">Senha</label>' +
        '<div class="auth-pass">' +
          '<input class="campo" id="lgSenha" type="password" autocomplete="current-password" required placeholder="Sua senha">' +
          '<button type="button" class="auth-eye" data-ver-senha="lgSenha" aria-label="Mostrar senha">👁</button>' +
        '</div>' +
        '<div class="alerta-item perigo" id="authErro" style="display:none;margin-top:12px"></div>' +
        '<div class="acoes"><button type="submit" class="btn full" id="lgEnviar">Entrar →</button></div>' +
        '<p style="text-align:center;margin:12px 0 0"><button type="button" class="linkbtn" id="lgEsqueci">Esqueci minha senha</button></p>' +
      '</form>';

    var formCriar =
      '<form id="formCriar" autocomplete="on">' +
        '<p class="mute" style="margin:0 0 10px;font-size:.86rem">Crie seu acesso de 1ª vez e comece a estudar <b>na hora</b>! Novos cadastros têm <b>7 dias de acesso liberado</b> enquanto o professor confirma sua conta.</p>' +
        '<label class="auth-lbl" for="crNome">Nome completo</label>' +
        '<input class="campo" id="crNome" type="text" autocomplete="name" required placeholder="Ex.: Ana Beatriz Souza">' +
        '<label class="auth-lbl" for="crWhats">WhatsApp (com DDD)</label>' +
        '<input class="campo" id="crWhats" type="tel" inputmode="tel" autocomplete="tel" required placeholder="(85) 99999-8888" maxlength="16">' +
        '<label class="auth-lbl" for="crEmail">E-mail</label>' +
        '<input class="campo" id="crEmail" type="email" inputmode="email" autocomplete="email" required placeholder="seuemail@exemplo.com">' +
        '<label class="auth-lbl" for="crSenha">Crie uma senha</label>' +
        '<div class="auth-pass">' +
          '<input class="campo" id="crSenha" type="password" autocomplete="new-password" minlength="6" required placeholder="Mínimo 6 caracteres">' +
          '<button type="button" class="auth-eye" data-ver-senha="crSenha" aria-label="Mostrar senha">👁</button>' +
        '</div>' +
        '<label class="auth-lbl" for="crSenha2">Confirme a senha</label>' +
        '<input class="campo" id="crSenha2" type="password" autocomplete="new-password" minlength="6" required placeholder="Repita a senha">' +
        '<div class="alerta-item perigo" id="authErro" style="display:none;margin-top:12px"></div>' +
        '<div class="acoes"><button type="submit" class="btn full" id="crEnviar">Criar conta →</button></div>' +
      '</form>';

    renderCascaAuth(
      (msgInfo ? '<div class="alerta-item ok" style="margin-bottom:12px">' + esc(msgInfo) + '</div>' : '') +
      '<div class="olho">Acesso do aluno</div>' +
      '<h1 style="font-size:1.55rem;margin-bottom:6px">' + (aba === 'criar' ? 'Criar sua conta' : 'Entrar no Promover ENEM') + '</h1>' +
      '<div class="auth-tabs" role="tablist">' +
        '<button type="button" role="tab" aria-selected="' + (aba === 'entrar') + '" class="auth-tab' + (aba === 'entrar' ? ' on' : '') + '" data-auth-tab="entrar">Entrar</button>' +
        '<button type="button" role="tab" aria-selected="' + (aba === 'criar') + '" class="auth-tab' + (aba === 'criar' ? ' on' : '') + '" data-auth-tab="criar">Criar conta (1º acesso)</button>' +
      '</div>' +
      (aba === 'criar' ? formCriar : formEntrar) +
      visitanteHtml
    );

    var box = raiz();
    Array.prototype.forEach.call(box.querySelectorAll('[data-auth-tab]'), function (btn) {
      btn.onclick = function () { renderTelaLogin(btn.getAttribute('data-auth-tab')); };
    });
    ligarToggleSenha(box);

    var btnVis = box.querySelector('#authVisitante');
    if (btnVis) {
      btnVis.onclick = function () {
        modoVisitanteAtivo = true;
        E.setStorageKey(E.DEFAULT_KEY);
        if (window.APP) window.APP.S = E.load();
        setStatus('local');
        if (appCallback) appCallback();
      };
    }

    var btnEsq = box.querySelector('#lgEsqueci');
    if (btnEsq) {
      btnEsq.onclick = function () {
        var emailDig = (box.querySelector('#lgEmail').value || '').trim();
        var msg = 'Olá, professor! Esqueci minha senha na plataforma Promover ENEM.' + (emailDig ? '\nE-mail: ' + emailDig : '');
        if (window.APP && window.APP.modal) {
          var m = window.APP.modal(
            '<div class="olho">Recuperar acesso</div><h2>Esqueceu sua senha?</h2>' +
            '<p class="mute">Peça uma nova senha temporária ao professor pelo WhatsApp. Ele gera em 1 clique e você escolhe sua nova senha assim que entrar.</p>' +
            '<div class="acoes"><a class="btn zap" href="' + esc(whatsappUrl(msg)) + '" target="_blank" rel="noopener noreferrer">💬 Pedir senha no WhatsApp</a><button type="button" class="btn sec2" id="esqFechar">Fechar</button></div>'
          );
          m.querySelector('#esqFechar').onclick = window.APP.fecharModal;
        }
      };
    }

    var fEnt = box.querySelector('#formEntrar');
    if (fEnt) {
      fEnt.onsubmit = function (ev) {
        ev.preventDefault();
        limparErro(box);
        var email = box.querySelector('#lgEmail').value.trim().toLowerCase();
        var senha = box.querySelector('#lgSenha').value;
        var bt = box.querySelector('#lgEnviar');
        bt.disabled = true; bt.textContent = 'Entrando…';
        client.signInWithPassword(email, senha).then(function (sess) {
          sessaoAtual = sess;
          return carregarFluxoAutenticado(false);
        }).catch(function (err) {
          bt.disabled = false; bt.textContent = 'Entrar →';
          mostrarErro(box, err && err.message ? err.message : 'Não foi possível entrar.');
        });
      };
    }

    var fCri = box.querySelector('#formCriar');
    if (fCri) {
      var crWhatsInp = box.querySelector('#crWhats');
      if (crWhatsInp) {
        crWhatsInp.addEventListener('input', function () {
          crWhatsInp.value = mascararWhats(crWhatsInp.value);
        });
      }
      fCri.onsubmit = function (ev) {
        ev.preventDefault();
        limparErro(box);
        var nome = box.querySelector('#crNome').value.trim().replace(/\s+/g, ' ');
        var whatsapp = normalizarWhats(box.querySelector('#crWhats').value);
        var email = box.querySelector('#crEmail').value.trim().toLowerCase();
        var senha = box.querySelector('#crSenha').value;
        var senha2 = box.querySelector('#crSenha2').value;
        if (nome.split(' ').length < 2) return mostrarErro(box, 'Digite seu nome completo (nome e sobrenome).');
        if (!whatsapp) return mostrarErro(box, 'Digite um número de WhatsApp válido com DDD.');
        if (senha.length < 6) return mostrarErro(box, 'A senha precisa ter pelo menos 6 caracteres.');
        if (senha !== senha2) return mostrarErro(box, 'As duas senhas não coincidem.');
        var bt = box.querySelector('#crEnviar');
        bt.disabled = true; bt.textContent = 'Criando conta…';
        client.invoke('cadastro-aluno', { nome: nome, email: email, senha: senha, whatsapp: whatsapp }, { public: true }).then(function (res) {
          if (!res || !res.ok) throw new Error((res && res.error) || 'Não foi possível criar a conta.');
          return client.signInWithPassword(email, senha).then(function (sess) {
            sessaoAtual = sess;
            return carregarFluxoAutenticado(false);
          });
        }).catch(function (err) {
          bt.disabled = false; bt.textContent = 'Criar conta →';
          mostrarErro(box, err && err.message ? err.message : 'Erro ao criar conta.');
        });
      };
    }
  }

  function renderTelaTrocarSenha(perfil) {
    renderCascaAuth(
      '<div class="olho">Segurança · 1º acesso ou senha redefinida</div>' +
      '<h1 style="font-size:1.5rem;margin-bottom:6px">Escolha sua nova senha</h1>' +
      '<p class="mute" style="margin-top:0">Olá, <b>' + esc(perfil.nome || perfil.email) + '</b>! Como você entrou com uma senha temporária, defina agora a sua senha pessoal.</p>' +
      '<form id="formNovaSenha">' +
        '<label class="auth-lbl" for="ns1">Nova senha</label>' +
        '<div class="auth-pass">' +
          '<input class="campo" id="ns1" type="password" minlength="6" autocomplete="new-password" required placeholder="Mínimo 6 caracteres">' +
          '<button type="button" class="auth-eye" data-ver-senha="ns1" aria-label="Mostrar senha">👁</button>' +
        '</div>' +
        '<label class="auth-lbl" for="ns2">Confirmar nova senha</label>' +
        '<input class="campo" id="ns2" type="password" minlength="6" autocomplete="new-password" required placeholder="Repita a nova senha">' +
        '<div class="alerta-item perigo" id="authErro" style="display:none;margin-top:12px"></div>' +
        '<div class="acoes"><button type="submit" class="btn full" id="nsOk">Salvar senha e entrar →</button></div>' +
      '</form>' +
      '<p style="text-align:center;margin:12px 0 0"><button type="button" class="linkbtn" id="nsSair">Sair da conta</button></p>'
    );
    var box = raiz();
    ligarToggleSenha(box);
    box.querySelector('#nsSair').onclick = function () { sair(); };
    box.querySelector('#formNovaSenha').onsubmit = function (ev) {
      ev.preventDefault();
      limparErro(box);
      var s1 = box.querySelector('#ns1').value;
      var s2 = box.querySelector('#ns2').value;
      if (s1.length < 6) return mostrarErro(box, 'A nova senha precisa ter pelo menos 6 caracteres.');
      if (s1 !== s2) return mostrarErro(box, 'As senhas não coincidem.');
      var bt = box.querySelector('#nsOk');
      bt.disabled = true; bt.textContent = 'Salvando…';
      client.updatePassword(s1).then(function () {
        return client.rest('/perfis?user_id=eq.' + encodeURIComponent(perfil.user_id), {
          method: 'PATCH',
          headers: { Prefer: 'return=minimal' },
          body: { precisa_trocar_senha: false }
        });
      }).then(function () {
        perfil.precisa_trocar_senha = false;
        perfilAtual = perfil;
        salvarJson(chavePerfil(perfil.user_id), perfil);
        return carregarFluxoAutenticado(false);
      }).catch(function (err) {
        bt.disabled = false; bt.textContent = 'Salvar senha e entrar →';
        mostrarErro(box, err && err.message ? err.message : 'Erro ao atualizar senha.');
      });
    };
  }

  function renderTelaPendente(perfil) {
    var msg = 'Olá, professor! Acabei de criar minha conta na plataforma Promover ENEM e estou aguardando liberação.\nNome: ' + (perfil.nome || '') + '\nE-mail: ' + (perfil.email || '');
    renderCascaAuth(
      '<div class="olho">Aguardando aprovação</div>' +
      '<h1 style="font-size:1.5rem;margin-bottom:6px">Conta criada com sucesso!</h1>' +
      '<p>Olá, <b>' + esc(perfil.nome || perfil.email) + '</b>. Sua conta (<code>' + esc(perfil.email) + '</code>) foi registrada e está aguardando a liberação do professor para começar.</p>' +
      '<div class="alerta-item warn" style="margin:12px 0">Assim que o professor aprovar seu acesso, basta tocar em <b>"Verificar novamente"</b> abaixo — você não precisa criar outra conta.</div>' +
      '<div class="acoes">' +
        '<button type="button" class="btn full" id="pdVerif">🔄 Verificar novamente</button>' +
        '<a class="btn zap full" href="' + esc(whatsappUrl(msg)) + '" target="_blank" rel="noopener noreferrer">💬 Avisar professor no WhatsApp</a>' +
      '</div>' +
      '<p style="text-align:center;margin:12px 0 0"><button type="button" class="linkbtn" id="pdSair">Sair / trocar de conta</button></p>'
    );
    var box = raiz();
    box.querySelector('#pdVerif').onclick = function () { carregarFluxoAutenticado(false); };
    box.querySelector('#pdSair').onclick = function () { sair(); };
  }

  function renderTelaBloqueado(perfil) {
    var expirouTeste = ehOrigemTeste(perfil.origem_acesso) && (perfil.status_acesso === 'cancelado' || (perfil.status_acesso === 'ativo' && perfil.acesso_ate));
    var diasT = diasOrigemTeste(perfil.origem_acesso);
    var vencido = perfil.status_acesso === 'ativo' && perfil.acesso_ate;
    var msg = expirouTeste
      ? 'Olá, professor! Meus ' + diasT + ' dias de acesso no Promover ENEM expiraram e gostaria de confirmar minha conta.\nNome: ' + (perfil.nome || '') + '\nE-mail: ' + (perfil.email || '')
      : 'Olá, professor! Meu acesso na plataforma Promover ENEM aparece como ' + (vencido ? 'vencido' : perfil.status_acesso) + '.\nNome: ' + (perfil.nome || '') + '\nE-mail: ' + (perfil.email || '');
    var olho = expirouTeste ? 'Acesso inicial encerrado' : (vencido ? 'Assinatura vencida' : 'Acesso pausado');
    var titulo = expirouTeste ? 'Seus ' + diasT + ' dias de acesso foram cancelados' : 'Seu acesso está temporariamente pausado';
    var texto = expirouTeste
      ? 'Seu acesso automático de ' + diasT + ' dias expirou porque ainda não foi confirmado pelo professor. Não se preocupe: <b>todo o seu progresso, simulados e redações continuam salvos</b>. Fale com o professor para confirmar sua conta e voltar exatamente de onde parou.'
      : 'Não se preocupe: <b>todo o seu progresso, simulados e redações continuam salvos</b>. Fale com o professor para reativar seu acesso e voltar exatamente de onde parou.';
    renderCascaAuth(
      '<div class="olho">' + olho + '</div>' +
      '<h1 style="font-size:1.5rem;margin-bottom:6px">' + titulo + '</h1>' +
      '<p class="mute">' + texto + '</p>' +
      '<div class="alerta-item" style="margin:12px 0"><b>Conta:</b> ' + esc(perfil.email) + (perfil.acesso_ate ? '<br><b>' + (expirouTeste ? 'Expirou em:' : 'Validade anterior:') + '</b> ' + esc(fmtDataCurta(perfil.acesso_ate)) : '') + '</div>' +
      '<div class="acoes">' +
        '<a class="btn zap full" href="' + esc(whatsappUrl(msg)) + '" target="_blank" rel="noopener noreferrer">💬 Falar com o professor</a>' +
        '<button type="button" class="btn sec2 full" id="blVerif">🔄 Verificar liberação</button>' +
      '</div>' +
      '<p style="text-align:center;margin:12px 0 0"><button type="button" class="linkbtn" id="blSair">Sair da conta</button></p>'
    );
    var box = raiz();
    box.querySelector('#blVerif').onclick = function () { carregarFluxoAutenticado(false); };
    box.querySelector('#blSair').onclick = function () { sair(); };
  }

  function lerEstadoLegado() {
    var d = lerJson(E.DEFAULT_KEY, null);
    if (!d || !d.ciclo || !d.perfil) return null;
    return E.migrar(d);
  }

  function perguntarMigracaoLegado(estadoLegado, aoFinalizar) {
    if (!window.APP || !window.APP.modal) return aoFinalizar(false);
    var st = E.stats(estadoLegado);
    var nome = (estadoLegado.perfil && estadoLegado.perfil.nome) || 'Aluno';
    var box = window.APP.modal(
      '<div class="olho">Progresso encontrado neste aparelho</div>' +
      '<h2>Deseja subir seu estudo atual?</h2>' +
      '<p class="mute">Encontramos um ciclo salvo localmente neste navegador para <b>' + esc(nome) + '</b> (<b>' + st.feitas + '/' + st.total + '</b> assuntos concluídos).</p>' +
      '<div class="acoes">' +
        '<button type="button" class="btn full" id="mgSubir">☁️ Subir este progresso para minha conta</button>' +
        '<button type="button" class="btn sec2 full" id="mgNovo">Começar um ciclo novo do zero</button>' +
      '</div>'
    );
    box.querySelector('#mgSubir').onclick = function () { window.APP.fecharModal(); aoFinalizar(true); };
    box.querySelector('#mgNovo').onclick = function () { window.APP.fecharModal(); aoFinalizar(false); };
  }

  function abrirModalConflito(estadoLocal, infoRemoto) {
    if (conflitoAberto || !window.APP || !window.APP.modal) return;
    conflitoAberto = true;
    var stLoc = estadoLocal && estadoLocal.perfil ? E.stats(estadoLocal) : { feitas: 0, total: 0 };
    var box = window.APP.modal(
      '<div class="olho">Sincronização entre aparelhos</div>' +
      '<h2>Qual progresso você quer manter?</h2>' +
      '<p class="mute">Este aparelho e a nuvem foram atualizados em momentos diferentes (ex.: estudo offline no celular e no computador). Escolha qual versão deve prevalecer:</p>' +
      '<div class="grid g2" style="margin:12px 0">' +
        '<div class="card" style="padding:12px;box-shadow:none;background:var(--papel)"><b>📱 Este aparelho</b><br><span class="mute" style="font-size:.84rem">' + stLoc.feitas + ' assuntos concluídos</span></div>' +
        '<div class="card" style="padding:12px;box-shadow:none;background:var(--papel)"><b>☁️ Nuvem</b><br><span class="mute" style="font-size:.84rem">Versão ' + esc(infoRemoto.versao_atual) + ' · ' + esc(fmtDataHora(infoRemoto.updated_at)) + '</span></div>' +
      '</div>' +
      '<div class="acoes">' +
        '<button type="button" class="btn full" id="cfUsarLocal">Manter o deste aparelho (sobrescrever nuvem)</button>' +
        '<button type="button" class="btn sec2 full" id="cfUsarNuvem">Baixar a versão da nuvem</button>' +
        '<button type="button" class="linkbtn" id="cfBackup">💾 Baixar backup deste aparelho antes (.json)</button>' +
      '</div>'
    );
    box.querySelector('#cfBackup').onclick = function () {
      if (estadoLocal) E.exportarBackup(estadoLocal);
    };
    box.querySelector('#cfUsarLocal').onclick = function () {
      conflitoAberto = false;
      window.APP.fecharModal();
      syncMeta.versao = Number(infoRemoto.versao_atual) || 0;
      syncMeta.dirty = true;
      salvarMeta();
      sincronizarAgora({ imediato: true });
    };
    box.querySelector('#cfUsarNuvem').onclick = function () {
      conflitoAberto = false;
      window.APP.fecharModal();
      baixarEstadoRemoto().then(function (rem) {
        if (!rem || !rem.estado_json) return;
        var est = E.migrar(rem.estado_json);
        window.APP.S = est;
        E.save(est);
        syncMeta = { versao: rem.versao || 0, hash: E.hashConteudo(est), dirty: false, lastSyncAt: rem.updated_at || new Date().toISOString() };
        salvarMeta();
        setStatus('synced');
        if (window.APP && window.APP.router) window.APP.router();
        if (window.APP && window.APP.toast) window.APP.toast('☁️ Versão da nuvem carregada!');
      }).catch(function () {
        if (window.APP && window.APP.toast) window.APP.toast('Erro ao baixar versão da nuvem.');
      });
    };
  }

  function baixarPerfilRemoto(uid) {
    return client.rest('/perfis?user_id=eq.' + encodeURIComponent(uid) + '&select=*').then(function (rows) {
      return (rows && rows[0]) || null;
    });
  }

  function baixarEstadoRemoto() {
    if (!sessaoAtual || !sessaoAtual.user) return Promise.resolve(null);
    return client.rest('/estados_alunos?user_id=eq.' + encodeURIComponent(sessaoAtual.user.id) + '&select=estado_json,versao,conteudo_hash,updated_at').then(function (rows) {
      return (rows && rows[0]) || null;
    });
  }

  function baixarVersaoRemota() {
    if (!sessaoAtual || !sessaoAtual.user) return Promise.resolve(null);
    return client.rest('/estados_alunos?user_id=eq.' + encodeURIComponent(sessaoAtual.user.id) + '&select=versao,updated_at').then(function (rows) {
      return (rows && rows[0]) || null;
    });
  }

  function agendarSync(s, opts) {
    if (!ATIVO || modoVisitanteAtivo || !sessaoAtual || !perfilAtual || !acessoValido(perfilAtual)) return;
    if (!s || !s.perfil) return;
    var novoHash = E.hashConteudo(s);
    if (novoHash === syncMeta.hash && !syncMeta.dirty) return;
    syncMeta.dirty = true;
    salvarMeta();
    setStatus('pending');
    if (debounceTimer) { clearTimeout(debounceTimer); debounceTimer = null; }
    if (opts && opts.imediato) {
      sincronizarAgora({ silencioso: true });
    } else {
      debounceTimer = setTimeout(function () {
        debounceTimer = null;
        sincronizarAgora({ silencioso: true });
      }, 4000);
    }
  }

  function sincronizarAgora(opts) {
    opts = opts || {};
    if (!ATIVO || modoVisitanteAtivo || !sessaoAtual || !perfilAtual || !acessoValido(perfilAtual)) {
      return Promise.resolve({ ok: false, skipped: true });
    }
    var s = window.APP && window.APP.S;
    if (!s || !s.perfil) return Promise.resolve({ ok: false, skipped: true });
    if (syncing) { syncNovamente = true; return Promise.resolve({ ok: false, busy: true }); }
    if (debounceTimer) { clearTimeout(debounceTimer); debounceTimer = null; }

    var hashEnv = E.hashConteudo(s);
    if (!opts.forcar && !syncMeta.dirty && hashEnv === syncMeta.hash) {
      setStatus('synced');
      return Promise.resolve({ ok: true, unchanged: true });
    }

    syncing = true;
    setStatus('syncing');
    var resumo = E.resumoCarteira(s);
    var nome = (s.perfil && s.perfil.nome) || perfilAtual.nome || '';

    return client.rpc('salvar_estado_aluno', {
      p_estado: s,
      p_hash: hashEnv,
      p_versao_esperada: syncMeta.versao,
      p_resumo: resumo,
      p_nome: nome
    }).then(function (res) {
      if (res && res.conflito) {
        setStatus('conflict');
        abrirModalConflito(s, res);
        return res;
      }
      if (res && res.ok) {
        syncMeta.versao = res.versao;
        syncMeta.hash = hashEnv;
        syncMeta.dirty = false;
        syncMeta.lastSyncAt = res.updated_at || new Date().toISOString();
        salvarMeta();
        if (nome) { perfilAtual.nome = nome; salvarJson(chavePerfil(sessaoAtual.user.id), perfilAtual); }
        setStatus('synced');
        if (!opts.silencioso && window.APP && window.APP.toast) window.APP.toast('☁️ Progresso sincronizado!');
        return res;
      }
      setStatus('error');
      return { ok: false };
    }).catch(function (err) {
      if (err && err.offline) setStatus('offline');
      else if (err && (err.status === 403 || /pausado|expirado/i.test(String(err.message || '')))) {
        setStatus('error');
        carregarFluxoAutenticado(false);
      } else if (err && err.status === 401) {
        setStatus('error');
        if (!opts.silencioso && window.APP && window.APP.toast) window.APP.toast('Sessão expirada. Faça login novamente.');
      } else {
        setStatus('error');
      }
      return { ok: false, error: err };
    }).finally(function () {
      syncing = false;
      if (syncNovamente) {
        syncNovamente = false;
        setTimeout(function () { sincronizarAgora({ silencioso: true }); }, 600);
      }
    });
  }

  function montarAppAluno(uid, estLocal, rem) {
    if (rem && rem.estado_json && !syncMeta.dirty) {
      var estRem = E.migrar(rem.estado_json);
      window.APP.S = estRem;
      E.save(estRem);
      syncMeta = {
        versao: Number(rem.versao) || 0,
        hash: E.hashConteudo(estRem),
        dirty: false,
        lastSyncAt: rem.updated_at || new Date().toISOString()
      };
      salvarMeta();
      setStatus('synced');
    } else if (estLocal && estLocal.perfil) {
      window.APP.S = estLocal;
      setStatus(syncMeta.dirty ? 'pending' : 'synced');
      if (syncMeta.dirty) sincronizarAgora({ silencioso: true });
    } else {
      window.APP.S = null;
      setStatus('synced');
    }

    if (appCallback) appCallback();
    garantirAppOk();

    // Oferece migrar progresso salvo localmente antes da implementação da nuvem.
    if ((!rem || !rem.estado_json) && (!window.APP.S || !window.APP.S.perfil)) {
      var legado = lerEstadoLegado();
      if (legado) {
        setTimeout(function () {
          perguntarMigracaoLegado(legado, function (subir) {
            if (!subir) return;
            window.APP.S = legado;
            E.save(legado);
            syncMeta.dirty = true;
            salvarMeta();
            if (window.APP && window.APP.router) window.APP.router();
            sincronizarAgora({ imediato: true });
          });
        }, 120);
      }
    }
  }

  function carregarFluxoAutenticado(jaMostrouCache) {
    var uid = sessaoAtual && sessaoAtual.user && sessaoAtual.user.id;
    if (!uid) return renderTelaLogin('entrar');
    E.setStorageKey(chaveDados(uid));
    syncMeta = lerMeta(uid);
    var perfilCache = lerJson(chavePerfil(uid), null);
    var estLocal = E.load();

    // Se já temos cache local válido e perfil ativo, abre instantaneamente (offline-first).
    if (!jaMostrouCache && perfilCache && acessoValido(perfilCache) && !perfilCache.precisa_trocar_senha) {
      perfilAtual = perfilCache;
      window.APP.S = estLocal;
      setStatus(syncMeta.dirty ? 'pending' : 'idle');
      if (appCallback) appCallback();
      garantirAppOk();
      jaMostrouCache = true;
    }

    return baixarPerfilRemoto(uid).then(function (perfil) {
      if (!perfil) {
        setStatus('error');
        renderCascaAuth(
          '<div class="olho">Perfil não encontrado</div>' +
          '<h1 style="font-size:1.4rem">Ops! Não encontrei seu cadastro</h1>' +
          '<p class="mute">Sua conta existe, mas o perfil de aluno não está disponível. Fale com o professor para regularizar.</p>' +
          '<div class="acoes"><button type="button" class="btn sec2 full" id="nfSair">Sair</button></div>'
        );
        var bnf = raiz() && raiz().querySelector('#nfSair');
        if (bnf) bnf.onclick = function () { sair(); };
        return;
      }
      perfilAtual = perfil;
      salvarJson(chavePerfil(uid), perfil);

      if (perfil.precisa_trocar_senha) return renderTelaTrocarSenha(perfil);
      if (perfil.status_acesso === 'pendente') return renderTelaPendente(perfil);
      if (!acessoValido(perfil)) return renderTelaBloqueado(perfil);

      if (jaMostrouCache) {
        atualizarBadgeTopo();
        if (syncMeta.dirty) return sincronizarAgora({ silencioso: true });
        var podeChecarSoVersao = !!(estLocal && estLocal.perfil) || syncMeta.versao === 0;
        var aplicarRemoto = function (rem) {
          if (!rem || !rem.estado_json) { setStatus('synced'); return; }
          if (!syncMeta.dirty) {
            var estRem = E.migrar(rem.estado_json);
            window.APP.S = estRem;
            E.save(estRem);
            syncMeta = { versao: Number(rem.versao) || 0, hash: E.hashConteudo(estRem), dirty: false, lastSyncAt: rem.updated_at || new Date().toISOString() };
            salvarMeta();
            setStatus('synced');
            if (window.APP.router) window.APP.router();
          } else {
            setStatus('conflict');
            abrirModalConflito(window.APP.S, { versao_atual: rem.versao, updated_at: rem.updated_at });
          }
        };
        if (!podeChecarSoVersao) {
          return baixarEstadoRemoto().then(aplicarRemoto).catch(function () { setStatus('offline'); });
        }
        return baixarVersaoRemota().then(function (metaRem) {
          if (!metaRem || !(Number(metaRem.versao) > syncMeta.versao)) {
            setStatus('synced');
            return;
          }
          if (syncMeta.dirty) {
            setStatus('conflict');
            abrirModalConflito(window.APP.S, { versao_atual: metaRem.versao, updated_at: metaRem.updated_at });
            return;
          }
          return baixarEstadoRemoto().then(aplicarRemoto);
        }).catch(function () { setStatus('offline'); });
      }

      return baixarEstadoRemoto().then(function (rem) {
        montarAppAluno(uid, estLocal, rem);
      });
    }).catch(function (err) {
      if (err && err.offline && jaMostrouCache) {
        setStatus('offline');
        return;
      }
      if (err && err.status === 401) {
        client.signOut();
        sessaoAtual = null;
        perfilAtual = null;
        return renderTelaLogin('entrar', 'Sua sessão expirou. Entre novamente para continuar.');
      }
      if (!jaMostrouCache) {
        renderCascaAuth(
          '<div class="olho">Sem conexão</div>' +
          '<h1 style="font-size:1.4rem">Não foi possível conectar</h1>' +
          '<p class="mute">' + esc((err && err.message) || 'Verifique sua internet e tente novamente.') + '</p>' +
          '<div class="acoes"><button type="button" class="btn full" id="retryConn">Tentar novamente</button><button type="button" class="btn sec2 full" id="retrySair">Sair</button></div>'
        );
        var b = raiz();
        b.querySelector('#retryConn').onclick = function () { carregarFluxoAutenticado(false); };
        b.querySelector('#retrySair').onclick = function () { sair(); };
      } else {
        setStatus('offline');
      }
    });
  }

  function sair() {
    if (debounceTimer) { clearTimeout(debounceTimer); debounceTimer = null; }
    var p = client ? client.signOut() : Promise.resolve(true);
    return p.then(function () {
      if (sessaoAtual && sessaoAtual.user) salvarJson(chavePerfil(sessaoAtual.user.id), null);
      sessaoAtual = null;
      perfilAtual = null;
      modoVisitanteAtivo = false;
      syncMeta = { versao: 0, hash: '', dirty: false, lastSyncAt: null };
      E.setStorageKey(E.DEFAULT_KEY);
      if (window.APP && window.APP.fecharModal) window.APP.fecharModal();
      renderTelaLogin('entrar');
    });
  }

  function abrirConta() {
    if (!window.APP || !window.APP.modal) return;
    if (modoVisitanteAtivo || !perfilAtual) {
      var mv = window.APP.modal(
        '<div class="olho">Modo local</div><h2>Estudando sem conta</h2>' +
        '<p class="mute">Seu progresso está salvo apenas neste aparelho. Entre ou crie sua conta para sincronizar entre celular e computador.</p>' +
        '<div class="acoes"><button type="button" class="btn full" id="ctEntrar">Entrar / Criar conta</button><button type="button" class="btn sec2 full" id="ctFechar">Fechar</button></div>'
      );
      mv.querySelector('#ctFechar').onclick = window.APP.fecharModal;
      mv.querySelector('#ctEntrar').onclick = function () {
        modoVisitanteAtivo = false;
        window.APP.fecharModal();
        renderTelaLogin('entrar');
      };
      return;
    }

    var box = window.APP.modal(
      '<div class="olho">Minha conta · Nuvem</div>' +
      '<h2>' + esc(perfilAtual.nome || perfilAtual.email) + '</h2>' +
      '<div class="alerta-item ' + (statusSync === 'offline' || statusSync === 'error' ? 'warn' : 'ok') + '">' +
        '<b>' + iconeSync() + ' ' + esc(textoSync()) + '</b><br>' +
        '<span class="mute" style="font-size:.82rem">E-mail: ' + esc(perfilAtual.email) + '<br>WhatsApp: ' + (perfilAtual.whatsapp ? esc(mascararWhats(perfilAtual.whatsapp)) : '<i>não informado</i>') + '<br>Acesso: ' + ((ehOrigemTeste(perfilAtual.origem_acesso) && acessoValido(perfilAtual)) ? '<b>Liberado por ' + diasOrigemTeste(perfilAtual.origem_acesso) + ' dias</b> (até ' + esc(fmtDataCurta(perfilAtual.acesso_ate)) + ' · aguardando confirmação do professor)' : '<b>' + esc(perfilAtual.status_acesso) + '</b> (' + esc(fmtDataCurta(perfilAtual.acesso_ate)) + ')') + '</span>' +
      '</div>' +
      '<div class="acoes">' +
        '<button type="button" class="btn" id="ctSync">🔄 Sincronizar agora</button>' +
        '<a class="btn sec2" href="#/enviar" id="ctBkp">💾 Backup (.json)</a>' +
      '</div>' +
      '<details class="peg" style="margin-top:14px"><summary>📱 ' + (perfilAtual.whatsapp ? 'Atualizar meu WhatsApp' : 'Adicionar meu WhatsApp') + '</summary><div>' +
        '<form id="ctFormWhats">' +
          '<label class="auth-lbl" for="ctWhats" style="margin-top:0">WhatsApp (com DDD)</label>' +
          '<input class="campo" id="ctWhats" type="tel" inputmode="tel" maxlength="16" required placeholder="(85) 99999-8888" value="' + esc(mascararWhats(perfilAtual.whatsapp || '')) + '">' +
          '<p id="ctWhatsMsg" style="font-size:.84rem;margin:8px 0 0"></p>' +
          '<div class="acoes"><button type="submit" class="btn peq" id="ctSalvarW">Salvar WhatsApp</button></div>' +
        '</form>' +
      '</div></details>' +
      '<details class="peg" style="margin-top:14px"><summary>🔑 Alterar minha senha</summary><div>' +
        '<form id="ctFormSenha">' +
          '<label class="auth-lbl" for="ctS1" style="margin-top:0">Nova senha</label>' +
          '<input class="campo" id="ctS1" type="password" minlength="6" required placeholder="Mínimo 6 caracteres">' +
          '<label class="auth-lbl" for="ctS2">Confirmar nova senha</label>' +
          '<input class="campo" id="ctS2" type="password" minlength="6" required placeholder="Repita a senha">' +
          '<p id="ctMsg" style="font-size:.84rem;margin:8px 0 0"></p>' +
          '<div class="acoes"><button type="submit" class="btn peq" id="ctSalvarS">Salvar nova senha</button></div>' +
        '</form>' +
      '</div></details>' +
      '<div class="acoes" style="justify-content:space-between;margin-top:16px">' +
        '<button type="button" class="linkbtn" id="ctSair" style="color:var(--vermelho)">Sair da conta</button>' +
        '<button type="button" class="btn sec2 peq" id="ctFechar">Fechar</button>' +
      '</div>'
    );

    box.querySelector('#ctFechar').onclick = window.APP.fecharModal;
    box.querySelector('#ctBkp').onclick = window.APP.fecharModal;
    box.querySelector('#ctSync').onclick = function () {
      var bt = box.querySelector('#ctSync');
      bt.disabled = true; bt.textContent = 'Sincronizando…';
      sincronizarAgora({ forcar: true }).finally(function () {
        bt.disabled = false; bt.textContent = '🔄 Sincronizar agora';
      });
    };
    box.querySelector('#ctSair').onclick = function () {
      window.APP.confirmar({
        olho: 'Sair da conta',
        titulo: 'Desconectar deste aparelho?',
        texto: syncMeta.dirty
          ? 'Ainda há alterações não sincronizadas. Recomendamos sincronizar antes de sair.'
          : 'Seu progresso já está salvo na nuvem e voltará quando você entrar novamente.',
        labelOk: 'Sair',
        labelCancelar: 'Continuar logado',
        onConfirmar: sair
      });
    };
    var ctWInp = box.querySelector('#ctWhats');
    if (ctWInp) ctWInp.addEventListener('input', function () { ctWInp.value = mascararWhats(ctWInp.value); });
    var ctFW = box.querySelector('#ctFormWhats');
    if (ctFW) {
      ctFW.onsubmit = function (ev) {
        ev.preventDefault();
        var msgW = box.querySelector('#ctWhatsMsg');
        var normW = normalizarWhats(ctWInp.value);
        if (!normW) { msgW.style.color = 'var(--vermelho)'; msgW.textContent = 'Informe um WhatsApp válido com DDD.'; return; }
        var btW = box.querySelector('#ctSalvarW');
        btW.disabled = true; btW.textContent = 'Salvando…';
        client.rest('/perfis?user_id=eq.' + encodeURIComponent(perfilAtual.user_id), {
          method: 'PATCH',
          headers: { Prefer: 'return=minimal' },
          body: { whatsapp: normW }
        }).then(function () {
          perfilAtual.whatsapp = normW;
          salvarJson(chavePerfil(perfilAtual.user_id), perfilAtual);
          msgW.style.color = 'var(--verde)';
          msgW.textContent = '✓ WhatsApp salvo: ' + mascararWhats(normW);
        }).catch(function (err) {
          msgW.style.color = 'var(--vermelho)';
          msgW.textContent = (err && err.message) || 'Erro ao salvar WhatsApp.';
        }).finally(function () {
          btW.disabled = false; btW.textContent = 'Salvar WhatsApp';
        });
      };
    }
    box.querySelector('#ctFormSenha').onsubmit = function (ev) {
      ev.preventDefault();
      var s1 = box.querySelector('#ctS1').value;
      var s2 = box.querySelector('#ctS2').value;
      var msg = box.querySelector('#ctMsg');
      if (s1.length < 6) { msg.style.color = 'var(--vermelho)'; msg.textContent = 'Mínimo 6 caracteres.'; return; }
      if (s1 !== s2) { msg.style.color = 'var(--vermelho)'; msg.textContent = 'As senhas não coincidem.'; return; }
      var bt = box.querySelector('#ctSalvarS');
      bt.disabled = true; bt.textContent = 'Salvando…';
      client.updatePassword(s1).then(function () {
        msg.style.color = 'var(--verde)';
        msg.textContent = '✓ Senha alterada com sucesso!';
        box.querySelector('#ctS1').value = '';
        box.querySelector('#ctS2').value = '';
      }).catch(function (err) {
        msg.style.color = 'var(--vermelho)';
        msg.textContent = (err && err.message) || 'Erro ao alterar senha.';
      }).finally(function () {
        bt.disabled = false; bt.textContent = 'Salvar nova senha';
      });
    };
  }

  function iniciarApp(cb) {
    appCallback = cb;
    ligarListenersRede();
    if (!ATIVO) {
      setStatus('local');
      if (cb) cb();
      garantirAppOk();
      return;
    }
    var sessCache = client.getSessionSync();
    if (!sessCache) {
      renderTelaLogin('entrar');
      return;
    }
    client.getSession().then(function (sess) {
      if (!sess) return renderTelaLogin('entrar');
      sessaoAtual = sess;
      return carregarFluxoAutenticado(false);
    }).catch(function () {
      sessaoAtual = sessCache;
      return carregarFluxoAutenticado(false);
    });
  }

  window.CLOUD = {
    ativo: ATIVO,
    config: cfg,
    client: function () { return client; },
    sessao: function () { return sessaoAtual; },
    perfil: function () { return perfilAtual; },
    statusSync: function () { return statusSync; },
    iconeSync: iconeSync,
    textoSync: textoSync,
    modoVisitante: function () { return modoVisitanteAtivo; },
    iniciarApp: iniciarApp,
    agendarSync: agendarSync,
    sincronizarAgora: sincronizarAgora,
    abrirConta: abrirConta,
    sair: sair,
    atualizarBadgeTopo: atualizarBadgeTopo,
    fmtDataHora: fmtDataHora,
    fmtDataCurta: fmtDataCurta
  };
})();
