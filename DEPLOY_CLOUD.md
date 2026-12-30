# Guia de Deploy em Nuvem — Supabase + Cloudflare Pages

Tempo estimado: **~10 minutos**. Custo inicial: **R$ 0/mês** dentro das regras de uso comercial do Cloudflare Pages Free e do Supabase Free (ideal para 50 a 300+ alunos/dia).

> **Status atual (em produção):** a camada de nuvem já está **ativa em `main`** (commit `0c36884`, `?v=20261229cloud8`) no projeto Supabase Free (`sa-east-1`, São Paulo) e publicada na Cloudflare Pages Free:
> - **App do aluno:** `https://promover-enem.pages.dev`
> - **Painel do mentor:** `https://promover-enem.pages.dev/professor` (`/professor.html` redireciona via 308 para `/professor`)
> - **Tag local preservada:** `v1.0-local` (`88afdd0`) — última versão 100% local antes da nuvem.
> - **Documentação relacionada:** [`agente.md`](agente.md) (regras e arquitetura) · [`RASTREABILIDADE.md`](RASTREABILIDADE.md) (histórico completo, requisitos, segurança e ADRs).

> **Modo local preservado:** enquanto `js/config-cloud.js` estiver com `url` e `anonKey` vazias, o app funciona **100% no modo local** (igual à tag `v1.0-local`). A nuvem só liga quando você preencher as duas chaves públicas.

---

## Passo 1 — Criar o projeto no Supabase

1. Acesse [supabase.com](https://supabase.com), crie uma conta gratuita e clique em **New project**.
2. Escolha um nome (ex.: `promover-enem`), defina uma senha forte para o Postgres e selecione a região **South America (São Paulo)**.
3. Aguarde ~2 minutos até o projeto ficar ativo.

---

## Passo 2 — Rodar o banco de dados (`supabase/schema.sql`)

1. No painel lateral do Supabase, abra **SQL Editor** → **New query**.
2. Copie **todo** o conteúdo de [`supabase/schema.sql`](supabase/schema.sql), cole no editor e clique em **Run**.
3. Confirme que não apareceu nenhum erro (as tabelas `alunos_autorizados`, `perfis` e `estados_alunos` e a RPC `salvar_estado_aluno` serão criadas com RLS ativado).

---

## Passo 3 — Bloquear cadastros públicos e criar sua conta de Mentor

1. No menu lateral: **Authentication** → **Providers** → **Email**:
   - Deixe **Enable Email provider** ligado.
   - Em **Authentication** → **Sign In / Providers** (ou **Settings**), **desligue** `Allow new users to sign up` *(todos os cadastros de alunos passam pela Edge Function segura `cadastro-aluno`)*.
2. Em **Authentication** → **Users** → **Add user** → **Create new user**:
   - Digite o **seu e-mail** de mentor e uma senha forte.
   - Marque **Auto Confirm User** → **Create user**.
3. Volte ao **SQL Editor** e rode (substituindo pelo seu e-mail):
   ```sql
   insert into public.perfis (user_id, email, nome, role, status_acesso, origem_acesso)
   select id, lower(email), coalesce(raw_user_meta_data->>'nome', 'Mentor Promover'), 'mentor', 'ativo', 'mentor'
   from auth.users
   where lower(email) = 'SEU_EMAIL_DE_MENTOR@EXEMPLO.COM'
   on conflict (user_id) do update
   set role = 'mentor', status_acesso = 'ativo', acesso_ate = null;
   ```

---

## Passo 4 — Publicar as 2 Edge Functions

Você pode publicar pelo **Dashboard** (**Edge Functions → Deploy a new function → Via Editor**) ou pela CLI do Supabase.

> **Dashboard (recomendado no Windows):** na função `cadastro-aluno`, após publicar, abra os detalhes/configurações da função e **desligue** a verificação de JWT (*Enforce JWT Verification* / *Verify JWT with legacy secret*). Na função `mentor-alunos`, mantenha a verificação de JWT **ligada**.

> **CLI do Supabase:** **não** use `npm i -g supabase` (a instalação global via npm não é suportada). Use `npx supabase ...` (ou `scoop install supabase` no Windows):

```bash
npx supabase login
npx supabase link --project-ref SEU_PROJECT_REF

# Função pública de cadastro (1º acesso, sem depender de SMTP)
npx supabase functions deploy cadastro-aluno --no-verify-jwt

# Função administrativa do mentor (exige JWT + role = 'mentor')
npx supabase functions deploy mentor-alunos
```

> As variáveis `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` já são injetadas automaticamente pelo Supabase nas Edge Functions. **Nunca** coloque `service_role` em arquivos do front-end ou no GitHub!

---

## Passo 5 — Preencher `js/config-cloud.js`

No painel do Supabase, vá em **Project Settings** → **API** e copie:
- **Project URL** (`https://xxxxxxxx.supabase.co`)
- **anon / public key** *(é pública por design — a segurança real está no RLS do banco)*

Cole em `js/config-cloud.js`:

```js
window.PROMOVER_CLOUD_CONFIG = {
  url: 'https://xxxxxxxx.supabase.co',
  anonKey: 'eyJ...',
  modoVisitante: false // mude para true se quiser link "Testar sem conta" na tela de login
};
```

> **Cache do PWA (`?v=` obrigatório!):** o `sw.js` serve arquivos com `?v=` em modo *cache-first*. Depois de preencher `js/config-cloud.js`, troque a versão `?v=` (ex.: `20261229cloud1` → `20261229cloud2`) em `index.html`, `professor.html` e `sw.js` (inclusive no `CACHE`), e rode `node scripts/validar.js` antes de fazer commit e push. Sem isso, navegadores que já abriram o site continuarão carregando a configuração vazia em cache.

Depois faça `git commit` e `git push` na branch que será publicada.

---

## Passo 6 — Publicar no Cloudflare Pages (uso comercial liberado + banda ilimitada)

1. Crie uma conta gratuita em [dash.cloudflare.com](https://dash.cloudflare.com).
2. Vá em **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Conecte o repositório **privado** `eduardo-matos-costa/ciclo2`.
4. Configure o build:
   - **Production branch:** `main` (depois de fazer merge de `feat/supabase-login`)
   - **Framework preset:** `None`
   - **Build command:** *(deixe em branco)*
   - **Build output directory:** `/` *(ou `.`)*
5. Clique em **Save and Deploy**.
   - **Teste antes do merge:** teste primeiro pelo link de **prévia (preview)** da branch `feat/supabase-login` gerado pela Cloudflare Pages e só faça merge na `main` quando confirmar que tudo está funcionando na nuvem.
6. *(Opcional)* Em **Custom domains**, conecte `app.suamentoria.com.br` com HTTPS automático.

---

## Operação e Limites do Plano Gratuito (Custo R$ 0/mês)

- **Regra fixa de custo:** este projeto opera exclusivamente em **Cloudflare Pages Free** + **Supabase Free**. Nunca ative add-ons, cartão de crédito ou trials pagos.
- **Pausa automática do Supabase Free:** projetos gratuitos pausam após **7 dias sem atividade**. Caso aconteça, basta abrir o painel do Supabase e clicar em **Restore project** (nenhum dado é perdido).
- **Backup semanal obrigatório:** o plano Supabase Free **não** oferece backup automático diário. Clique em **Backup completo da turma (.json)** na aba `👥 Turma` do painel `/professor` toda semana e guarde em local seguro.
- **Economia de egress já ativa:** `baixarVersaoRemota()` em `js/cloud.js` verifica `versao`/`conteudo_hash` antes de baixar o `estado_json` completo (~95% menos leitura em reaberturas).
- **Domínio próprio (opcional):** use `*.pages.dev` gratuitamente até decidir conectar domínio próprio em *Custom domains* na Cloudflare Pages.
- **Redirect 308 da Cloudflare + Cache PWA:** `sw.js` usa `fetch` redirect-safe no `install`, `no-cache` para navegações HTML e `updateViaCache: 'none'` com reload automático ao ativar nova versão `?v=`.

---

## Passo 7 — Como gerenciar os alunos no dia a dia

1. Acesse `https://seu-dominio/professor.html` e entre com sua conta de mentor.
2. **Aba `✅ E-mails pré-liberados`:** cole os 50 e-mails (um por linha ou separados por vírgula), defina uma validade opcional e clique em **Liberar e-mails**. Quando esses alunos acessarem **"Criar conta"** na tela de login, eles entram **na hora**.
3. **Aba `⏳ Aguardando confirmação`:** novos alunos que criam conta sem pré-liberação entram automaticamente com **3 dias de acesso liberado**. Aqui você confirma o acesso definitivo com 1 clique — caso contrário, após 3 dias a conta é cancelada automaticamente (com o progresso preservado).
4. **Aba `👥 Turma`:** acompanhe KPIs, abra o relatório completo de qualquer aluno, pause/ative acessos, gere **senha temporária** se alguém esquecer a senha e exporte **CSV** ou **Backup completo da turma (.json)** toda semana *(recomendado no Supabase Free, que não tem backup automático)*.

---

## Futuro: Como ativar pagamento automático (Cartão / Pix)

As tabelas já possuem `status_acesso`, `acesso_ate` e `gateway_id`. Quando decidir cobrar dentro do fluxo:
1. Use um checkout hospedado (**Asaas**, **Mercado Pago Checkout Pro**, **Stripe Checkout**, **Kiwify** ou **Hotmart**) — o cartão nunca passa pelo seu site nem pela Cloudflare.
2. Crie uma nova Edge Function `supabase/functions/webhook-pagamento/index.ts` que valida a assinatura secreta do gateway:
   - **Compra aprovada / renovada:** faz upsert em `alunos_autorizados` (`ativo: true`, `acesso_ate: +30d/+3d`) e, se o aluno já existir em `perfis`, atualiza `status_acesso = 'ativo'` e `acesso_ate`.
   - **Assinatura atrasada / reembolsada / cancelada:** atualiza `perfis.status_acesso = 'pausado'` ou `'cancelado'` (o progresso do aluno fica preservado).
