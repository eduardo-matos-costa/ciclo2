-- Promover ENEM (ciclo2)
-- Schema Supabase (Postgres) — Idempotente
-- Modelo: Pré-liberação + Fila de aprovação + Sincronização otimista (pronto para pagamentos futuros)
--
-- COMO USAR:
-- 1. Crie um projeto gratuito no Supabase (https://supabase.com).
-- 2. Cole todo este arquivo em SQL Editor → New query → Run.
-- 3. Em Authentication → Providers → Email, mantenha Email ativado e DESLIGUE "Enable Sign Ups"
--    (os cadastros passam exclusivamente pela Edge Function segura "cadastro-aluno").
-- 4. Crie a sua conta de mentor em Authentication → Users → Add user (e-mail + senha + Auto Confirm).
-- 5. Rode o UPDATE comentado no final deste arquivo substituindo pelo seu e-mail.

-- =====================================================================
-- 1. TABELAS
-- =====================================================================

-- Lista de e-mails pré-liberados pelo mentor (ou por webhook de pagamento futuro).
create table if not exists public.alunos_autorizados (
  email text primary key check (email = lower(btrim(email)) and position('@' in email) > 1),
  nome_sugerido text not null default '',
  origem text not null default 'mentor',
  acesso_ate timestamptz,
  gateway_id text,
  observacao text not null default '',
  ativo boolean not null default true,
  usado_em timestamptz,
  created_at timestamptz not null default now()
);

-- Perfis e resumo leve da turma (listar 50 alunos consome ~12 KB em vez de baixar 50 JSONs completos).
create table if not exists public.perfis (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique check (email = lower(btrim(email))),
  nome text not null default '',
  whatsapp text not null default '',
  role text not null default 'aluno' check (role in ('aluno', 'mentor')),
  status_acesso text not null default 'pendente' check (status_acesso in ('pendente', 'ativo', 'pausado', 'cancelado')),
  acesso_ate timestamptz,
  precisa_trocar_senha boolean not null default false,
  origem_acesso text not null default 'cadastro',
  gateway_id text,
  resumo jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Estado completo do ciclo do aluno (espelho de promover_enem_v1).
create table if not exists public.estados_alunos (
  user_id uuid primary key references public.perfis(user_id) on delete cascade,
  estado_json jsonb,
  versao integer not null default 0,
  conteudo_hash text not null default '',
  updated_at timestamptz not null default now()
);

create index if not exists idx_perfis_role_status
  on public.perfis (role, status_acesso, updated_at desc);

-- Garante compatibilidade ao re-executar o schema em bancos existentes.
alter table public.perfis add column if not exists whatsapp text not null default '';

create index if not exists idx_alunos_aut_ativo
  on public.alunos_autorizados (ativo, created_at desc);

-- =====================================================================
-- 2. FUNÇÕES AUXILIARES E TRIGGERS
-- =====================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Funções SECURITY DEFINER para evitar recursão infinita em políticas RLS.
create or replace function public.is_mentor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.perfis p
    where p.user_id = auth.uid()
      and p.role = 'mentor'
      and p.status_acesso = 'ativo'
  );
$$;

create or replace function public.aluno_tem_acesso(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.perfis p
    where p.user_id = uid
      and p.status_acesso = 'ativo'
      and (p.acesso_ate is null or p.acesso_ate >= now())
  );
$$;

-- Impede que um aluno altere privilégios, status de acesso, validade ou dados de pagamento.
create or replace function public.proteger_colunas_perfil()
returns trigger
language plpgsql
as $$
begin
  if auth.uid() is not null and not public.is_mentor() then
    if new.user_id is distinct from old.user_id
      or new.email is distinct from old.email
      or new.role is distinct from old.role
      or new.status_acesso is distinct from old.status_acesso
      or new.acesso_ate is distinct from old.acesso_ate
      or new.origem_acesso is distinct from old.origem_acesso
      or new.gateway_id is distinct from old.gateway_id
    then
      raise exception 'Apenas o mentor pode alterar permissoes ou status de acesso.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_perfis_updated_at on public.perfis;
create trigger trg_perfis_updated_at
before update on public.perfis
for each row execute function public.set_updated_at();

drop trigger if exists trg_estados_updated_at on public.estados_alunos;
create trigger trg_estados_updated_at
before update on public.estados_alunos
for each row execute function public.set_updated_at();

drop trigger if exists trg_perfis_proteger_colunas on public.perfis;
create trigger trg_perfis_proteger_colunas
before update on public.perfis
for each row execute function public.proteger_colunas_perfil();

-- =====================================================================
-- 3. ROW LEVEL SECURITY (RLS)
-- =====================================================================

alter table public.alunos_autorizados enable row level security;
alter table public.perfis enable row level security;
alter table public.estados_alunos enable row level security;

-- alunos_autorizados: apenas mentores leem e gerenciam.
drop policy if exists "alunos_aut_mentor_all" on public.alunos_autorizados;
create policy "alunos_aut_mentor_all"
  on public.alunos_autorizados
  for all
  to authenticated
  using (public.is_mentor())
  with check (public.is_mentor());

-- perfis: aluno lê/atualiza apenas a própria linha (colunas sensíveis protegidas por trigger);
-- mentor lê e gerencia todos os perfis.
drop policy if exists "perfis_select_proprio_ou_mentor" on public.perfis;
create policy "perfis_select_proprio_ou_mentor"
  on public.perfis
  for select
  to authenticated
  using (auth.uid() = user_id or public.is_mentor());

drop policy if exists "perfis_update_proprio_ou_mentor" on public.perfis;
create policy "perfis_update_proprio_ou_mentor"
  on public.perfis
  for update
  to authenticated
  using (auth.uid() = user_id or public.is_mentor())
  with check (auth.uid() = user_id or public.is_mentor());

-- estados_alunos: aluno só lê/grava o próprio progresso se estiver com acesso ativo e válido;
-- mentor lê todos.
drop policy if exists "estados_select_proprio_ou_mentor" on public.estados_alunos;
create policy "estados_select_proprio_ou_mentor"
  on public.estados_alunos
  for select
  to authenticated
  using (
    public.is_mentor()
    or (auth.uid() = user_id and public.aluno_tem_acesso(auth.uid()))
  );

drop policy if exists "estados_insert_proprio" on public.estados_alunos;
create policy "estados_insert_proprio"
  on public.estados_alunos
  for insert
  to authenticated
  with check (auth.uid() = user_id and public.aluno_tem_acesso(auth.uid()));

drop policy if exists "estados_update_proprio" on public.estados_alunos;
create policy "estados_update_proprio"
  on public.estados_alunos
  for update
  to authenticated
  using (auth.uid() = user_id and public.aluno_tem_acesso(auth.uid()))
  with check (auth.uid() = user_id and public.aluno_tem_acesso(auth.uid()));

-- =====================================================================
-- 4. RPC ATÔMICA DE SALVAMENTO COM CONTROLE OTIMISTA DE VERSÃO
-- =====================================================================

create or replace function public.salvar_estado_aluno(
  p_estado jsonb,
  p_hash text,
  p_versao_esperada integer,
  p_resumo jsonb default '{}'::jsonb,
  p_nome text default null
)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_atual integer;
  v_upd timestamptz;
  v_nova integer;
begin
  if v_uid is null then
    raise exception 'Nao autenticado.' using errcode = '42501';
  end if;

  if not public.aluno_tem_acesso(v_uid) then
    raise exception 'Acesso pausado ou expirado.' using errcode = '42501';
  end if;

  insert into public.estados_alunos (user_id, estado_json, versao, conteudo_hash)
  values (v_uid, null, 0, '')
  on conflict (user_id) do nothing;

  select versao, updated_at
    into v_atual, v_upd
    from public.estados_alunos
   where user_id = v_uid
     for update;

  if p_versao_esperada is not null and v_atual <> p_versao_esperada then
    return jsonb_build_object(
      'ok', false,
      'conflito', true,
      'versao_atual', v_atual,
      'updated_at', v_upd
    );
  end if;

  v_nova := v_atual + 1;

  update public.estados_alunos
     set estado_json = p_estado,
         conteudo_hash = coalesce(p_hash, ''),
         versao = v_nova,
         updated_at = now()
   where user_id = v_uid
   returning updated_at into v_upd;

  update public.perfis
     set resumo = coalesce(p_resumo, '{}'::jsonb),
         nome = coalesce(nullif(btrim(p_nome), ''), nome)
   where user_id = v_uid;

  return jsonb_build_object(
    'ok', true,
    'versao', v_nova,
    'updated_at', v_upd
  );
end;
$$;

grant execute on function public.salvar_estado_aluno(jsonb, text, integer, jsonb, text) to authenticated;

-- =====================================================================
-- 5. PROMOVER PRIMEIRO MENTOR (substitua o e-mail e rode após criar o usuário em Auth)
-- =====================================================================
-- insert into public.perfis (user_id, email, nome, role, status_acesso, origem_acesso)
-- select id, lower(email), coalesce(raw_user_meta_data->>'nome', 'Mentor Promover'), 'mentor', 'ativo', 'mentor'
-- from auth.users
-- where lower(email) = 'SEU_EMAIL_DE_MENTOR@EXEMPLO.COM'
-- on conflict (user_id) do update
-- set role = 'mentor', status_acesso = 'ativo', acesso_ate = null;
