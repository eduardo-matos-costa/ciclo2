// Edge Function pública: cadastro-aluno
// Deploy com: supabase functions deploy cadastro-aluno --no-verify-jwt
// Permite que o aluno crie a própria conta na tela de login sem depender do SMTP limitado do plano Free.
// - Se o e-mail estiver em public.alunos_autorizados (ativo = true): nasce 'ativo' confirmado (pre_liberado).
// - Caso contrário: nasce 'ativo' automaticamente por 7 dias (origem 'teste_7d') e expira/cancela após 168h se o mentor não confirmar.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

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

function normalizarWhats(raw: unknown): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 13) return '';
  if (digits.length === 10 || digits.length === 11) return '55' + digits;
  return digits;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json(405, { ok: false, error: 'Método não permitido.' });

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (!supabaseUrl || !serviceKey) {
    return json(500, { ok: false, error: 'Servidor Supabase não configurado.' });
  }

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return json(400, { ok: false, error: 'Corpo da requisição inválido.' });
  }

  const nome = String(payload.nome || '').trim().replace(/\s+/g, ' ').slice(0, 120);
  const email = String(payload.email || '').trim().toLowerCase();
  const senha = String(payload.senha || '');
  const whatsapp = normalizarWhats(payload.whatsapp);

  if (nome.length < 3 || nome.split(' ').length < 2) {
    return json(400, { ok: false, error: 'Informe seu nome completo (nome e sobrenome).' });
  }
  if (!whatsapp) {
    return json(400, { ok: false, error: 'Informe um número de WhatsApp válido com DDD.' });
  }
  if (!emailValido(email)) {
    return json(400, { ok: false, error: 'Informe um e-mail válido.' });
  }
  if (senha.length < 6 || senha.length > 72) {
    return json(400, { ok: false, error: 'A senha precisa ter entre 6 e 72 caracteres.' });
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  // Verifica se o e-mail já foi pré-liberado pelo mentor (ou webhook futuro).
  const { data: aut } = await admin
    .from('alunos_autorizados')
    .select('email, origem, acesso_ate, gateway_id, ativo')
    .eq('email', email)
    .eq('ativo', true)
    .maybeSingle();

  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
    user_metadata: { nome, whatsapp }
  });

  if (createErr || !created?.user) {
    const msg = String(createErr?.message || '').toLowerCase();
    if (msg.includes('already') || msg.includes('registered') || msg.includes('exists') || createErr?.status === 422) {
      return json(409, {
        ok: false,
        error: 'Este e-mail já tem conta cadastrada. Use a aba "Entrar" ou peça ao professor para redefinir sua senha.'
      });
    }
    return json(400, { ok: false, error: createErr?.message || 'Não foi possível criar a conta.' });
  }

  const DIAS_TESTE = 7;

  const userId = created.user.id;
  const preLiberado = !!aut;
  const statusAcesso = 'ativo';
  const acessoAte = preLiberado
    ? (aut.acesso_ate || null)
    : new Date(Date.now() + DIAS_TESTE * 24 * 60 * 60 * 1000).toISOString();
  const origemAcesso = preLiberado
    ? (aut.origem === 'mentor' ? 'pre_liberado' : String(aut.origem || 'pre_liberado'))
    : 'teste_7d';

  const { error: perfilErr } = await admin.from('perfis').insert({
    user_id: userId,
    email,
    nome,
    whatsapp,
    role: 'aluno',
    status_acesso: statusAcesso,
    acesso_ate: acessoAte,
    precisa_trocar_senha: false,
    origem_acesso: origemAcesso,
    gateway_id: preLiberado ? (aut.gateway_id || null) : null,
    resumo: {}
  });

  if (perfilErr) {
    await admin.auth.admin.deleteUser(userId).catch(() => {});
    return json(500, { ok: false, error: 'Erro ao criar perfil do aluno.' });
  }

  await admin.from('estados_alunos').insert({
    user_id: userId,
    estado_json: null,
    versao: 0,
    conteudo_hash: ''
  });

  if (preLiberado) {
    await admin
      .from('alunos_autorizados')
      .update({ usado_em: new Date().toISOString() })
      .eq('email', email);
  }

  return json(200, {
    ok: true,
    status_acesso: statusAcesso,
    acesso_ate: acessoAte,
    origem_acesso: origemAcesso,
    nome,
    email,
    whatsapp
  });
});
