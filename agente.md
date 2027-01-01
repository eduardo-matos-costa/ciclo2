# Guia para Agentes de IA — Promover ENEM (`ciclo2`)

> **Leia este arquivo inteiro antes de alterar qualquer código.** Ele reúne a arquitetura, as regras invioláveis, os contratos de dados e o fluxo de QA deste repositório para que qualquer IA ou desenvolvedor continue o trabalho sem quebrar o aplicativo.

---

## 1. Produto e Restrições Críticas

- **Nome:** Promover ENEM (`ciclo2`).
- **Idioma da UI e da comunicação:** Português do Brasil (`pt-BR`).
- **Privacidade do repositório:** **NUNCA** altere a visibilidade/privacidade do repositório no GitHub.
- **Git seguro:** A branch `main` está em **produção com a camada de nuvem Supabase** (publicada na Cloudflare Pages em `https://promover-enem.pages.dev` e `/professor`, versão `?v=20261231cloud16`). A tag anotada **`v1.0-local`** (`88afdd0`) preserva a última versão 100% local e **nunca** deve ser removida ou alterada. Para histórico detalhado, consulte [`RASTREABILIDADE.md`](./RASTREABILIDADE.md).
- **Regra fixa de custo (R$ 0/mês):** use **somente** **Cloudflare Pages Free** + **Supabase Free** (sem add-ons, cartão de crédito, trial pago ou migração de provedor sem aprovação explícita).
- **Segredos:** **NUNCA** grave `service_role`, tokens ou chaves privadas no frontend, em `js/config-cloud.js` ou em commits. `js/config-cloud.js` recebe apenas `url` e `anonKey` (pública).
- **Hospedagem em produção:** **Cloudflare Pages Free** (permite uso comercial, banda e requisições estáticas ilimitadas; proíbe apenas processar cartão diretamente — pagamentos futuros devem usar checkout hospedado + webhook).

---

## 2. Stack e Filosofia (Zero-Build)

- **Vanilla HTML5 + CSS3 + JavaScript ES5/ES6 leve**, SPA com roteamento por hash (`#/...`) + PWA (`manifest.json` + `sw.js`).
- **Sem build, sem bundler, sem `npm install` obrigatório** para rodar o site.
- **Dependência vendorizada única:** `js/vendor/chart.umd.min.js`.
- **Cliente Supabase próprio:** `js/supabase-lite.js` (zero CDN externa, funciona offline no PWA).
- **Ativação condicional da nuvem:** enquanto `window.PROMOVER_CLOUD_CONFIG.url` e `.anonKey` em `js/config-cloud.js` estiverem vazios, **100% do app funciona no modo local original** (aluno + `professor.html` com carteira local `#c=...`).

---

## 3. Mapa Completo do Repositório

| Caminho | Papel |
|---|---|
| `index.html` | Entrada do aluno (SPA + PWA) |
| `professor.html` | Painel do mentor (modo local legado `#c=` **ou** painel autenticado em nuvem) |
| `manifest.json` | Manifesto PWA |
| `sw.js` | Service Worker (`CACHE`, `CORE`, cache-first para `?v=`/`/img/`, network-first com `no-cache` para HTML, install redirect-safe para 308 da Cloudflare e auto-update em `controllerchange`) |
| `css/style.css` | Estilos principais, 7 temas, All Black Alto Contraste, classes `.auth-*` e `.prof-*` |
| `css/mobile.css` | Ajustes responsivos mobile — **ATENÇÃO: usa CRLF (`\r\n`)** |
| `js/mapa.js` | Catálogo ENEM (`window.MAPA`): áreas, matérias, 90 assuntos, 87 questões diagnósticas, pesos, `inc`, `notaInc`, `nivel`, `prereqs` |
| `js/motor.js` | Núcleo lógico (`window.MOTOR`): estado, migração v2, prioridades, voltas, caderno de erros, TRI, payload v3, `E.hashConteudo`, `E.resumoCarteira`, `E.setStorageKey` |
| `js/temas.js` | 7 predefinições de tema (`window.TEMAS`), cores fixas do ENEM e cores de gráficos |
| `js/config-cloud.js` | Configuração pública `window.PROMOVER_CLOUD_CONFIG` (`url`, `anonKey`, `modoVisitante`) |
| `js/supabase-lite.js` | Cliente REST Supabase (`window.SUPABASE_LITE`): Auth, auto-refresh com mutex, PostgREST, RPC e Edge Functions |
| `js/cloud.js` | Camada local-first (`window.CLOUD`): login, cadastro 1º acesso, troca obrigatória de senha, teste 7 dias + expiração em sessão, migração do legado, `baixarVersaoRemota()` (otimização de egress), conflito otimista, debounce 4s, sync online/visibility |
| `js/ui.js` | Utilitários de UI (`window.APP`): `A.salvar(opts)` (funil único), `A.shell`, modais, toast, `#btnConta`, `#btnFogo`, `#btnSom` e feedback padrão em `A.questao()` |
| `js/motivacao.js` | Dopamina saudável (`window.MOTIVACAO` / `A.motivacao`): micro-sons Web Audio (0 KB), feedback flutuante, conquistas reais (8 marcos) e gerador de cards PNG `4:5` (`<canvas>`) pros Stories/WhatsApp |
| `js/temas-redacao.js` | 13 propostas oficiais de redação do ENEM (2020–2026) — folhas reais do PDF |
| `js/lembretes.js` | Rotina de estudo/redação e notificações |
| `js/tutorial.js` | Tour didático para novos alunos |
| `js/onboarding.js` | Cadastro inicial do ciclo + Simulado Diagnóstico (com embaralhamento e variantes por slot) |
| `js/painel.js` | Views `painel`, `ciclo` e `biblioteca` (atenção: chama `A.salvar()` em renders!) |
| `js/missao.js` | View `missao/<id>` e caderno de erros / revisão espaçada |
| `js/simulados.js` | View `simulados` (registro ENEM + mini-simulados de retenção) |
| `js/dominio.js` | View `dominio` (autoavaliação assunto por assunto: Domino / Médio / Dificuldade) |
| `js/mobile.js` | Shell/tabbar mobile e menu "Mais" — **ATENÇÃO: usa CRLF (`\r\n`)** |
| `js/app.js` | Views `redacao`, `enviar`, `erros`, roteador hash `A.router()` e boot via `CLOUD.iniciarApp` |
| `js/professor.js` | Painel do mentor (4 abas na nuvem + fallback legado `#c=...`) |
| `missoes/<id>.js` | 90 módulos de conteúdo (`window.MISSOES[id]`): 224 resolvidos + 560 praticar (todas as 355 questões ENEM da apostila cobertas), teoria, fórmulas, dicas, pegadinhas e checagem |
| `img/` | Ícones PWA, 63 ilustrações de teoria/questões (`54 WebP` + `9 SVG`) e 13 folhas/thumbs de redação (`img/redacao/`) |
| `supabase/schema.sql` | Schema idempotente Postgres, triggers, RLS e RPC `salvar_estado_aluno` |
| `supabase/functions/cadastro-aluno/index.ts` | Edge Function pública (`--no-verify-jwt`) para cadastro sem SMTP |
| `supabase/functions/mentor-alunos/index.ts` | Edge Function autenticada do mentor (8 ações administrativas) |
| `scripts/validar.js` | Script permanente de QA (conteúdo, imagens, payload v3, `?v=`, `sw.js CORE`, arquivos obrigatórios) |
| `AGENTS.md` | Ponteiro curto de entrada para agentes de IA |
| `RASTREABILIDADE.md` | Matriz completa de rastreabilidade (releases Git, RF/RNF, segurança, 139 questões, contratos e ADRs) |
| `DEPLOY_CLOUD.md` | Passo a passo de ativação e operação no Supabase Free e Cloudflare Pages Free |
| `apresentacao.md` / `apresentacao.pdf` | Documentação completa da plataforma (ambos atualizados na versão `20261229cloud8`) |

---

## 4. Ordem Crítica de Carregamento de Scripts

### `index.html`
1. `js/mapa.js`
2. `js/motor.js`
3. `js/vendor/chart.umd.min.js` (`defer`)
4. `js/temas.js`
5. `js/config-cloud.js`
6. `js/supabase-lite.js`
7. `js/cloud.js`
8. `js/ui.js` *(precisa de `MOTOR`, `TEMAS` e `CLOUD`)*
9. `js/motivacao.js` *(precisa de `MOTOR` e `APP`)*
10. `js/temas-redacao.js`
11. `js/lembretes.js`
12. `js/tutorial.js`
13. `js/onboarding.js`
14. `js/painel.js`
15. `js/missao.js`
16. `js/simulados.js`
17. `js/dominio.js`
18. `js/mobile.js`
19. `js/app.js` *(inicia `window.CLOUD.iniciarApp(...)` e seta `window.APP_OK = true`)*

### `professor.html`
1. `js/mapa.js`
2. `js/motor.js`
3. `js/vendor/chart.umd.min.js` (`defer`)
4. `js/temas.js`
5. `js/config-cloud.js`
6. `js/supabase-lite.js`
7. `js/cloud.js`
8. `js/professor.js`

---

## 5. Chaves de `localStorage` e Rotas da SPA

### Chaves `localStorage`
- `promover_enem_v1`: estado local legado (e origem oferecida na migração para nuvem).
- `promover_enem_u_<uid>`: estado isolado por usuário autenticado na nuvem.
- `promover_sync_u_<uid>`: metadados de sync (`{ versao, hash, dirty, lastSyncAt }`).
- `promover_perfil_u_<uid>`: cache do perfil para abertura instantânea offline-first.
- `promover_auth_v1`: sessão Supabase (`access_token`, `refresh_token`, `expires_at`, `user`).
- `promover_tema`: id do tema ativo (`allblack`, `light`, `sepia`, `menta`, `dark`, `oceano`, `roxo`).
- `promover_prof_v1`: carteira local do professor (usada somente no modo legado sem nuvem).

### Rotas da SPA (`index.html#/`)
- `#/` (ou `#/painel`): painel principal
- `#/perfil`: refazer/editar onboarding
- `#/teste`: simulado diagnóstico inicial
- `#/ciclo`: voltas e fila do ciclo
- `#/dominio`: autoavaliação assunto por assunto
- `#/biblioteca`: catálogo completo das 90 missões
- `#/simulados`: simulados ENEM e mini-simulados de retenção
- `#/missao/<id>`: missão de estudo completa
- `#/erros`: caderno de erros e revisão espaçada
- `#/redacao`: propostas oficiais (2020–2026) + histórico/correção
- `#/enviar` (ou `#/enviar/<tipo>`): relatório/código `#c=...` e backup `.json`

---

## 6. Arquitetura em Nuvem (Supabase — Pré-liberação + Fila de Aprovação)

### Fluxo de conta (sem depender de SMTP) e otimização de egress
- A tela de login (`js/cloud.js`) possui abas **`Entrar`** e **`Criar conta (1º acesso)`**.
- O cadastro chama a Edge Function pública **`cadastro-aluno`** (`--no-verify-jwt`), que valida nome completo (≥2 palavras), e-mail e senha (6–72 caracteres), cria o usuário com `email_confirm: true` e verifica `public.alunos_autorizados`:
  - E-mail pré-liberado (`ativo = true`) → `status_acesso = 'ativo'` confirmado (`origem_acesso = 'pre_liberado'`, `acesso_ate = null` ou validade da lista).
  - E-mail não pré-liberado → `status_acesso = 'ativo'` automaticamente por **7 dias** (`origem_acesso = 'teste_7d'`, `acesso_ate = now() + 168h`; mantém retrocompatibilidade com contas antigas `teste_3d`). Se o mentor não confirmar em 7 dias, o acesso é bloqueado pelo RLS, encerrado em sessão pelo `js/cloud.js` e marcado como `'cancelado'` ao abrir o painel `/professor` (progresso preservado). Ao confirmar em `/professor` (`aprovar_aluno`), `acesso_ate` vira **`NULL`** (acesso definitivo).
- **Economia de egress Supabase Free:** `baixarVersaoRemota()` em `js/cloud.js` consulta apenas `versao`, `conteudo_hash` e `updated_at` antes de baixar o `estado_json` completo — reduzindo ~95% das leituras em sessões recorrentes.
- **URL limpa na Cloudflare Pages:** `professor.html` redireciona (308) para `/professor`. Por isso o `sw.js` usa `fetch` redirect-safe no `install`, `cache: 'no-cache'` em navegações e `updateViaCache: 'none'` com reload automático em `controllerchange`.
- **Em Authentication → Providers → Email no Supabase**, mantenha *"Enable Sign Ups"* **desligado** para impedir criação direta fora da Edge Function.
- **Pronto para pagamentos futuros:** colunas `status_acesso`, `acesso_ate` e `gateway_id` já existem em `alunos_autorizados` e `perfis` para conexão futura com checkout hospedado + webhook (Asaas, Mercado Pago, Stripe, Kiwify).

### Tabelas (`supabase/schema.sql`)
- `public.alunos_autorizados`: lista de e-mails pré-liberados (somente mentor lê/edita via RLS).
- `public.perfis`: perfil, `role` (`aluno` | `mentor`), `status_acesso` (`pendente` | `ativo` | `pausado` | `cancelado`), `acesso_ate`, `precisa_trocar_senha`, `origem_acesso`, `gateway_id` e `resumo` jsonb leve (evita baixar 50 JSONs completos ao listar a turma).
- `public.estados_alunos`: `estado_json` jsonb completo, `versao` (lock otimista), `conteudo_hash`, `updated_at`.

### Segurança e RPCs
- `public.is_mentor()` e `public.aluno_tem_acesso(uid)` são `SECURITY DEFINER` (evitam recursão RLS).
- Trigger `public.proteger_colunas_perfil()` impede que o aluno eleve `role`, `status_acesso`, `acesso_ate`, `origem_acesso`, `gateway_id`, `email` ou `user_id`.
- RPC `public.salvar_estado_aluno(p_estado, p_hash, p_versao_esperada, p_resumo, p_nome)` faz `FOR UPDATE`, valida `versao` (retornando `{ ok: false, conflito: true, versao_atual, updated_at }` em caso de divergência entre aparelhos) e atualiza `estados_alunos` + `perfis.resumo` atomicamente.

### Edge Functions (`supabase/functions/`)
- `cadastro-aluno`: cadastro público sem SMTP (retorna `409` se e-mail já existir).
- `mentor-alunos`: exige JWT válido + `role = 'mentor'` e `status_acesso = 'ativo'`. Ações: `listar_painel`, `autorizar_emails`, `remover_autorizacao`, `aprovar_aluno`, `recusar_aluno`, `atualizar_acesso`, `resetar_senha`, `exportar_turma`.

---

## 7. Regras Invioláveis (Não Quebre!)

1. **Funil único de persistência + hash estável:** todo salvamento passa por `A.salvar(opts)` → `E.save(A.S)` → `CLOUD.agendarSync(A.S, opts)`. Como `js/painel.js` chama `A.salvar()` ao renderizar telas, `E.hashConteudo(s)` (que **ignora `s.atualizado`** e ordena chaves via `stableStringify` para ser imune a reordenação do `jsonb` do Postgres) **nunca** deve ser removido ou substituído por `JSON.stringify(s)`. Use `{ imediato: true }` apenas em marcos importantes (concluir missão, salvar simulado/redação).
2. **NÃO embaralhe alternativas `A–E`:** questões e gabaritos usam letras fixas (`A–E`) e referências diretas em comentários/resoluções.
3. **5 cores fixas das áreas do ENEM:** `ling:#E4572E`, `hum:#E8A33D`, `nat:#2A9D8F`, `mat:#3D5A98`, `red:#8E5BB5` + semântica `--verde:#2BA36B`, `--vermelho:#D64545`. Nunca redefina essas cores por tema.
4. **7 temas + All Black:** `allblack`, `light`, `sepia`, `menta`, `dark`, `oceano`, `roxo`. Sempre use `data-theme="<id>"` + `data-mode="light"|"dark"` (e CSS variables). Novas telas/modais devem ser validadas tanto em modo claro quanto em **All Black · Alto Contraste** (`#000`, bordas brancas/amarelo `#FFE600`, foco visível).
5. **Segurança RLS + Trigger:** nunca remova `public.is_mentor()` (`SECURITY DEFINER`), `public.aluno_tem_acesso(uid)` ou o trigger `proteger_colunas_perfil()`. Nunca use `service_role` no cliente.
6. **Lock otimista `versao`:** toda escrita em `estados_alunos` pelo cliente aluno deve passar pela RPC `salvar_estado_aluno`.
7. **Sincronização de `?v=` nos 3 arquivos:** `index.html`, `professor.html` e `sw.js` **devem** compartilhar exatamente a mesma string `?v=<versao>` (atual: `20261231cloud16`). Sempre que alterar CSS/JS — **e obrigatoriamente depois de preencher `js/config-cloud.js`** — troque `?v=` nos 3 arquivos e no `CACHE` de `sw.js` e rode `node scripts/validar.js`. Como o `sw.js` serve URLs com `?v=` em modo *cache-first*, navegadores que já abriram o site continuarão usando a configuração vazia ou código antigo se a versão não mudar.
8. **Estratégia do `sw.js`:** ignore `/api/`; use `cache-first` para URLs com `?v=` ou `/img/`; use `network-first` para HTML/raiz/manifest.
9. **Terminações de linha CRLF:** `css/mobile.css` e `js/mobile.js` usam `\r\n`. Preserve CRLF ao editá-los para evitar diffs ruidosos.
10. **Propostas de redação:** `js/temas-redacao.js` deve manter exatamente as 13 propostas oficiais do PDF, **sem** campos opinativos (`repertorios`, `alertaC2`, `recorte`, `pecas`, `eixo`). O validador falha se eles existirem.
11. **Roteador hash (`js/app.js`):** ignore hashes OAuth/erro (`#access_token=`, `#refresh_token=`, `#error=`) para não cair erroneamente na rota padrão.
12. **Isolamento por conta:** nunca misture dados de contas diferentes nem sobrescreva `promover_enem_v1` ao logar em conta nuvem.
13. **Append-only em `praticar` e figuras reais:** ao acrescentar novas questões em `missoes/<id>.js`, adicione **sempre ao final** do array para não deslocar chaves `s.erros["mid:qIdx"]` já salvas pelos alunos. Nunca escreva `"figura original"`, `"substituída pela descrição"`, `"descrição da figura"` ou `"imagem original"` (`scripts/validar.js` falha) — use `.webp` real em `img/missoes/<id>/...`, `<table class="tab">` ou `q.grafico`.

---

## 8. Resumo das Fórmulas do Motor (`js/motor.js`)

- **Dificuldade efetiva da matéria (`E.dificuldade`):**
  - `SELF = { 1: 0.6, 2: 1, 3: 1.5 }` (autoavaliação da matéria combinada com `autoAssunto` dos assuntos pendentes em `E.autoEfetiva`, com cobertura até 3 assuntos).
  - `confM = min(1, dm.tot / 20)` (peso real das missões feitas no site).
  - `wM = 0.75 * confM`, `wT = hasTest ? 0.70 * (1 - confM) : 0`, `wS = 1 - wM - wT`.
  - `dificuldade = wS * fs + wT * ft + wM * fm` (onde `ft` e `fm` variam de `0.6` a `1.5` conforme taxa de acerto).
- **Peso da matéria (`E.pesoMateria`):**
  - `pesoArea(metaNota >= 720 ? pesoTRI : peso) * m.parte * dificuldade * fatorEnem * fatorLacunaSimulado`.
- **Fila e alternância (`E.fila`):**
  - `step = 1 / (peso * incNorm * fatorNivel * fatorAssunto)`, onde `fatorNivel = { 1: 1.25, 2: 1.0, 3: 0.8 }` e `FATOR_DOM = { 1: 0.72, 2: 1.0, 3: 1.30 }`.
  - Fator anti-repetição de área: `× 1.15` no passo quando há outra área disponível.
  - Respeita `prereqs` e dá prioridade absoluta a `ciclo.adiantados`.
- **Simulado diagnóstico inicial (`js/onboarding.js`):**
  - Embaralha ordem das questões e usa múltiplas variantes por slot para evitar repetição fixa, preservando a ordem interna das alternativas `A–E`.
- **Payload v3 (`#c=...`):**
  - Compacto com índices numéricos do mapa + hash de integridade `E.hash(json)` (retrocompatível com v1/v2).

---

## 9. Checklist Obrigatório de QA antes de Finalizar Mudanças

1. **Sintaxe JS:**
   ```bash
   node --check js/config-cloud.js js/supabase-lite.js js/cloud.js js/motor.js js/ui.js js/mobile.js js/app.js js/missao.js js/simulados.js js/professor.js
   ```
2. **Validador permanente:**
   ```bash
   node scripts/validar.js
   ```
   Deve retornar `"status": "OK"` (**90 assuntos**, **560 questões praticar**, **224 resolvidos**, **63 imagens**, **34 gráficos**, **13 temas de redação**, `?v=20261231cloud16` consistente entre `index.html`/`professor.html`/`sw.js`, arquivos do `CORE` e arquivos de nuvem/documentação presentes).
3. **Verificação visual e funcional:**
   - Testar **desktop (`1280×800`)** e **mobile (`390×844`)**.
   - Testar tema claro e **All Black · Alto Contraste**.
   - Se mexeu em nuvem/login/professor, testar tanto modo local (`config-cloud.js` vazio) quanto modo nuvem mockado (login, cadastro, pendente, ativo, sync e abas de `professor.html`).
   - Confirmar **zero erros de console** e que `window.APP_OK === true`.
4. **Git:** confirmar `git status`, que nenhuma chave privada/arquivo temporário foi adicionado, e que `main` / `v1.0-local` não foram alterados sem autorização.
