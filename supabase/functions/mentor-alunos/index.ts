// Edge Function autenticada: mentor-alunos
// Deploy com: supabase functions deploy mentor-alunos
// Exige JWT válido E perfil com role = 'mentor' AND status_acesso = 'ativo'.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const ORIGENS_TESTE = ['teste_3d', 'teste_7d'];

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' }
  });
}

function emailValido(e: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
}

function gerarSenhaTemp(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  const num = 1000 + (arr[0] % 9000);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const arr2 = new Uint8Array(2);
  crypto.getRandomValues(arr2);
  return 'Promover-' + chars[arr2[0] % chars.length] + chars[arr2[1] % chars.length] + num;
}

function normalizarDataIso(val: unknown): string | null {
  if (!val) return null;
  const s = String(val).trim();
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s + 'T23:59:59.000Z';
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json(405, { ok: false, error: 'Método não permitido.' });

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (!supabaseUrl || !serviceKey) {
    return json(500, { ok: false, error: 'Servidor Supabase não configurado.' });
  }

  const authHeader = req.headers.get('Authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) return json(401, { ok: false, error: 'Sessão ausente. Faça login como mentor.' });

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  const { data: authData, error: authErr } = await admin.auth.getUser(token);
  if (authErr || !authData?.user) {
    return json(401, { ok: false, error: 'Sessão inválida ou expirada.' });
  }

  const { data: mentor } = await admin
    .from('perfis')
    .select('user_id, role, status_acesso')
    .eq('user_id', authData.user.id)
    .maybeSingle();

  if (!mentor || mentor.role !== 'mentor' || mentor.status_acesso !== 'ativo') {
    return json(403, { ok: false, error: 'Acesso restrito ao mentor da mentoria.' });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json(400, { ok: false, error: 'Corpo JSON inválido.' });
  }

  const action = String(body.action || '');

  try {
    if (action === 'listar_painel') {
      // Cancela automaticamente contas de teste (3d legado ou 7d) que expiraram sem confirmação do mentor.
      await admin
        .from('perfis')
        .update({ status_acesso: 'cancelado' })
        .eq('role', 'aluno')
        .eq('status_acesso', 'ativo')
        .in('origem_acesso', ORIGENS_TESTE)
        .lt('acesso_ate', new Date().toISOString());

      const [pRes, aRes] = await Promise.all([
        admin
          .from('perfis')
          .select('user_id, email, nome, whatsapp, role, status_acesso, acesso_ate, precisa_trocar_senha, origem_acesso, resumo, created_at, updated_at')
          .eq('role', 'aluno')
          .order('updated_at', { ascending: false }),
        admin
          .from('alunos_autorizados')
          .select('email, nome_sugerido, origem, acesso_ate, observacao, ativo, usado_em, created_at')
          .order('created_at', { ascending: false })
      ]);
      if (pRes.error) return json(500, { ok: false, error: pRes.error.message });
      if (aRes.error) return json(500, { ok: false, error: aRes.error.message });
      return json(200, { ok: true, perfis: pRes.data || [], autorizados: aRes.data || [] });
    }

    if (action === 'autorizar_emails') {
      const rawEmails = Array.isArray(body.emails) ? body.emails : String(body.emails || '').split(/[\s,;]+/);
      const validos = Array.from(new Set(
        rawEmails.map((x) => String(x || '').trim().toLowerCase()).filter(emailValido)
      )).slice(0, 200);
      if (!validos.length) {
        return json(400, { ok: false, error: 'Nenhum e-mail válido informado.' });
      }
      const acessoAte = normalizarDataIso(body.acesso_ate);
      const observacao = String(body.observacao || '').trim().slice(0, 140);

      const rows = validos.map((email) => ({
        email,
        origem: 'mentor',
        acesso_ate: acessoAte,
        observacao,
        ativo: true
      }));
      const { error: upErr } = await admin.from('alunos_autorizados').upsert(rows, { onConflict: 'email' });
      if (upErr) return json(500, { ok: false, error: upErr.message });

      // Confirma automaticamente quem estava pendente ou em teste automático (3d legado ou 7d).
      const { data: pendentes } = await admin
        .from('perfis')
        .select('user_id, email')
        .eq('role', 'aluno')
        .or('status_acesso.eq.pendente,origem_acesso.in.(teste_3d,teste_7d)')
        .in('email', validos);

      let aprovadosAuto = 0;
      if (pendentes && pendentes.length) {
        const ids = pendentes.map((x) => x.user_id);
        const emailsAprov = pendentes.map((x) => x.email);
        const { error: apErr } = await admin
          .from('perfis')
          .update({
            status_acesso: 'ativo',
            acesso_ate: acessoAte,
            origem_acesso: 'pre_liberado'
          })
          .in('user_id', ids);
        if (!apErr) {
          aprovadosAuto = ids.length;
          await admin
            .from('alunos_autorizados')
            .update({ usado_em: new Date().toISOString() })
            .in('email', emailsAprov);
        }
      }

      return json(200, { ok: true, adicionados: validos.length, aprovados_auto: aprovadosAuto });
    }

    if (action === 'remover_autorizacao') {
      const email = String(body.email || '').trim().toLowerCase();
      if (!emailValido(email)) return json(400, { ok: false, error: 'E-mail inválido.' });
      const { error } = await admin.from('alunos_autorizados').delete().eq('email', email);
      if (error) return json(500, { ok: false, error: error.message });
      return json(200, { ok: true });
    }

    if (action === 'aprovar_aluno') {
      const userId = String(body.user_id || '').trim();
      if (!userId) return json(400, { ok: false, error: 'ID do aluno ausente.' });
      const acessoAte = normalizarDataIso(body.acesso_ate);
      const upd: Record<string, unknown> = {
        status_acesso: 'ativo',
        origem_acesso: 'aprovado_mentor',
        acesso_ate: acessoAte
      };
      const { data: alvo, error } = await admin
        .from('perfis')
        .update(upd)
        .eq('user_id', userId)
        .eq('role', 'aluno')
        .select('user_id, email, nome, status_acesso')
        .maybeSingle();
      if (error) return json(500, { ok: false, error: error.message });
      if (!alvo) return json(404, { ok: false, error: 'Aluno não encontrado.' });
      return json(200, { ok: true, aluno: alvo });
    }

    if (action === 'recusar_aluno') {
      const userId = String(body.user_id || '').trim();
      if (!userId) return json(400, { ok: false, error: 'ID do aluno ausente.' });
      const { data: alvo } = await admin
        .from('perfis')
        .select('user_id, role, status_acesso, origem_acesso')
        .eq('user_id', userId)
        .maybeSingle();
      if (!alvo || alvo.role !== 'aluno' || (alvo.status_acesso !== 'pendente' && !ORIGENS_TESTE.includes(alvo.origem_acesso))) {
        return json(400, { ok: false, error: 'Só é possível recusar contas pendentes ou ainda não confirmadas.' });
      }
      const { error } = await admin.auth.admin.deleteUser(userId);
      if (error) return json(500, { ok: false, error: error.message });
      return json(200, { ok: true });
    }

    if (action === 'atualizar_acesso') {
      const userId = String(body.user_id || '').trim();
      const statusAcesso = String(body.status_acesso || '');
      if (!userId || !['ativo', 'pausado', 'cancelado'].includes(statusAcesso)) {
        return json(400, { ok: false, error: 'Dados de acesso inválidos.' });
      }
      const upd: Record<string, unknown> = { status_acesso: statusAcesso };
      if (body.acesso_ate !== undefined) upd.acesso_ate = normalizarDataIso(body.acesso_ate);
      if (statusAcesso === 'cancelado') {
        upd.origem_acesso = 'cancelado_mentor';
      } else if (statusAcesso === 'ativo') {
        const { data: atual } = await admin
          .from('perfis')
          .select('origem_acesso')
          .eq('user_id', userId)
          .eq('role', 'aluno')
          .maybeSingle();
        if (atual && ORIGENS_TESTE.includes(atual.origem_acesso)) {
          upd.origem_acesso = 'aprovado_mentor';
        }
      }
      const { data: alvo, error } = await admin
        .from('perfis')
        .update(upd)
        .eq('user_id', userId)
        .eq('role', 'aluno')
        .select('user_id, email, nome, status_acesso, acesso_ate')
        .maybeSingle();
      if (error) return json(500, { ok: false, error: error.message });
      if (!alvo) return json(404, { ok: false, error: 'Aluno não encontrado.' });
      return json(200, { ok: true, aluno: alvo });
    }

    if (action === 'resetar_senha') {
      const userId = String(body.user_id || '').trim();
      if (!userId) return json(400, { ok: false, error: 'ID do aluno ausente.' });
      const { data: alvo } = await admin
        .from('perfis')
        .select('user_id, email, nome, role')
        .eq('user_id', userId)
        .eq('role', 'aluno')
        .maybeSingle();
      if (!alvo) return json(404, { ok: false, error: 'Aluno não encontrado.' });

      const senhaTemp = gerarSenhaTemp();
      const { error: uErr } = await admin.auth.admin.updateUserById(userId, { password: senhaTemp });
      if (uErr) return json(500, { ok: false, error: uErr.message });

      await admin.from('perfis').update({ precisa_trocar_senha: true }).eq('user_id', userId);
      return json(200, {
        ok: true,
        senha_temporaria: senhaTemp,
        email: alvo.email,
        nome: alvo.nome
      });
    }

    if (action === 'exportar_turma') {
      const [pRes, eRes, aRes] = await Promise.all([
        admin.from('perfis').select('*').order('created_at', { ascending: true }),
        admin.from('estados_alunos').select('*'),
        admin.from('alunos_autorizados').select('*').order('created_at', { ascending: true })
      ]);
      if (pRes.error) return json(500, { ok: false, error: pRes.error.message });
      if (eRes.error) return json(500, { ok: false, error: eRes.error.message });
      if (aRes.error) return json(500, { ok: false, error: aRes.error.message });
      return json(200, {
        ok: true,
        app: 'promover_enem_turma',
        exportado: new Date().toISOString(),
        perfis: pRes.data || [],
        estados: eRes.data || [],
        autorizados: aRes.data || []
      });
    }

    return json(400, { ok: false, error: 'Ação desconhecida: ' + action });
  } catch (err) {
    return json(500, { ok: false, error: err instanceof Error ? err.message : 'Erro interno.' });
  }
});
