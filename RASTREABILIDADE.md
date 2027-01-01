# Rastreabilidade Técnica e Pedagógica — Promover ENEM (`ciclo2`)

> **Documento vivo de rastreabilidade completa** entre requisitos, código-fonte, banco de dados (Supabase), segurança, acervo pedagógico (90 missões / 784 questões), decisões arquiteturais e histórico Git em produção.
>
> **Última atualização:** 31/12/2026 · **Versão de assets (`?v=`):** `20261231cloud16` · **`MAPA.versao`:** `2026-12-29promover2` · **Tag local preservada:** `v1.0-local` (`88afdd0`)

---

## 1. Linhagem de Versões e Releases (Git)

| Ordem | Commit | Tag / Branch | Versão `?v=` | Escopo principal | Status |
|---:|---|---|---|---|---|
| 1 | `88afdd0` | `tag: v1.0-local` | `20261229temas1` | Última versão 100% local (sem nuvem): 90 missões (180 res / 465 prat), 87 questões diagnósticas, 7 temas (incluindo All Black), `apresentacao.md`/`pdf` | Tag de backup imutável |
| 2 | `bd54da6` | `feat/supabase-login` | `20261229cloud1` | Implementação da camada Supabase (`schema.sql`, `cadastro-aluno`, `mentor-alunos`, `supabase-lite.js`, `cloud.js`, painel mentor em nuvem) | Integrado em `main` |
| 3 | `bbcc9a0` | `feat/supabase-login` | `20261229cloud2` | Preenchimento público de `js/config-cloud.js`, ajustes de `DEPLOY_CLOUD.md` (CLI `npx supabase`) e regra `?v=` em `agente.md` | Integrado em `main` |
| 4 | `83478bd` | `main` | `20261229cloud2` | Merge de `feat/supabase-login` em `main` após testes E2E e deploy na Cloudflare Pages Free | Histórico `main` |
| 5 | `d332d27` | `main` | `20261229cloud3` | Otimização de egress Supabase: `baixarVersaoRemota()` consulta apenas `versao`/`conteudo_hash`/`updated_at` antes de baixar `estado_json` (~95% menos leitura em sessões recorrentes) | Histórico `main` |
| 6 | `d4c9d37` | `main` | `20261229cloud4` | Renomeação da marca para **Promover ENEM** (HTML, manifest, JS, docs) | Histórico `main` |
| 7 | `4574f8e` | `main` | `20261229cloud5` | Remoção das últimas menções à marca antiga ("Mentoria Educacional Promover") dentro das páginas | Histórico `main` |
| 8 | `96eb621` | `main` | `20261229cloud5` | Adição de meta tags Open Graph (`og:*`) e Twitter Card para prévia **Promover ENEM** no WhatsApp | Histórico `main` |
| 9 | `de32fbd` | `main` | `20261229cloud6` | Liberação automática por **3 dias** no cadastro (`origem_acesso = 'teste_3d'`, `acesso_ate = now() + 72h`) com cancelamento automático se o mentor não confirmar | Histórico `main` |
| 10 | `e8f10ea` | `main` | `20261229cloud7` | Correção de cache PWA/SW (install redirect-safe para 308 da Cloudflare, `no-cache` em navegações, `updateViaCache: 'none'`, auto-reload em `controllerchange`), UX de confirmação do mentor e expiração em sessão | Histórico `main` |
| 11 | `0c36884` | `main` | `20261229cloud8` | Adição de todas as **139 questões oficiais do ENEM** faltantes da apostila (`Fis` 6, `Qui` 3, `Fil` 30, `Soc` 36, `Bio` 36, `Ing` 13, `Esp` 15) + **19 imagens `.webp`** recortadas do PDF (`totalRes: 224`, `totalPrat: 560`, `totalImg: 63`) | Histórico `main` |
| 12 | `4b2923a` | `main` | `20261231cloud10` | **Dopamina saudável:** `js/motivacao.js` (micro-sons Web Audio 0 KB, conquistas reais e card PNG `4:5` pros Stories/WhatsApp), ofensiva com escudo de descanso (`🛡️`), faixa `.mot-strip` no topo, pílula `🔥 X` fixa no cabeçalho, ação rápida 2–5 min, Modo Revanche (`4/4` vencido), Combo de Foco (`≥ 10 s`) e feedback universal em `A.questao()` + `testePulo()` | Histórico `main` |
| 13 | `a4e4d39` | `main` | `20261231cloud11` | **Polimento visual mobile:** barra `.mot-bar` compacta em 1 linha (`~48px`), sem botão duplicado quando não há revisão vencida, e escudo limitado a `1–2` folgas/sem | Histórico `main` |
| 14 | `7303228` | `main` (`origin/main`) | `20261231cloud12` | **WhatsApp no cadastro + limpeza do legado:** coluna `perfis.whatsapp` (migration Supabase + `cadastro-aluno` v3 + `mentor-alunos` v3), máscara `(DD) 9XXXX-XXXX` no cadastro e edição em `Minha conta`, WhatsApp clicável/buscável/CSV no `/professor`, remoção da aba `Abrir por código` na nuvem e troca de `Enviar plano/progresso` por **`Ajuda e backup`** (mantendo dúvidas no WhatsApp, Redação e backup `.json`) | Substituído por #15 |
| 15 | `bf5286e` | `main` (`origin/main`) | `20261231cloud13` | **Correção `testePulo` ("Provar com 2 questões"):** ao errar o teste de pulo, assuntos marcados como `Domino (1)` são rebaixados imediatamente para `Médio (2)` (com recálculo da volta e salvamento); todas as 4 telas (`js/mobile.js`, `js/painel.js`, `js/missao.js`, `js/dominio.js`) deixam de oferecer o teste quando o assunto já está em `s.ciclo.adiantados` | Substituído por #16 |
| 16 | `fc29d57` | `main` (`origin/main`) | `20261231cloud14` | **Topo minimalista de ofensiva + conquistas:** remoção da barra redundante `.mot-bar` da tela inicial; unificação do contador de medalhas (`🔥 X \| 🏅 Y/8`) no botão de ofensiva do topo (desktop e mobile) e exibição do escudo/status de hoje/revisão rápida dentro do modal de Conquistas | Substituído por #17 |
| 17 | `7da6ccd` | `main` (`origin/main`) | `20261231cloud15` | **Teste automático ampliado de 3 para 7 dias:** `cadastro-aluno` cria novas contas com `origem_acesso = 'teste_7d'` (`+168h`), `mentor-alunos` trata `teste_3d` e `teste_7d`, e `js/cloud.js`/`js/professor.js` exibem 7 dias com retrocompatibilidade para contas antigas `teste_3d` | Substituído por #18 |
| 18 | *(este commit)* | `main` (`origin/main`) | `20261231cloud16` | **Ícones oficiais C1 (aluno e professor) + `manifest-professor.json`:** frente Promover ENEM passa a usar a opção **C1 ("Anel fino do ciclo")** — fundo claro `#FBF7EF` no aluno e escuro `#1D2A44` com selo `✓` no professor — com instalação PWA independente (`Promover Prof`) | **Produção atual** |

**URLs de produção (Cloudflare Pages Free — R$ 0/mês):**
- App do aluno: `https://promover-enem.pages.dev`
- Painel do mentor: `https://promover-enem.pages.dev/professor` (`/professor.html` redireciona via 308 para `/professor`)

---

## 2. Matriz de Rastreabilidade de Requisitos

### 2.1 Requisitos Funcionais (`RF`)

| ID | Requisito | Implementação (arquivos e símbolos) | Persistência / Backend | Evidência de QA / Validação | Origem |
|---|---|---|---|---|---|
| `RF-01` | Onboarding de 8 passos + seleção de idioma (`ing`/`esp`) e meta (`650`/`720`/`780`) | `js/onboarding.js` (`A.views.onboarding`), `js/mapa.js` | `perfil` em `promover_enem_u_<uid>` / `promover_enem_v1` | Fluxo testado desktop/mobile; `validar.js` | `v1.0-local` |
| `RF-02` | Teste diagnóstico adaptativo (87 questões, 29 slots × 3 variantes, anti-repetição) | `js/mapa.js` (`M.diagnostico`), `js/motor.js` (`E.sortearDiagnostico`, `E.marcarDiagVisto`), `js/onboarding.js` | `teste`, `testeAssuntos`, `testeTempo`, `testeVistos` | `validar.js` + testes de sorteio | `e6fee85` |
| `RF-03` | Motor adaptativo de prioridades TRI e voltas semanais sem acúmulo de atraso | `js/motor.js` (`E.dificuldade`, `E.pesoMateria`, `E.fila`, `E.garantirVolta`, `E.recalcularVolta`) | `ciclo`, `missoes`, `simulados` | `validar.js` (roundtrip carga cheia 87 missões) | `v1.0-local` |
| `RF-04` | Mapa de Domínio opcional (Domino / Médio / Dificuldade) por assunto ou matéria | `js/dominio.js` (`A.views.dominio`), `js/motor.js` (`E.autoEfetiva`, `E.setDominioAssunto`, `E.setDominioMateria`) | `perfil.autoAssunto` | UI desktop/mobile + payload v3 (`dd`/`dm`/`da`) | `e6fee85` |
| `RF-05` | Player de missões em 6 etapas (Abertura, Teoria, Dica, Resolvidos, Pegadinhas, Praticar) | `js/missao.js`, `js/ui.js` (`A.questao`, `A.renderImagem`, `A.grafico`), `missoes/*.js` (90 arquivos) | `missoes`, `erros`, `motivos` | `node --check` + `scripts/validar.js` (`OK`) | `v1.0-local` / `0c36884` |
| `RF-06` | Acervo integral ENEM da apostila (355/355 cobertas, figuras reais `.webp`, A–E fixo) | `missoes/*.js` (29 missões ampliadas em `0c36884`), `img/missoes/**/*.webp` | Estático em cache PWA | Re-auditoria `audit2.mjs` (**352/355** match alto + 3 redações adaptadas) | `0c36884` |
| `RF-07` | Caderno de Erros com revisão espaçada (3 → 7 → 21 → 45 dias) e causa do erro | `js/missao.js`, `js/motor.js` (`E.addErro`, `E.revisar`, `INTERVALOS_REV`) | `erros["mid:qIdx"]`, `motivos` | Índices existentes preservados (append-only) | `v1.0-local` / `0c36884` |
| `RF-08` | Biblioteca com busca sem acentos, filtros rápidos e modal Fórmulas / Quadros | `js/painel.js`, `js/mobile.js` (Biblioteca v2) | Somente leitura de `MAPA` e `MISSOES` | Testes desktop/mobile | `v1.0-local` |
| `RF-09` | Simulados ENEM (`Completo`, `Dia 1`, `Dia 2`), estimativa TRI e Mini-Simulado (10q/30min) | `js/simulados.js` | `simulados[]`, `erros` | `validar.js` + testes Chart.js | `v1.0-local` |
| `RF-10` | Redação C1–C5 + 13 propostas oficiais ENEM 2020–2026 com leitor zoom e sorteio | `js/app.js` (`A.views.redacao`), `js/temas-redacao.js`, `img/redacao/` | `redacao` (`historico`, `temasFeitos`, `temaEscolhido`) | `validar.js` (13 folhas/thumbs e zero campos opinativos) | `0093286` / `8c6ce69` |
| `RF-11` | Rotina semanal, notificações Web/PWA e exportação de agenda `.ics` | `js/lembretes.js`, `sw.js` (`notificationclick`) | `rotina` | `validar.js` (`CORE` inclui `js/lembretes.js`) | `47dc654` |
| `RF-12` | 7 predefinições de temas (3 claros + 4 escuros, incluindo All Black Alto Contraste) | `js/temas.js`, `css/style.css` (`data-theme` / `data-mode`) | `promover_tema` | Inspeção visual claro + All Black | `88afdd0` |
| `RF-13` | Cadastro de 1º acesso sem SMTP (pré-liberado ou teste automático de 7 dias) | `js/cloud.js`, `supabase/functions/cadastro-aluno/index.ts` | `auth.users`, `public.perfis`, `public.alunos_autorizados` | E2E live + teste de expiração 168h (`teste_7d`, compatível com `teste_3d`) | `bd54da6` / `de32fbd` / `20261231cloud15` |
| `RF-14` | Sincronização local-first otimista entre aparelhos com economia de egress | `js/cloud.js` (`baixarVersaoRemota`, `agendarSync`), `js/motor.js` (`E.hashConteudo`), `supabase/schema.sql` (`salvar_estado_aluno`) | `public.estados_alunos`, `promover_sync_u_<uid>` | Testado E2E live + conflito otimista | `bd54da6` / `d332d27` |
| `RF-15` | Painel do Mentor autenticado na nuvem (4 abas, confirmação definitiva, reset senha, CSV, backup JSON) + fallback legado `#c=...` | `professor.html`, `js/professor.js`, `supabase/functions/mentor-alunos/index.ts` | `public.perfis`, `public.alunos_autorizados`, `public.estados_alunos` | Testado live em `/professor` (Adryan confirmado `acesso_ate = NULL`) | `bd54da6` / `e8f10ea` |
| `RF-16` | Marca **Promover ENEM** + prévia Open Graph / Twitter Card no WhatsApp | `index.html`, `professor.html`, `manifest.json`, `js/*.js` | Metadados estáticos | Confirmado em produção (`200 OK`) | `d4c9d37` / `96eb621` |
| `RF-17` | Dopamina saudável: micro-sons Web Audio (0 KB), ofensiva `🔥` com escudo `🛡️`, ação rápida 2–5 min, Modo Revanche (`4/4`), Combo de Foco (`≥ 10 s`), 8 conquistas reais, card PNG `4:5` e feedback universal em `A.questao()` / `testePulo()` | `js/motivacao.js`, `js/motor.js`, `js/ui.js`, `js/painel.js`, `js/missao.js`, `js/mobile.js`, `js/app.js`, `css/style.css`, `css/mobile.css` | `s.motivacao` dentro de `estado_json` + `promover_som` | `validar.js` (`OK`) + Chrome headless desktop/mobile/All Black | `20261231cloud10` |
| `RF-18` | Coleta e exibição de WhatsApp do aluno + remoção do envio manual de plano/progresso (mantendo Ajuda, Redação e backup `.json`) | `supabase/schema.sql`, `cadastro-aluno`, `mentor-alunos`, `js/cloud.js`, `js/professor.js`, `js/app.js`, `js/painel.js`, `js/ui.js`, `js/mobile.js`, `js/tutorial.js`, `js/onboarding.js` | `public.perfis.whatsapp` (Supabase) | Migration + Edge Functions v3 publicadas + `validar.js` (`OK`) | `20261231cloud12` |

### 2.2 Requisitos Não Funcionais (`RNF`)

| ID | Requisito | Como é garantido | Verificação |
|---|---|---|---|
| `RNF-01` | Zero-build (sem bundler/transpiler) | HTML/CSS/JS vanilla + `Chart.js` vendorizado em `js/vendor/` | Roda direto em qualquer servidor estático / Cloudflare Pages (`Framework: None`) |
| `RNF-02` | Operação offline-first / PWA | `sw.js` (`cache-first` para `?v=` e `/img/`, `network-first` + `no-cache` para HTML) | `validar.js` checa `CORE` e `?v=` unificado (`20261231cloud16`) |
| `RNF-03` | Atualização sem cache preso (redirects 308 Cloudflare) | `sw.js` redirect-safe + `updateViaCache: 'none'` + reload em `controllerchange` | Commit `e8f10ea` verificado em produção |
| `RNF-04` | Custo operacional **R$ 0/mês** | Cloudflare Pages Free (uso comercial permitido) + Supabase Free (`sa-east-1`) | Sem add-ons, sem cartão, sem plano pago |
| `RNF-05` | Baixo consumo de banda / egress Supabase | `baixarVersaoRemota()` + `perfis.resumo` jsonb leve + debounce 4s + `E.hashConteudo` | Commit `d332d27` (~95% redução em reaberturas) |
| `RNF-06` | Compatibilidade mobile (`<= 760px`) | `css/mobile.css` e `js/mobile.js` (tabbar, bottom sheet, safe-area, fontes `16px`) | Testado `390×844`; CRLF preservado |
| `RNF-07` | Acessibilidade e alto contraste | Tema **All Black**, `alt` em todas as imagens, atalhos `A–E`/`Enter`/`Esc`, foco visível | Inspeção visual + `validar.js` |
| `RNF-08` | Integridade de terminações de linha | `core.autocrlf = false`; CRLF preservado em `css/mobile.css` e `js/mobile.js`, LF no restante | `git diff --stat css/mobile.css js/mobile.js` vazio |
| `RNF-09` | Retrocompatibilidade do estado local | `E.migrar(s)` (`versaoSchema: 2`) e decodificador payload v1/v2/v3 | Roundtrip `validar.js` (`2.284` chars em 87 missões) |
| `RNF-10` | Idioma único `pt-BR` | UI, gabaritos, mensagens de erro e toda documentação em Português do Brasil | Revisão contínua |

---

## 3. Rastreabilidade de Segurança, Acesso e Governança

| ID | Controle | Implementação exata | Efeito |
|---|---|---|---|
| `SEC-01` | Sign-up público desligado no Supabase Auth | Dashboard: `Allow new users to sign up = OFF` | Impede criação direta fora da Edge Function `cadastro-aluno` |
| `SEC-02` | Ausência de segredos no front-end | `js/config-cloud.js` contém apenas `url` e `anonKey` públicas; `service_role` só existe no ambiente server-side das Edge Functions | Proteção contra vazamento de credenciais privilegiadas |
| `SEC-03` | Funções RLS `SECURITY DEFINER` | `public.is_mentor()` e `public.aluno_tem_acesso(uid)` em `supabase/schema.sql` | Evita recursão de políticas RLS e isola cada aluno aos próprios dados |
| `SEC-04` | Proteção contra escalação de privilégio | Trigger `public.proteger_colunas_perfil()` em `supabase/schema.sql` | Bloqueia alterações diretas pelo aluno em `role`, `status_acesso`, `acesso_ate`, `origem_acesso`, `gateway_id`, `email`, `user_id` |
| `SEC-05` | Fluxo de 7 dias automáticos + expiração | `cadastro-aluno`: cria `origem_acesso = 'teste_7d'`, `acesso_ate = now() + 168h` (ou `pre_liberado` se na lista); `aluno_tem_acesso()` bloqueia após `acesso_ate`; `mentor-alunos` marca expirados (`teste_3d` e `teste_7d`) como `'cancelado'`; `js/cloud.js` encerra sessão expirada em tempo real | Todo aluno novo testa por 7 dias sem travar; quem não for confirmado perde acesso em 168h mantendo progresso salvo |
| `SEC-06` | Confirmação definitiva pelo mentor | Ação `aprovar_aluno` em `mentor-alunos` define `status_acesso = 'ativo'` e `acesso_ate = NULL` | Aluno confirmado nunca perde validade (ex.: `filhodedeus1505@gmail.com`) |
| `SEC-07` | Edge Function administrativa protegida | `mentor-alunos` deployed com **Verify JWT = ON** + validação dupla `role = 'mentor'` e `status_acesso = 'ativo'` | Impede qualquer aluno de listar ou alterar outros perfis |
| `SEC-08` | Isolamento local por conta + backup | Chaves `promover_enem_u_<uid>` separadas de `promover_enem_v1`; sem mistura entre logins no mesmo navegador | Segurança de dados em aparelhos compartilhados |

---

## 4. Rastreabilidade do Acervo Pedagógico e das 139 Questões Adicionadas

### 4.1 Estado consolidado por matéria (pós-`0c36884`)

| Código | Matéria | Área | Missões | Níveis (B/N/780+) | Teoria | Res. | Prát. | Gráf. | Imagens (WebP+SVG) | ENEM oficiais | Autorais/TRI |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|---:|
| `mat` | Matemática | Matemática | 11 | 4/4/3 | 33 | 22 | 55 | 4 | 2 (0w+2s) | 36 | 41 |
| `red` | Redação | Redação | 5 | 2/3/0 | 15 | 10 | 25 | 0 | 0 | 0* | 35 |
| `por` | Português | Linguagens | 10 | 5/5/0 | 30 | 20 | 57 | 0 | 7 (7w+0s) | 36 | 41 |
| `fis` | Física | Natureza | 8 | 1/3/4 | 24 | 16 | 46 | 7 | 12 (10w+2s) | 36 | 26 |
| `his` | História | Humanas | 8 | 2/6/0 | 24 | 16 | 40 | 0 | 0 | 36 | 20 |
| `qui` | Química | Natureza | 13 | 5/4/4 | 39 | 28 | 66 | 12 | 12 (10w+2s) | 34 | 60 |
| `geo` | Geografia | Humanas | 8 | 4/4/0 | 24 | 16 | 40 | 2 | 9 (9w+0s) | 36 | 20 |
| `bio` | Biologia | Natureza | 9 | 3/5/1 | 27 | 30 | 69 | 7 | 12 (9w+3s) | 36 | 63 |
| `fil` | Filosofia | Humanas | 5 | 1/3/1 | 15 | 20 | 45 | 0 | 0 | 30 | 35 |
| `soc` | Sociologia | Humanas | 7 | 4/3/0 | 21 | 26 | 59 | 2 | 1 (1w+0s) | 36 | 49 |
| `ing` | Inglês | Linguagens | 3 | 2/1/0 | 9 | 9 | 30 | 0 | 5 (5w+0s) | 18 | 21 |
| `esp` | Espanhol | Linguagens | 3 | 2/1/0 | 9 | 11 | 28 | 0 | 3 (3w+0s) | 18 | 21 |
| **Total** | **12 matérias** | **5 áreas** | **90** | **35/42/13** | **270** | **224** | **560** | **34** | **63 (54w+9s)** | **352*** | **432** |

*\*Na apostila de referência (`apostilas-enem-descomplica.pdf`, 788 páginas), há **355** questões rotuladas ENEM: **352** objetivas (100% presentes no site após `0c36884`) + **3** exercícios resolvidos adaptados de Redação (já cobertos em `red-c2`, `red-c3` e `red-c5`).*

### 4.2 Rastreio dos 4 lotes adicionados no commit `0c36884` (+139 questões)

- **Regra aplicada:** inserção estritamente *append-only* ao final de `resolvidos` e `praticar` — nenhum índice anterior (`s.erros["mid:qIdx"]`) foi alterado e nenhuma alternativa `A–E` foi embaralhada.

| Lote | Matéria | Res. (+) | Prát. (+) | Total (+) | Missões alteradas (arquivos `missoes/*.js`) | Gabarito conferido (páginas do PDF) |
|---|---|---:|---:|---:|---|---|
| 1 | Física | 0 | 6 | **6** | `fis-01` (+2), `fis-02` (+1), `fis-04` (+2), `fis-05` (+1) | p. 203–205 |
| 1 | Química | 2 | 1 | **3** | `qui-05` (+1 res, +1 prat), `qui-06` (+1 res) | p. 284–286 |
| 2 | Filosofia | 10 | 20 | **30** | `fil-01` a `fil-05` (+2 res, +4 prat cada) | p. 560–561 |
| 2 | Sociologia | 12 | 24 | **36** | `soc-01` a `soc-06` (+2 res, +4 prat cada) | p. 631–632 |
| 3 | Biologia | 12 | 24 | **36** | `bio-01` a `bio-06` (+2 res, +4 prat cada) | p. 357–359 |
| 4 | Inglês | 3 | 10 | **13** | `ing-01` (+1 res, +4 prat), `ing-02` (+1 res, +2 prat), `ing-03` (+1 res, +4 prat) | p. 786 |
| 4 | Espanhol | 5 | 10 | **15** | `esp-01` (+1 res, +3 prat), `esp-02` (+2 res, +4 prat), `esp-03` (+2 res, +3 prat) | p. 787 |
| **Total** | **7 matérias** | **44** | **95** | **139** | **29 arquivos de missão** | — |

### 4.3 Inventário das 19 novas imagens `.webp` recortadas do PDF (`0c36884`)

| Missão | Arquivo | Origem (PDF) |
|---|---|---|
| `fis-01` | `img/missoes/fis-01/associacao-baterias.webp` | p. 116 (ENEM 2022 Q.96) |
| `fis-01` | `img/missoes/fis-01/linhas-campo-cilindro.webp` | p. 118 (ENEM 2024 Q.127) |
| `fis-02` | `img/missoes/fis-02/pressao-pneus-resfriamento.webp` | p. 134 (ENEM 2023 Q.132) |
| `fis-04` | `img/missoes/fis-04/trajetoria-bolinha.webp` | p. 166 (ENEM 2020 Q.113) |
| `fis-04` | `img/missoes/fis-04/muleta-forcas-ae.webp` | p. 167 (ENEM 2022 Q.103) |
| `fis-05` | `img/missoes/fis-05/densidade-moedas.webp` | p. 182 (ENEM 2020 Q.134) |
| `qui-05` | `img/missoes/qui-05/ibuprofeno-estruturas.webp` | p. 257 (ENEM 2023) |
| `qui-05` | `img/missoes/qui-05/pesticidas-naturais.webp` | p. 259 (ENEM 2024) |
| `qui-06` | `img/missoes/qui-06/graficos-mercurio.webp` | p. 267 (ENEM 2023) |
| `soc-01` | `img/missoes/soc-01/ibge-pobreza-arranjo.webp` | p. 574 (ENEM 2022) |
| `bio-01` | `img/missoes/bio-01/experimento-ameba.webp` | p. 300 (ENEM 2024) |
| `bio-02` | `img/missoes/bio-02/heredograma-daltonismo.webp` | p. 307 (ENEM 2024) |
| `bio-02` | `img/missoes/bio-02/inativacao-x.webp` | p. 310 (ENEM 2022) |
| `bio-03` | `img/missoes/bio-03/cladograma-mamiferos.webp` | p. 317 (ENEM 2024) |
| `bio-03` | `img/missoes/bio-03/filogenia-plantas.webp` | p. 321 (ENEM 2019) |
| `bio-03` | `img/missoes/bio-03/esquema-especiacao.webp` | p. 322 (ENEM 2020) |
| `bio-04` | `img/missoes/bio-04/tubos-bacterias.webp` | p. 332 (ENEM 2024) |
| `bio-06` | `img/missoes/bio-06/ciclos-n-c.webp` | p. 348 (ENEM 2024) |
| `bio-06` | `img/missoes/bio-06/fitorremediacao.webp` | p. 349 (ENEM 2024) |

> **Observações editoriais registradas:**
> - `missoes/qui-07.js` (Radioatividade) mantém 5 exercícios de fixação autorais, pois a apostila de referência não possui questões oficiais desse tema.
> - Na questão **`soc-04` (ENEM 2023 · Q.61, Caderno Azul — Google Assistant / IA, p. 607 do PDF)**, o comando e os rótulos das alternativas `A–E` estavam truncados/corrompidos na diagramação do PDF original; foram recompostos fielmente à prova oficial do ENEM 2023 (gabarito **E** — *Invisibilidade do profissional*).

---

## 5. Rastreabilidade de Contratos de Dados e Integrações

| Camada | Artefato / Chave / Endpoint | Consumidor / Produtor | Observações |
|---|---|---|---|
| `localStorage` | `promover_enem_v1` | `js/motor.js`, `js/cloud.js` | Estado local legado; oferecido na migração ao primeiro login em nuvem |
| `localStorage` | `promover_enem_u_<uid>` | `js/motor.js`, `js/cloud.js` | Estado isolado por usuário autenticado (`E.setStorageKey`) |
| `localStorage` | `promover_sync_u_<uid>` | `js/cloud.js` | `{ versao, hash, dirty, lastSyncAt }` |
| `localStorage` | `promover_perfil_u_<uid>` | `js/cloud.js` | Cache offline do perfil para abertura instantânea |
| `localStorage` | `promover_auth_v1` | `js/supabase-lite.js` | Sessão JWT (`access_token`, `refresh_token`, `expires_at`, `user`) |
| `localStorage` | `promover_tema` | `js/temas.js` | Compartilhado entre `index.html` e `professor.html` |
| `localStorage` | `promover_prof_v1` | `js/professor.js` | Carteira local (somente modo legado `#c=...`) |
| `localStorage` | `promover_guia_v1` | `js/tutorial.js` | Flags leves de tutorial/dicas |
| Postgres | `public.alunos_autorizados` | `cadastro-aluno`, `mentor-alunos` | E-mails pré-liberados + validade opcional + `gateway_id` |
| Postgres | `public.perfis` | `js/cloud.js`, Edge Functions, `salvar_estado_aluno` | `role`, `status_acesso`, `acesso_ate`, `origem_acesso`, `resumo` jsonb |
| Postgres | `public.estados_alunos` | `js/cloud.js`, `salvar_estado_aluno`, `mentor-alunos` | `estado_json` jsonb, `versao`, `conteudo_hash`, `updated_at` |
| RPC Postgres | `public.salvar_estado_aluno(p_estado, p_hash, p_versao_esperada, p_resumo, p_nome)` | `js/cloud.js` | Lock otimista `FOR UPDATE` + atualização atômica de `perfis.resumo` |
| Edge Function | `cadastro-aluno` (`Verify JWT = OFF`) | Tela de cadastro em `js/cloud.js` | Cria usuário sem SMTP (`pre_liberado` ou `teste_7d` com +168h) |
| Edge Function | `mentor-alunos` (`Verify JWT = ON`) | `js/professor.js` | 8 ações: `listar_painel`, `autorizar_emails`, `remover_autorizacao`, `aprovar_aluno`, `recusar_aluno`, `atualizar_acesso`, `resetar_senha`, `exportar_turma` |
| WhatsApp / Fallback | Payload v3 (`#c=<b64>.<hash>`) | `js/motor.js`, `js/app.js`, `js/professor.js` | ~2.284 chars com carga cheia (87 missões), hash djb2 |
| Service Worker | `sw.js` (`CACHE = promover-enem-20261229cloud8`) | `index.html`, `professor.html` | `cache-first` para `?v=` e `/img/`; `network-first` + `no-cache` para HTML; redirect-safe |

---

## 6. Registro de Decisões Arquiteturais (`ADR`)

| ID | Decisão | Motivação | Trade-off aceito |
|---|---|---|---|
| `ADR-01` | **Stack zero-build (HTML/CSS/JS vanilla + PWA)** | Manutenção simples, zero quebra de dependências e carregamento instantâneo | Sem checagem estática de tipos; mitigado por `node --check` e `scripts/validar.js` |
| `ADR-02` | **Modo dual (local / nuvem) via `js/config-cloud.js`** | Preserva operação 100% offline/local quando `url`/`anonKey` estão vazios | Exige testar ambos os modos em alterações de login/sync |
| `ADR-03` | **Local-first com lock otimista e `E.hashConteudo` estável** | Tolera quedas de rede e evita reenvios inúteis causados por `s.atualizado` ou reordenação de chaves `jsonb` | Possível modal de conflito quando o mesmo aluno edita em 2 aparelhos simultâneos |
| `ADR-04` | **Check leve de versão (`baixarVersaoRemota()`) antes do download de `estado_json`** | Reduz drasticamente o egress do Supabase Free em sessões recorrentes (~95%) | 1 requisição REST extra leve (poucos bytes) ao abrir o app |
| `ADR-05` | **Cadastro público via Edge Function sem SMTP + teste de 7 dias** | Remove dependência de serviço SMTP pago e permite onboarding imediato sem travar novos alunos | Requer manter `Allow new users to sign up = OFF` no painel Supabase e revisar fila a cada 7 dias |
| `ADR-06` | **Alternativas `A–E` fixas + inserção append-only em `praticar`** | Mantém coerência com comentários/resoluções e preserva índices `s.erros["mid:qIdx"]` já salvos pelos alunos | Missões que receberam questões da apostila ficam mais longas (10–11 questões de prática em Bio/Fil/Soc) |
| `ADR-07` | **Figuras reais `.webp` recortadas do PDF em vez de descrição textual** | Fiel à prova oficial do ENEM e exigido por `scripts/validar.js` | Pequeno aumento no tamanho estático total (compensado por banda ilimitada da Cloudflare Pages Free e lazy loading) |
| `ADR-08` | **Custo fixo R$ 0 (Cloudflare Pages Free + Supabase Free)** | Viabiliza uso comercial inicial sem mensalidade fixa | Supabase Free pausa após 7 dias sem uso e não tem backup automático (mitigado pelo backup semanal `.json` no painel do mentor) |

---

## 7. Backlog e Pontos para Alinhamento com Outros Desenvolvedores

Nenhum item abaixo bloqueia a produção atual (`0c36884`); são apenas decisões e melhorias futuras para alinhar com a equipe:

1. **Regenerar `apresentacao.pdf` — Concluído:** reexportado em A4 editorial a partir do `apresentacao.md` atualizado (`20261229cloud8`).
2. **Branch `feat/supabase-login` já mergeada — Concluído:** branch remota e local removidas após confirmação do dono do projeto (histórico integral preservado em `main` e tag `v1.0-local` intacta em `88afdd0`).
3. **Domínio próprio (opcional) — Em definição:** hoje em `https://promover-enem.pages.dev`; plataforma/domínio a ser decidido posteriormente.
4. **Checkout de pagamento futuro — Em definição:** gateway hospedado (Asaas, Mercado Pago Checkout Pro, Stripe Checkout, Kiwify ou Hotmart) será escolhido posteriormente antes da futura Edge Function `webhook-pagamento`.
5. **Logo oficial em imagem (`og:image`) — Concluído:** aplicados ícones oficiais **C1 ("Anel fino do ciclo")** da frente Promover ENEM (aluno e professor, com `manifest-professor.json` próprio e `og:image` versionados em `?v=20261231cloud16`). Marca-mãe **Promover** definida como **Direção A ("P marca-texto")** para futuras frentes.
6. **Observabilidade de backup semanal — Em definição:** no Supabase Free não há backup automático; o dono do projeto avalia executar pessoalmente todo **sábado** o **"Backup completo da turma (.json)"** no painel `/professor`.
7. **Limpeza/verificação de `data` do ENEM 2027:** atualizar `MAPA.enem.data` em `js/mapa.js` assim que o edital oficial do INEP confirmar a data exata.
