/* Cliente Supabase REST minimalista (zero CDN externa, compatível com PWA offline).
   Suporta Auth (signInWithPassword, signOut, updatePassword, auto-refresh com mutex),
   PostgREST (/rest/v1/), RPC (/rest/v1/rpc/) e Edge Functions (/functions/v1/). */
(function () {
  'use strict';

  var AUTH_KEY = 'promover_auth_v1';

  function agoraSeg() { return Math.floor(Date.now() / 1000); }

  function lerSessaoLocal() {
    try {
      var raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      return (s && s.access_token && s.user && s.user.id) ? s : null;
    } catch (e) { return null; }
  }

  function salvarSessaoLocal(s) {
    try {
      if (!s) localStorage.removeItem(AUTH_KEY);
      else localStorage.setItem(AUTH_KEY, JSON.stringify(s));
    } catch (e) {}
  }

  function traduzirErroAuth(msg, status) {
    var m = String(msg || '').toLowerCase();
    if (m.indexOf('invalid login credentials') >= 0) return 'E-mail ou senha incorretos.';
    if (m.indexOf('email not confirmed') >= 0) return 'E-mail ainda não confirmado.';
    if (m.indexOf('user already registered') >= 0 || m.indexOf('already exists') >= 0) return 'Este e-mail já tem conta cadastrada.';
    if (m.indexOf('password should be at least') >= 0) return 'A senha precisa ter pelo menos 6 caracteres.';
    if (m.indexOf('same password') >= 0 || m.indexOf('different from the old') >= 0) return 'Escolha uma senha diferente da atual.';
    if (m.indexOf('rate limit') >= 0 || status === 429) return 'Muitas tentativas em sequência. Aguarde alguns segundos e tente novamente.';
    if (status === 401 || m.indexOf('jwt expired') >= 0 || m.indexOf('invalid jwt') >= 0) return 'Sua sessão expirou. Entre novamente.';
    return msg || 'Não foi possível concluir a operação agora.';
  }

  function criarErro(message, extra) {
    var err = new Error(message);
    if (extra) {
      for (var k in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, k)) err[k] = extra[k];
      }
    }
    return err;
  }

  function normalizarSessao(data) {
    if (!data || !data.access_token || !data.user || !data.user.id) return null;
    var exp = data.expires_at ? Number(data.expires_at) : (agoraSeg() + (Number(data.expires_in) || 3600));
    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token || '',
      expires_at: exp,
      token_type: data.token_type || 'bearer',
      user: {
        id: data.user.id,
        email: String(data.user.email || '').toLowerCase(),
        user_metadata: data.user.user_metadata || {}
      }
    };
  }

  function createClient(baseUrl, anonKey) {
    var url = String(baseUrl || '').replace(/\/+$/, '');
    var key = String(anonKey || '').trim();
    var sessaoAtual = lerSessaoLocal();
    var refreshPromise = null;

    function baseHeaders(token, extra) {
      var h = {
        apikey: key,
        'Content-Type': 'application/json'
      };
      if (token) h.Authorization = 'Bearer ' + token;
      else h.Authorization = 'Bearer ' + key;
      if (extra) {
        for (var k in extra) {
          if (Object.prototype.hasOwnProperty.call(extra, k) && extra[k] != null) h[k] = extra[k];
        }
      }
      return h;
    }

    function reqJson(fullUrl, opts) {
      opts = opts || {};
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return Promise.reject(criarErro('Sem conexão com a internet.', { offline: true, status: 0 }));
      }
      return fetch(fullUrl, opts).then(function (res) {
        var ct = (res.headers && res.headers.get && res.headers.get('content-type')) || '';
        if (res.status === 204 || ct.indexOf('application/json') < 0) {
          return res.text().then(function (txt) {
            if (!res.ok) {
              throw criarErro(traduzirErroAuth(txt || ('Erro HTTP ' + res.status), res.status), { status: res.status, raw: txt });
            }
            return { data: null, status: res.status, raw: txt };
          });
        }
        return res.json().catch(function () { return null; }).then(function (data) {
          if (!res.ok) {
            var msg = (data && (data.error_description || data.msg || data.error || data.message)) || ('Erro HTTP ' + res.status);
            throw criarErro(traduzirErroAuth(msg, res.status), { status: res.status, data: data });
          }
          return { data: data, status: res.status };
        });
      }).catch(function (err) {
        if (err && typeof err.status === 'number') throw err;
        throw criarErro('Falha de conexão com o servidor.', { offline: true, status: 0, cause: err });
      });
    }

    function refreshSessao() {
      if (!sessaoAtual || !sessaoAtual.refresh_token) return Promise.resolve(sessaoAtual);
      if (refreshPromise) return refreshPromise;
      refreshPromise = reqJson(url + '/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        headers: baseHeaders(null),
        body: JSON.stringify({ refresh_token: sessaoAtual.refresh_token })
      }).then(function (res) {
        var nova = normalizarSessao(res.data);
        if (nova) {
          sessaoAtual = nova;
          salvarSessaoLocal(nova);
        }
        return sessaoAtual;
      }).catch(function (err) {
        if (err && (err.status === 400 || err.status === 401)) {
          sessaoAtual = null;
          salvarSessaoLocal(null);
          return null;
        }
        // Offline ou erro transitório: mantém a sessão local atual.
        return sessaoAtual;
      }).finally(function () {
        refreshPromise = null;
      });
      return refreshPromise;
    }

    function getSession(forceRefresh) {
      if (!sessaoAtual) sessaoAtual = lerSessaoLocal();
      if (!sessaoAtual) return Promise.resolve(null);
      var precisa = !!forceRefresh || (sessaoAtual.expires_at - agoraSeg() < 90);
      if (!precisa) return Promise.resolve(sessaoAtual);
      return refreshSessao();
    }

    function getSessionSync() {
      if (!sessaoAtual) sessaoAtual = lerSessaoLocal();
      return sessaoAtual;
    }

    function signInWithPassword(email, password) {
      var e = String(email || '').trim().toLowerCase();
      return reqJson(url + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: baseHeaders(null),
        body: JSON.stringify({ email: e, password: String(password || '') })
      }).then(function (res) {
        var nova = normalizarSessao(res.data);
        if (!nova) throw criarErro('Resposta de autenticação inválida.', { status: 500 });
        sessaoAtual = nova;
        salvarSessaoLocal(nova);
        return nova;
      });
    }

    function signOut() {
      var tok = sessaoAtual && sessaoAtual.access_token;
      sessaoAtual = null;
      salvarSessaoLocal(null);
      if (!tok) return Promise.resolve(true);
      return fetch(url + '/auth/v1/logout', {
        method: 'POST',
        headers: baseHeaders(tok)
      }).then(function () { return true; }).catch(function () { return true; });
    }

    function updatePassword(newPassword) {
      return getSession().then(function (sess) {
        if (!sess) throw criarErro('Sua sessão expirou. Entre novamente.', { status: 401 });
        return reqJson(url + '/auth/v1/user', {
          method: 'PUT',
          headers: baseHeaders(sess.access_token),
          body: JSON.stringify({ password: String(newPassword || '') })
        }).then(function (res) { return res.data; });
      });
    }

    function rest(path, opts) {
      opts = opts || {};
      var p = path.charAt(0) === '/' ? path : '/' + path;
      return getSession().then(function (sess) {
        var tok = sess ? sess.access_token : null;
        return reqJson(url + '/rest/v1' + p, {
          method: opts.method || 'GET',
          headers: baseHeaders(tok, opts.headers),
          body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined
        }).then(function (res) { return res.data; });
      });
    }

    function rpc(fnName, body) {
      return rest('/rpc/' + encodeURIComponent(fnName), {
        method: 'POST',
        body: body || {}
      });
    }

    function invoke(fnName, body, opts) {
      opts = opts || {};
      var usarAuth = !opts.public;
      var pSess = usarAuth ? getSession() : Promise.resolve(null);
      return pSess.then(function (sess) {
        var tok = (usarAuth && sess) ? sess.access_token : null;
        return reqJson(url + '/functions/v1/' + encodeURIComponent(fnName), {
          method: 'POST',
          headers: baseHeaders(tok, opts.headers),
          body: JSON.stringify(body || {})
        }).then(function (res) { return res.data; });
      });
    }

    return {
      url: url,
      getSession: getSession,
      getSessionSync: getSessionSync,
      signInWithPassword: signInWithPassword,
      signOut: signOut,
      updatePassword: updatePassword,
      rest: rest,
      rpc: rpc,
      invoke: invoke
    };
  }

  window.SUPABASE_LITE = {
    AUTH_KEY: AUTH_KEY,
    createClient: createClient
  };
})();
