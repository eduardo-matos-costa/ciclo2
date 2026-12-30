# Apresentação Completa — Promover ENEM (`ciclo2`)

> **Guia técnico, pedagógico e funcional integral da plataforma.**
> Este documento explica absolutamente tudo o que existe na plataforma **Promover ENEM**: proposta pedagógica, arquitetura, código, algoritmos matemáticos, mapa curricular completo (90 missões), diagnóstico adaptativo, mapa de domínio, simulados e curva TRI, redação oficial (2020–2026), rotina com notificações, tutorial, sistema de 7 temas (incluindo **All Black · Alto Contraste**), painel do professor e guias práticos de uso.

**Versão de assets atual:** `20261229cloud8` · **`MAPA.versao`:** `2026-12-29promover2` · **Produção:** `https://promover-enem.pages.dev` (`/professor` para o mentor) · **Data de referência ENEM no mapa:** `2027-11-07` (estimada, ENEM 2027) · **Operação:** PWA local-first com nuvem opcional **Supabase Free + Cloudflare Pages Free (R$ 0/mês)**, zero build · **Tag local preservada:** `v1.0-local` (`88afdd0`).

> [!NOTE]
> O arquivo `apresentacao.pdf` na raiz é o snapshot editorial gerado na tag `v1.0-local` (antes da camada de nuvem e das +139 questões). Este `apresentacao.md` e o [`RASTREABILIDADE.md`](RASTREABILIDADE.md) refletem integralmente a produção atual (`0c36884`).

---

## Sumário

1. [Visão Geral, Proposta Pedagógica e Números Oficiais](#1-visão-geral-proposta-pedagógica-e-números-oficiais)
2. [Arquitetura Técnica Completa](#2-arquitetura-técnica-completa)
3. [Mapa Curricular Completo do ENEM (90 Missões)](#3-mapa-curricular-completo-do-enem-90-missões)
4. [Onboarding de 8 Passos e Teste Diagnóstico Inteligente](#4-onboarding-de-8-passos-e-teste-diagnóstico-inteligente)
5. [Motor Matemático do Ciclo Adaptativo (`js/motor.js`)](#5-motor-matemático-do-ciclo-adaptativo-jsmotorjs)
6. [Telas Principais: Início, Meu Ciclo, Biblioteca e Mapa de Domínio](#6-telas-principais-início-meu-ciclo-biblioteca-e-mapa-de-domínio)
7. [Player da Missão (6 Etapas) e Caderno de Erros](#7-player-da-missão-6-etapas-e-caderno-de-erros)
8. [Simulados, Curva TRI e Mini-Simulado de Retenção](#8-simulados-curva-tri-e-mini-simulado-de-retenção)
9. [Redação ENEM (C1–C5 e 13 Propostas Oficiais 2020–2026)](#9-redação-enem-c1c5-e-13-propostas-oficiais-20202026)
10. [Rotina Semanal, Notificações Web/PWA e Exportação `.ics`](#10-rotina-semanal-notificações-webpwa-e-exportação-ics)
11. [Tutorial Leve e Onboarding Contínuo](#11-tutorial-leve-e-onboarding-contínuo)
12. [Sistema de Temas (7 Predefinições + All Black), Acessibilidade e Camada Mobile](#12-sistema-de-temas-7-predefinições--all-black-acessibilidade-e-camada-mobile)
13. [Comunicação com o Mentor, Backup JSON, Payload v3 e Página do Professor](#13-comunicação-com-o-mentor-backup-json-payload-v3-e-página-do-professor)
14. [Qualidade (QA), Execução Local, Publicação e Guias Práticos](#14-qualidade-qa-execução-local-publicação-e-guias-práticos)
15. [Camada de Nuvem (Supabase + Cloudflare Pages Free), Acesso de 3 Dias e Rastreabilidade](#15-camada-de-nuvem-supabase--cloudflare-pages-free-acesso-de-3-dias-e-rastreabilidade)

---

## 1. Visão Geral, Proposta Pedagógica e Números Oficiais

A **Promover ENEM** (`ciclo2`) é uma aplicação web estática progressiva (**PWA**) construída em HTML5, CSS3 e JavaScript puro (com `Chart.js 4.4.7` empacotado localmente), projetada para substituir planilhas genéricas e cronogramas rígidos por um **ciclo de estudos adaptativo orientado à Teoria de Resposta ao Item (TRI)**.

### Pilares pedagógicos

- **Ordem guiada pela TRI (Base TRI → Núcleo → Alavancador 780+):** assuntos fáceis e de alta incidência aparecem primeiro, pois na TRI errar uma questão fácil derruba desproporcionalmente a nota.
- **Ciclo sem acúmulo de atraso:** em vez de datas rígidas no calendário que geram culpa quando o aluno perde um dia, o estudo avança por **voltas semanais**. Perdeu um dia? Retoma exatamente do bloco onde parou.
- **Autonomia com *"Estudei por fora"*:** o aluno pode aprender a teoria pela apostila, cursinho, YouTube ou livro e apenas marcar a conclusão no site (ou pular direto para as questões, ou provar domínio com 2 questões).
- **Aprendizagem ativa e revisão espaçada:** todo erro vai automaticamente para o **Caderno de Erros** com agenda de revisão **3 → 7 → 21 → 45 dias** e registro opcional da causa do erro (`Faltou conteúdo`, `Interpretação`, `Desatenção/conta`, `Faltou tempo`).
- **Calibração contínua em 4 fontes:** autoavaliação inicial por matéria, **Mapa de Domínio** opcional assunto por assunto, **Teste Diagnóstico** com decaimento progressivo, desempenho real nas missões e últimos **3 simulados** registrados.
- **Privacidade local-first e custo zero de infraestrutura:** funciona 100% offline/local quando sem configuração de nuvem (`v1.0-local`) e, em produção, sincroniza via **Supabase Free** + **Cloudflare Pages Free (R$ 0/mês)** com bloqueio RLS, teste automático de 3 dias e backup completo `.json`.

### Acervo oficial e métricas verificadas

| Indicador | Quantidade | Detalhamento |
|---|---:|---|
| **Áreas do conhecimento** | **5** | Linguagens, Ciências Humanas, Ciências da Natureza, Matemática e Redação |
| **Disciplinas no mapa** | **12** | 11 ativas por aluno (Inglês **ou** Espanhol conforme escolha) |
| **Missões publicadas** | **90** | **87 ativas por aluno** (100% publicadas com `pub: true`) |
| **Distribuição por nível TRI** | **35 / 42 / 13** | 35 Base TRI · 42 Núcleo · 13 Alavancador 780+ |
| **Assuntos com incidência 9–10 🔥** | **30** | Priorizados segundo o Dossiê ENEM 2025 |
| **Assuntos com pré-requisitos** | **38** | Verificados na fila e em alertas ao adiantar |
| **Cartões de teoria** | **270** | 3 cartões diretos por missão com box *"GUARDE ISTO"* |
| **Fórmulas e quadros-chave** | **408** | Agregados também no modal *Fórmulas / Quadros* da Biblioteca |
| **Dicas do Prof + Mnemônicos** | **360 + 90** | 4 atalhos de resolução e 1 mnemônico por missão |
| **Exercícios resolvidos** | **224** | Mínimo 2 por missão (+44 adicionados da apostila), com passos revelados sob demanda + atalho |
| **Pegadinhas da prova** | **360** | 4 confusões clássicas em acordeão por missão |
| **Itens de checagem (30s)** | **360** | 4 verificações rápidas antes de marcar a alternativa |
| **Questões de prática** | **560** | Todas com gabarito comentado (+95 da apostila; **352** ENEM oficiais + **3** redações adaptadas = **100%** da apostila) |
| **Banco diagnóstico inicial** | **87** | **29 slots × 3 variantes calibradas** (**81 ativas** por idioma; **27 por tentativa**) |
| **Ilustrações das missões** | **63** | **54 WebP** + **9 diagramas SVG** com zoom em tela cheia |
| **Gráficos interativos (`q.grafico`)** | **34** | Renderizados localmente via Chart.js (com fallback em tabela HTML) |
| **Propostas oficiais de Redação** | **13** | ENEM 2020–2026 (1ª, 2ª Aplicação e Belém/PA) em folhas WebP + miniaturas |
| **Checklist de Redação + Repertório** | **20 + 9** | 20 itens de autocorreção (inclui nota zero) e 9 repertórios coringa |
| **Predefinições de temas visuais** | **7** | 3 claros + 4 escuros, incluindo **All Black · Alto Contraste** |
| **Base de código (core UI/motor)** | **8.139 linhas** | 15 módulos JS + 2 CSS + 2 HTML + Service Worker (fora `missoes/*.js` e vendor) |

---

## 2. Arquitetura Técnica Completa

### 2.1 Stack e princípios

- **Front-end puro (Vanilla):** HTML5 semântico, CSS3 com *Custom Properties* (`:root` + `data-theme` + `data-mode`) e JavaScript ES5/ES6 compatível sem transpiler nem bundler.
- **Visualização de dados:** `Chart.js 4.4.7` empacotado em `js/vendor/chart.umd.min.js` (carregado com `defer`), garantindo funcionamento offline e sem dependência de CDN.
- **Fontes:** `Plus Jakarta Sans` e `JetBrains Mono` (Google Fonts com fallbacks locais `system-ui` / `ui-monospace`).
- **Mídia otimizada:** 35 figuras WebP e 9 SVGs em `img/missoes/<id>/`, além de 13 folhas oficiais de Redação em `img/redacao/*.webp` (com miniaturas em `img/redacao/thumb/*.webp`).
- **PWA offline-first:** `manifest.json` + `sw.js` usando estratégia *network-first* com fallback em cache e handler `notificationclick`.

### 2.2 Estrutura de diretórios e responsabilidade de cada arquivo

```text
ciclo2/
├── index.html                    # App principal do aluno (SPA + PWA + Open Graph)
├── professor.html                # Página do professor / mentor (nuvem ou legado #c=)
├── manifest.json                 # Manifesto PWA (standalone, ícones, cores)
├── sw.js                         # Service Worker (cache promover-enem-20261229cloud8, redirect-safe)
├── css/
│   ├── style.css                 # Estilos base, tokens fixos/adaptáveis, 7 temas, auth e painel mentor
│   └── mobile.css                # Camada responsiva <=760px, Biblioteca v2, tabbar e bottom sheets (CRLF)
├── js/
│   ├── mapa.js                   # Dados do ENEM, áreas, pesos TRI, 12 matérias, 90 assuntos e 87 diag
│   ├── motor.js                  # Motor matemático, estado, voltas, erros, TRI, hash estável e payload v3
│   ├── vendor/chart.umd.min.js   # Chart.js 4.4.7 local para gráficos offline
│   ├── temas.js                  # Catálogo de 7 temas, troca ao vivo, meta theme-color e modal
│   ├── config-cloud.js           # Configuração pública Supabase (url, anonKey, modoVisitante)
│   ├── supabase-lite.js          # Cliente REST/Auth/RPC/Edge Functions próprio (zero CDN)
│   ├── cloud.js                  # Sync local-first, baixarVersaoRemota, teste 3d, login e expiração
│   ├── ui.js                     # Shell, modal, confirmação, toast, confete, zoom, Chart.js, questão
│   ├── temas-redacao.js          # 13 propostas oficiais ENEM 2020–2026 em imagem
│   ├── lembretes.js              # Rotina de estudo/redação, notificações Web/PWA e exportação .ics
│   ├── tutorial.js               # Primeiros passos, dica na 1ª missão e tour spotlight de 5 passos
│   ├── onboarding.js             # Questionário inicial de 8 passos e teste diagnóstico de 3 rodadas
│   ├── painel.js                 # Início, Meu ciclo, Biblioteca base e modais de fórmulas/pulo
│   ├── missao.js                 # Player de 6 etapas e Caderno de Erros
│   ├── simulados.js              # Registro TRI, gráficos, maior retorno TRI e Mini-Simulado
│   ├── dominio.js                # Mapa de Domínio opcional por assunto e matéria
│   ├── mobile.js                 # Sobrescritas mobile: rolagem, tabbar, Mais, bottom sheet (CRLF)
│   ├── app.js                    # Redação C1–C5, leitor oficial com zoom, Enviar/Backup e roteador
│   └── professor.js              # Painel do mentor autenticado (4 abas) + fallback legado #c=
├── img/
│   ├── icon.svg, icon-192.png, icon-512.png, apple-touch-icon.png
│   ├── missoes/                  # 63 ilustrações (54 WebP + 9 SVG)
│   └── redacao/                  # 13 folhas WebP + thumb/ (13 miniaturas WebP)
├── missoes/                      # 90 arquivos JS independentes (224 res / 560 prat)
├── supabase/
│   ├── schema.sql                # Schema Postgres, RLS, triggers e RPC salvar_estado_aluno
│   └── functions/
│       ├── cadastro-aluno/       # Edge Function pública (--no-verify-jwt) sem SMTP
│       └── mentor-alunos/        # Edge Function autenticada do mentor (8 ações)
├── scripts/
│   └── validar.js                # QA automatizado de todas as missões, mídias, payload v3, SW e nuvem
├── AGENTS.md                     # Ponteiro rápido para agentes de IA
├── agente.md                     # Regras invioláveis e arquitetura detalhada
├── DEPLOY_CLOUD.md               # Deploy e limites do plano gratuito (R$ 0)
├── RASTREABILIDADE.md            # Linhagem Git, matriz RF/RNF/SEC, lotes ENEM e ADRs
├── README.md                     # Documentação resumida para desenvolvedores
├── apresentacao.md               # Esta apresentação completa em Markdown
└── apresentacao.pdf              # Snapshot editorial em PDF (gerado na v1.0-local)
```

### 2.3 Ordem crítica de carregamento (`index.html`)

A arquitetura estende progressivamente os globais `window.MAPA`, `window.MOTOR`, `window.TEMAS` e `window.APP`:

1. `js/mapa.js` → `js/motor.js` → `js/vendor/chart.umd.min.js` (`defer`)
2. `js/temas.js` *(aplica imediatamente o tema salvo)* → `js/config-cloud.js` → `js/supabase-lite.js` → `js/cloud.js`
3. `js/ui.js` → `js/temas-redacao.js` → `js/lembretes.js` → `js/tutorial.js`
4. `js/onboarding.js` → `js/painel.js` → `js/missao.js` → `js/simulados.js` → `js/dominio.js`
5. `js/mobile.js` *(estende `A.shell`, `A.modal`, `A.topo` e substitui `A.views.biblioteca`, expondo `A.testePulo`)*
6. `js/app.js` *(adiciona `A.views.redacao`, `A.views.enviar`, inicia via `CLOUD.iniciarApp`, ativa `A.lembretes.iniciar()`, marca `window.APP_OK = true`)*

Em `index.html` existe ainda um **salvaguarda de inicialização** (`window.__erroSite`): se qualquer erro de script ocorrer ou o app não sinalizar `window.APP_OK` em 8 segundos, uma mensagem legível orienta o aluno a recarregar ou enviar um print ao professor.

### 2.4 Roteador SPA e proteção contra perda de progresso

Todas as telas usam hash routing (`#/...`) em `js/app.js`:

| Rota | View | Finalidade |
|---|---|---|
| `#/` *(ou vazia)* | `A.views.painel` | Painel inicial com próximo bloco, roda do ciclo, KPIs e rotina |
| `#/perfil` | `A.views.onboarding(true)` | Refazer o questionário de 8 perguntas (preserva `autoAssunto` e progresso) |
| `#/teste` | `A.views.teste` | Teste diagnóstico adaptativo em 3 rodadas (embaralhado e sem repetição) |
| `#/ciclo` | `A.views.ciclo` | Volta semanal completa, próximos 12 da fila e prioridades calculadas |
| `#/dominio` | `A.views.dominio` | Mapa de Domínio opcional assunto por assunto e em lote por matéria |
| `#/biblioteca` | `A.views.biblioteca` | Mapa completo das matérias (versão v2 otimizada por `mobile.js`) |
| `#/missao/<id>` | `A.views.missao(id)` | Player de 6 etapas (carrega `missoes/<id>.js?v=<MAPA.versao>` sob demanda) |
| `#/simulados` | `A.views.simulados` | Registro TRI, gráficos e Mini-Simulado de Retenção (10q / 30 min) |
| `#/erros` | `A.views.erros` | Caderno de erros com revisão espaçada e diagnóstico de causas |
| `#/redacao` | `A.views.redacao` | Propostas oficiais (2020–2026), rotina, notas C1–C5, checklist e repertórios |
| `#/enviar` / `#/enviar/plano` | `A.views.enviar(tipo)` | WhatsApp de progresso/plano com payload v3 e backup `.json` |

- **`A.guardaSaida`:** intercepta `hashchange` (restaura URL anterior e abre modal de confirmação) e `beforeunload` sempre que o aluno está no meio de uma prática, teste diagnóstico ou mini-simulado com respostas preenchidas.
- **`A.origemMissao`:** guarda de qual seção o aluno abriu a missão (`← Início`, `← Meu ciclo`, `← Biblioteca`, `← Mapa de domínio`, etc.) para que o botão de retorno no topo do player volte exatamente ao ponto de origem.
- **`A.modoFoco`:** no celular (`<= 760px`), oculta automaticamente a barra inferior durante missões, revisões, teste diagnóstico e mini-simulados para evitar toques acidentais.

### 2.5 Persistência no `localStorage` (8 chaves)

| Chave | Escopo | Conteúdo salvo |
|---|---|---|
| `promover_enem_v1` | App do aluno (legado) | Estado local legado (também oferecido na migração ao primeiro login em nuvem) |
| `promover_enem_u_<uid>` | App do aluno (nuvem) | Estado isolado por conta autenticada (`versaoSchema: 2`) |
| `promover_sync_u_<uid>` | App do aluno (nuvem) | Metadados de sync (`{ versao, hash, dirty, lastSyncAt }`) |
| `promover_perfil_u_<uid>` | App do aluno (nuvem) | Cache offline do perfil para abertura instantânea |
| `promover_auth_v1` | App do aluno / mentor | Sessão JWT Supabase (`access_token`, `refresh_token`, `expires_at`, `user`) |
| `promover_prof_v1` | Página do professor | Carteira local de mentorados (somente no modo legado `#c=...`) |
| `promover_tema` | Compartilhada (aluno + prof) | ID da predefinição ativa (`allblack`, `light`, `sepia`, `menta`, `dark`, `oceano` ou `roxo`) |
| `promover_guia_v1` | App do aluno | Flags leves do tutorial (`tourVisto`, `cardDispensado`, `dicaMissaoVista`, `abriuMissao`, `horarioToc`, `celebrou`) |

**Estrutura completa do objeto `promover_enem_v1`:**
- `perfil`: `nome`, `lingua` (`'ing'|'esp'`), `dias` (`3..7`), `tempo` (`'40'|'60'|'90'`), `auto` (`{matId: 1|2|3}`), `autoAssunto` (`{assuntoId: 1|2|3}`), `enem` (`{areaId: nota}` ou `null`), `metaNota` (`650|720|780`), `criado`.
- `teste`: `{matId: [acertos, total]}`; `testeAssuntos`: `{assuntoId: 0|1}`; `testeTempo`: `{data, totalSeg, mediaSeg, respondidas}`; `testeVistos`: array com até 120 IDs de variantes diagnósticas recentes.
- `ciclo`: `pulados[]`, `reestudar[]`, `adiantados[]`, `volta: {n, inicio, itens[], feitos[]}`.
- `missoes`: `{id: {feita, externo, fonte, primeira, melhor, total, tent, data, min}}`.
- `erros`: `{chave: {m, q, est, prox, c, mt}}` (`chave` = `<missao>:<idx>` ou `diag:<qid>`); `motivos`: contadores persistentes `{conteudo, interpretacao, desatencao, tempo}`.
- `redacao`: `enviadas`, `metaSemanal`, `metaNota`, `historico[]`, `temasFeitos[]`, `temaEscolhido`.
- `simulados[]`: registros `{id, data, nome, tipo, tempoMin, acertos, notas, media}`.
- `rotina`: `ativo`, `estudoAtivo`, `estudoHora`, `estudoDias[]`, `redacaoAtiva`, `redacaoDias[]`, `redacaoHora`, `ultimoEstudo`, `ultimaRedacao`.
- `diasEstudo[]` (últimos 90 dias ISO), `envios` (`{plano, progresso}`), `ultimoBackup`, `criado`, `atualizado`, `versaoSchema: 2`.

### 2.6 Service Worker (`sw.js`) e Instalação PWA

- **Cache `CORE`:** pré-armazena `index.html`, `professor.html`, `manifest.json`, 4 ícones, 2 CSS e todos os 15 módulos JS (incluindo `chart.umd.min.js`, `temas.js`, `temas-redacao.js`, `lembretes.js`, `tutorial.js` e `dominio.js`).
- **Estratégia `network-first`:** para requisições `GET` da mesma origem, tenta a rede; em resposta `200`, atualiza o cache dinamicamente (incluindo missões e imagens acessadas); sem conexão, serve a cópia em cache.
- **Limpeza automática:** no evento `activate`, remove caches antigos e chama `clients.claim()`.
- **Clique em notificação (`notificationclick`):** foca uma aba aberta da plataforma e navega para a rota alvo (`#/` ou `#/redacao`), ou abre nova janela se fechada.
- **Proteção contra navegadores internos (`A.avisoInApp`):** detecta abertura via WhatsApp, Instagram, Facebook, Line ou WeChat e alerta o aluno para abrir no Chrome (Android) ou Safari (iPhone), evitando perda de `localStorage`.
- **Guia de instalação (`A.guiaInstalar`):** detecta iOS/Android/standalone, integra `beforeinstallprompt` (botão nativo no Android) e exibe passo a passo do Safari no iPhone.

---

## 3. Mapa Curricular Completo do ENEM (90 Missões)

### 3.1 Áreas do conhecimento, pesos TRI e faixas de referência ENEM

| Área | ID | Cor Fixa | Peso `< 720` | Peso TRI (`>= 720`) | Faixas `faixasEnem` (`1.3× / 1.1× / 0.95× / 0.8×`) |
|---|---|---|---|---:|---|
| **Linguagens** | `ling` | `#E4572E` | `1,00` | **`0,85`** | `< 520` · `520–619` · `620–679` · `>= 680` |
| **Ciências Humanas** | `hum` | `#E8A33D` | `1,00` | **`0,95`** | `< 550` · `550–649` · `650–719` · `>= 720` |
| **Ciências da Natureza** | `nat` | `#2A9D8F` | `1,00` | **`1,15`** | `< 520` · `520–639` · `640–729` · `>= 730` |
| **Matemática** | `mat` | `#3D5A98` | `1,00` | **`1,35`** | `< 580` · `580–719` · `720–819` · `>= 820` |
| **Redação** | `red` | `#8E5BB5` | `1,00` | **`1,30`** | `< 640` · `640–799` · `800–919` · `>= 920` *(slot fixo semanal)* |

### 3.2 Resumo por disciplina

| Código | Matéria | Área | Fração (`parte`) | Missões | Base / Núcleo / 780+ | Res. | Prát. | Fórm. | Gráf. | Img. |
|---|---|---|---|---:|---|---:|---:|---:|---:|---:|
| `mat` | **Matemática** | Matemática | 100,0% | 11 | 4 / 4 / 3 | 22 | 55 | 43 | 4 | 2 |
| `red` | **Redação** | Redação | 100,0% | 5 | 2 / 3 / 0 | 10 | 25 | 15 | 0 | 0 |
| `por` | **Português** | Linguagens | 88,9% | 10 | 5 / 5 / 0 | 20 | 57 | 39 | 0 | 7 |
| `fis` | **Física** | Ciências da Natureza | 33,3% | 8 | 1 / 3 / 4 | 16 | 46 | 28 | 7 | 12 |
| `his` | **História** | Ciências Humanas | 35,0% | 8 | 2 / 6 / 0 | 16 | 40 | 44 | 0 | 0 |
| `qui` | **Química** | Ciências da Natureza | 33,3% | 13 | 5 / 4 / 4 | 28 | 66 | 62 | 12 | 12 |
| `geo` | **Geografia** | Ciências Humanas | 35,0% | 8 | 4 / 4 / 0 | 16 | 40 | 40 | 2 | 9 |
| `bio` | **Biologia** | Ciências da Natureza | 33,3% | 9 | 3 / 5 / 1 | 30 | 69 | 45 | 7 | 12 |
| `fil` | **Filosofia** | Ciências Humanas | 15,0% | 5 | 1 / 3 / 1 | 20 | 45 | 27 | 0 | 0 |
| `soc` | **Sociologia** | Ciências Humanas | 15,0% | 7 | 4 / 3 / 0 | 26 | 59 | 35 | 2 | 1 |
| `ing` | **Inglês** *(apenas Inglês)* | Linguagens | 11,1% | 3 | 2 / 1 / 0 | 9 | 30 | 15 | 0 | 5 |
| `esp` | **Espanhol** *(apenas Espanhol)* | Linguagens | 11,1% | 3 | 2 / 1 / 0 | 11 | 28 | 15 | 0 | 3 |
| **Total** | **12 matérias** | **5 áreas** | **—** | **90** | **35 / 42 / 13** | **224** | **560** | **408** | **34** | **63** |

> **Observação sobre `qui-07` (Radioatividade):** utiliza 5 exercícios de fixação da Mentoria no formato do ENEM, pois a apostila de referência não traz questões oficiais desse tema.

### 3.3 Catálogo integral dos 90 assuntos

### Matemática (`mat`) — Matemática (11 missões)

| ID | Assunto | Nível TRI | Inc. (1–10) | Pré-requisitos | Res. | Prát. | Fórm. | Gráf. | Img. | Min |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| `mat-01` | Números, operações e raciocínio | Base TRI | 8 | — | 2 | 5 | 3 | 0 | 0 | 35 |
| `mat-02` | Razão, proporção, regra de três e escalas | Base TRI | 🔥 10 | `mat-01` | 2 | 5 | 3 | 0 | 0 | 35 |
| `mat-03` | Porcentagem e matemática financeira | Base TRI | 🔥 10 | `mat-02` | 2 | 5 | 3 | 0 | 0 | 40 |
| `mat-06` | Estatística e leitura de gráficos e tabelas | Base TRI | 🔥 10 | `mat-01` | 2 | 5 | 3 | 1 | 0 | 35 |
| `mat-04` | Geometria plana e espacial (prismas, cilindros, áreas) | Núcleo | 🔥 9 | `mat-02` | 2 | 5 | 3 | 0 | 1 | 40 |
| `mat-05` | Funções (1º/2º grau, gráficos) e sequências (PA/PG) | Núcleo | 🔥 9 | `mat-01` | 2 | 5 | 3 | 1 | 0 | 40 |
| `mat-08` | Probabilidade (geral e condicional) | Núcleo | 🔥 10 | `mat-03` | 2 | 5 | 5 | 0 | 0 | 35 |
| `mat-07` | Análise combinatória (PFC, combinação, permutação) | Núcleo | 8 | `mat-01` | 2 | 5 | 5 | 0 | 0 | 35 |
| `mat-10` | Trigonometria (triângulo e funções periódicas) | Alavancador 780+ | 7 | `mat-04`, `mat-05` | 2 | 5 | 5 | 1 | 0 | 40 |
| `mat-09` | Exponencial e logaritmos | Alavancador 780+ | 6 | `mat-05` | 2 | 5 | 5 | 1 | 0 | 40 |
| `mat-11` | Projeções ortogonais e geometria analítica básica | Alavancador 780+ | 4 | `mat-04` | 2 | 5 | 5 | 0 | 1 | 40 |

### Redação (`red`) — Redação (5 missões)

| ID | Assunto | Nível TRI | Inc. (1–10) | Pré-requisitos | Res. | Prát. | Fórm. | Gráf. | Img. | Min |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| `red-c2` | C2 · Tema e tipo textual | Base TRI | 🔥 10 | — | 2 | 5 | 3 | 0 | 0 | 30 |
| `red-c5` | C5 · Proposta de intervenção | Base TRI | 🔥 10 | — | 2 | 5 | 3 | 0 | 0 | 30 |
| `red-c3` | C3 · Argumentação | Núcleo | 🔥 10 | `red-c2` | 2 | 5 | 3 | 0 | 0 | 30 |
| `red-c4` | C4 · Coesão | Núcleo | 🔥 10 | — | 2 | 5 | 3 | 0 | 0 | 30 |
| `red-c1` | C1 · Norma culta | Núcleo | 🔥 10 | — | 2 | 5 | 3 | 0 | 0 | 30 |

### Português (`por`) — Linguagens (10 missões)

| ID | Assunto | Nível TRI | Inc. (1–10) | Pré-requisitos | Res. | Prát. | Fórm. | Gráf. | Img. | Min |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| `por-02` | Gêneros textuais e multimodalidade (notícia, publicidade, charges) | Base TRI | 🔥 10 | — | 2 | 9 | 4 | 0 | 4 | 35 |
| `por-03` | Texto informativo, divulgação e interpretação textual | Base TRI | 🔥 10 | — | 2 | 6 | 3 | 0 | 1 | 30 |
| `por-01` | Texto argumentativo e de opinião | Base TRI | 🔥 9 | — | 2 | 5 | 3 | 0 | 0 | 35 |
| `por-04` | Variação linguística e registro | Base TRI | 7 | — | 2 | 5 | 3 | 0 | 0 | 30 |
| `por-05` | Funções da linguagem | Núcleo | 5 | — | 2 | 6 | 3 | 0 | 1 | 30 |
| `por-06` | Coesão, coerência e gramática aplicada ao texto | Núcleo | 6 | — | 2 | 6 | 3 | 0 | 1 | 30 |
| `por-08` | Literatura contemporânea, poesia e intertextualidade | Núcleo | 🔥 10 | — | 2 | 5 | 5 | 0 | 0 | 40 |
| `por-07` | Escolas literárias: Realismo ao Modernismo | Núcleo | 🔥 9 | — | 2 | 5 | 5 | 0 | 0 | 40 |
| `por-09` | Artes: arte contemporânea, vanguardas e patrimônio | Núcleo | 🔥 10 | — | 2 | 5 | 5 | 0 | 0 | 40 |
| `por-10` | Educação Física: cultura corporal, mídia e TICs | Base TRI | 6 | — | 2 | 5 | 5 | 0 | 0 | 35 |

### Física (`fis`) — Ciências da Natureza (8 missões)

| ID | Assunto | Nível TRI | Inc. (1–10) | Pré-requisitos | Res. | Prát. | Fórm. | Gráf. | Img. | Min |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| `fis-02` | Termologia (transmissão, calorimetria, potência, gases) | Base TRI | 🔥 9 | — | 2 | 5 | 3 | 1 | 1 | 40 |
| `fis-03` | Ondulatória e óptica (fenômenos, Doppler, visão) | Núcleo | 8 | — | 2 | 5 | 3 | 1 | 2 | 40 |
| `fis-04` | Cinemática e dinâmica (MU/MUV, MCU, Newton, atrito) | Núcleo | 8 | — | 2 | 5 | 3 | 1 | 1 | 40 |
| `fis-06` | Energia, trabalho e potência | Núcleo | 6 | `fis-04` | 2 | 5 | 3 | 1 | 0 | 40 |
| `fis-01` | Eletricidade (circuitos, Ohm, potência, geradores) | Alavancador 780+ | 🔥 10 | — | 2 | 5 | 3 | 1 | 1 | 40 |
| `fis-05` | Estática, hidrostática e gravitação | Alavancador 780+ | 4 | `fis-04` | 2 | 5 | 3 | 1 | 1 | 40 |
| `fis-07` | Eletromagnetismo e indução | Alavancador 780+ | 5 | `fis-01` | 2 | 5 | 5 | 0 | 0 | 40 |
| `fis-08` | Impulso, quantidade de movimento e colisões | Alavancador 780+ | 4 | `fis-04` | 2 | 5 | 5 | 1 | 0 | 40 |

### História (`his`) — Ciências Humanas (8 missões)

| ID | Assunto | Nível TRI | Inc. (1–10) | Pré-requisitos | Res. | Prát. | Fórm. | Gráf. | Img. | Min |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| `his-01` | Expansão marítima e Brasil Colônia | Base TRI | 8 | — | 2 | 5 | 5 | 0 | 0 | 40 |
| `his-08` | Nova República, Patrimônio e Memória | Base TRI | 🔥 9 | — | 2 | 5 | 5 | 0 | 0 | 40 |
| `his-02` | República Velha, Era Vargas e Estado Novo | Núcleo | 8 | — | 2 | 5 | 6 | 0 | 0 | 40 |
| `his-03` | Antiguidade e Idade Média | Núcleo | 7 | — | 2 | 5 | 6 | 0 | 0 | 35 |
| `his-06` | Idade Moderna europeia | Núcleo | 7 | — | 2 | 5 | 6 | 0 | 0 | 35 |
| `his-04` | Mundo contemporâneo (Guerras, Guerra Fria, séc. XX) | Núcleo | 6 | — | 2 | 5 | 6 | 0 | 0 | 35 |
| `his-05` | Brasil Império | Núcleo | 6 | — | 2 | 5 | 5 | 0 | 0 | 35 |
| `his-07` | República Populista e Ditadura Militar (1945–1985) | Núcleo | 5 | `his-02` | 2 | 5 | 5 | 0 | 0 | 40 |

### Química (`qui`) — Ciências da Natureza (13 missões)

| ID | Assunto | Nível TRI | Inc. (1–10) | Pré-requisitos | Res. | Prát. | Fórm. | Gráf. | Img. | Min |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| `qui-08` | Substâncias e separação de misturas | Base TRI | 6 | — | 2 | 5 | 4 | 2 | 0 | 35 |
| `qui-09` | Ligações, geometria, polaridade e forças intermoleculares | Base TRI | 7 | — | 2 | 5 | 4 | 1 | 1 | 40 |
| `qui-02` | Funções inorgânicas, pH e reações | Base TRI | 6 | — | 2 | 5 | 5 | 0 | 0 | 35 |
| `qui-06` | Química ambiental | Base TRI | 3 | — | 2 | 5 | 5 | 2 | 0 | 35 |
| `qui-01` | Atomística, tabela periódica e terras raras | Base TRI | 5 | — | 2 | 5 | 5 | 1 | 1 | 40 |
| `qui-05` | Química orgânica: cadeias, funções e propriedades | Núcleo | 6 | `qui-09` | 2 | 5 | 4 | 1 | 1 | 40 |
| `qui-10` | Soluções e concentração | Núcleo | 6 | `qui-08` | 2 | 5 | 5 | 1 | 0 | 40 |
| `qui-11` | Termoquímica | Núcleo | 3 | — | 2 | 5 | 5 | 1 | 0 | 35 |
| `qui-07` | Radioatividade | Núcleo | 3 | `qui-01` | 2 | 5 | 5 | 1 | 6 | 30 |
| `qui-03` | Estequiometria, pureza e rendimento | Alavancador 780+ | 6 | `qui-02` | 2 | 5 | 5 | 0 | 0 | 40 |
| `qui-04` | Eletroquímica (pilhas, ddp, eletrólise) | Alavancador 780+ | 6 | `qui-02` | 2 | 5 | 5 | 0 | 0 | 40 |
| `qui-12` | Cinética e equilíbrio químico (Le Chatelier, pH) | Alavancador 780+ | 5 | `qui-10` | 2 | 5 | 5 | 1 | 0 | 40 |
| `qui-13` | Reações orgânicas, isomeria e polímeros | Alavancador 780+ | 5 | `qui-05` | 2 | 5 | 5 | 1 | 0 | 40 |

### Geografia (`geo`) — Ciências Humanas (8 missões)

| ID | Assunto | Nível TRI | Inc. (1–10) | Pré-requisitos | Res. | Prát. | Fórm. | Gráf. | Img. | Min |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| `geo-05` | Geografia agrária | Base TRI | 8 | — | 2 | 5 | 5 | 0 | 1 | 35 |
| `geo-03` | Geografia urbana | Base TRI | 8 | — | 2 | 5 | 5 | 0 | 2 | 35 |
| `geo-04` | Geopolítica e globalização | Núcleo | 8 | — | 2 | 5 | 5 | 0 | 0 | 35 |
| `geo-01` | Geografia física (geologia, relevo, clima, solos, hidrosfera) | Núcleo | 6 | — | 2 | 5 | 5 | 0 | 3 | 40 |
| `geo-02` | Meio ambiente e mudanças climáticas | Base TRI | 4 | — | 2 | 5 | 5 | 0 | 2 | 40 |
| `geo-06` | Geografia da população e migrações | Base TRI | 4 | — | 2 | 5 | 5 | 0 | 1 | 35 |
| `geo-08` | Indústria, energia, transportes, comércio e serviços | Núcleo | 4 | — | 2 | 5 | 5 | 1 | 0 | 40 |
| `geo-07` | Cartografia, escalas, projeções e fusos horários | Núcleo | 5 | — | 2 | 5 | 5 | 1 | 0 | 40 |

### Biologia (`bio`) — Ciências da Natureza (9 missões)

| ID | Assunto | Nível TRI | Inc. (1–10) | Pré-requisitos | Res. | Prát. | Fórm. | Gráf. | Img. | Min |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| `bio-06` | Ecologia (impactos ambientais, ciclos, relações, biomas) | Base TRI | 🔥 10 | — | 2 | 5 | 5 | 1 | 1 | 40 |
| `bio-01` | Citologia, bioquímica celular e histologia | Base TRI | 5 | — | 2 | 5 | 5 | 0 | 1 | 40 |
| `bio-04` | Microbiologia, doenças e imunologia | Base TRI | 6 | `bio-01` | 2 | 5 | 5 | 1 | 0 | 35 |
| `bio-08` | Zoologia (artrópodes, vetores) e parasitoses | Núcleo | 6 | `bio-04` | 2 | 5 | 5 | 1 | 0 | 35 |
| `bio-05` | Fisiologia humana | Núcleo | 6 | `bio-01` | 2 | 5 | 5 | 1 | 0 | 40 |
| `bio-07` | Bioenergética (respiração, fotossíntese, fermentação) | Núcleo | 6 | `bio-01` | 2 | 5 | 5 | 1 | 0 | 40 |
| `bio-09` | Botânica (fisiologia, anatomia e adaptações) | Núcleo | 6 | `bio-07` | 2 | 5 | 5 | 1 | 0 | 35 |
| `bio-03` | Evolução e especiação | Núcleo | 6 | `bio-02` | 2 | 5 | 5 | 1 | 0 | 35 |
| `bio-02` | Genética, citogenética e biotecnologia | Alavancador 780+ | 4 | `bio-01` | 2 | 5 | 5 | 0 | 1 | 40 |

### Filosofia (`fil`) — Ciências Humanas (5 missões)

| ID | Assunto | Nível TRI | Inc. (1–10) | Pré-requisitos | Res. | Prát. | Fórm. | Gráf. | Img. | Min |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| `fil-03` | Antiguidade e Idade Média | Base TRI | 🔥 10 | — | 2 | 5 | 6 | 0 | 0 | 40 |
| `fil-04` | Razão e conhecimento na modernidade | Núcleo | 🔥 9 | `fil-03` | 2 | 5 | 6 | 0 | 0 | 40 |
| `fil-01` | Ética, poder e política contemporâneas (Foucault, Arendt, Rawls, Frankfurt) | Núcleo | 8 | `fil-05` | 2 | 5 | 5 | 0 | 0 | 40 |
| `fil-05` | Ética e política na modernidade (Maquiavel, contratualistas) | Núcleo | 5 | `fil-03` | 2 | 5 | 5 | 0 | 0 | 35 |
| `fil-02` | Fenomenologia, existencialismo e bioética | Alavancador 780+ | 4 | `fil-04` | 2 | 5 | 5 | 0 | 0 | 40 |

### Sociologia (`soc`) — Ciências Humanas (7 missões)

| ID | Assunto | Nível TRI | Inc. (1–10) | Pré-requisitos | Res. | Prát. | Fórm. | Gráf. | Img. | Min |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| `soc-02` | Cultura, identidade, indústria cultural e patrimônio | Base TRI | 🔥 9 | — | 2 | 5 | 5 | 0 | 0 | 40 |
| `soc-01` | Desigualdade, classe, raça e gênero (movimentos sociais) | Base TRI | 🔥 9 | — | 2 | 5 | 5 | 1 | 0 | 40 |
| `soc-05` | Movimentos sociais, Estado e cidadania | Base TRI | 🔥 9 | — | 2 | 5 | 5 | 0 | 0 | 40 |
| `soc-07` | Sociologia brasileira e manifestações culturais | Núcleo | 8 | `soc-03` | 2 | 5 | 5 | 0 | 0 | 40 |
| `soc-03` | Teoria social clássica e contemporânea | Núcleo | 7 | — | 2 | 5 | 5 | 0 | 0 | 40 |
| `soc-04` | Mundo do trabalho | Núcleo | 6 | `soc-03` | 2 | 5 | 5 | 0 | 0 | 35 |
| `soc-06` | Direitos humanos, comunicação e migrações | Base TRI | 5 | — | 2 | 5 | 5 | 1 | 0 | 35 |

### Inglês (`ing`) — Linguagens (3 missões)

| ID | Assunto | Nível TRI | Inc. (1–10) | Pré-requisitos | Res. | Prát. | Fórm. | Gráf. | Img. | Min |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| `ing-01` | Interpretação de textos da internet e jornalísticos | Base TRI | 🔥 10 | — | 2 | 6 | 5 | 0 | 1 | 35 |
| `ing-02` | Interpretação de textos literários, ironia e referência | Base TRI | 🔥 9 | — | 2 | 8 | 5 | 0 | 3 | 35 |
| `ing-03` | Vocabulário contextual, sinônimos e textos publicitários | Núcleo | 6 | `ing-01` | 2 | 6 | 5 | 0 | 1 | 35 |

### Espanhol (`esp`) — Linguagens (3 missões)

| ID | Assunto | Nível TRI | Inc. (1–10) | Pré-requisitos | Res. | Prát. | Fórm. | Gráf. | Img. | Min |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---:|
| `esp-01` | Interpretação de textos da internet e jornalísticos | Base TRI | 🔥 10 | — | 2 | 7 | 5 | 0 | 2 | 35 |
| `esp-02` | Interpretação de textos literários, ironia e referência | Base TRI | 🔥 9 | — | 2 | 5 | 5 | 0 | 0 | 35 |
| `esp-03` | Vocabulário contextual, sinônimos e textos publicitários | Núcleo | 6 | `esp-01` | 2 | 6 | 5 | 0 | 1 | 35 |

---

## 4. Onboarding de 8 Passos e Teste Diagnóstico Inteligente

### 4.1 Questionário inicial (`js/onboarding.js`)

Ao abrir a plataforma sem perfil salvo (ou ao acessar `#/perfil`), o aluno percorre **8 perguntas** rápidas:

1. **Nome completo:** exige ao menos nome e sobrenome; exibido nos relatórios enviados ao professor.
2. **Meta de nota:** **`650+`** (pesos equilibrados `1,00`), **`720+`** ou **`780+`** (ativa `pesoTRI`, dando mais espaço a Matemática, Redação e Natureza).
3. **Língua estrangeira:** **Inglês (`ing`)** ou **Espanhol (`esp`)** — filtra mapa, biblioteca, domínio, simulados e diagnóstico (87 assuntos ativos por aluno).
4. **Dias por semana:** `3` a `7` dias.
5. **Tempo por dia:** `30–40 min` (`1` bloco/dia), `~1 hora` (`2` blocos/dia) ou `1h30+` (`3` blocos/dia). Determina o tamanho da volta semanal (`max(4, dias × blocosDia)`).
6. **Autoavaliação por matéria:** para cada uma das 11 disciplinas ativas: *Domino* (`1 → 0.6`), *Mais ou menos* (`2 → 1.0`) ou *Tenho dificuldade* (`3 → 1.5`).
7. **Notas anteriores do ENEM *(opcional)*:** se já fez a prova, permite informar `0–1000` por área (aciona `E.fatorEnem`).
8. **Convite ao Teste Diagnóstico *(opcional)*:** exibe a contagem dinâmica de slots ativos (**27 questões em 3 rodadas**, começando pelas **11 questões Base TRI** da Rodada 1). Ao concluir, roda animação *"Montando o seu ciclo…"* e direciona para `/teste` ou `/`. Ao refazer `#/perfil`, `concluir()` preserva integralmente `autoAssunto` (Mapa de Domínio) e o histórico.

### 4.2 Banco diagnóstico 3× (`87` questões · `29` slots × `3` variantes)

Para impedir memorização de gabaritos em retestes, `M.diagnostico` possui **29 slots calibrados**, cada um com **3 variantes equivalentes**, totalizando **87 questões** (`81` ativas por aluno após filtro de idioma; distribuição equilibrada de respostas `A:18, B:17, C:18, D:17, E:17`):

| Rodada | Slot | Matéria | Nível | Banco |
|---|---|---|---|---|
| Rodada 1 (Base TRI) | `mat-r1` | Matemática | Nível 1 | 3 variantes |
| Rodada 1 (Base TRI) | `por-r1` | Português | Nível 1 | 3 variantes |
| Rodada 1 (Base TRI) | `fis-r1` | Física | Nível 1 | 3 variantes |
| Rodada 1 (Base TRI) | `his-r1` | História | Nível 1 | 3 variantes |
| Rodada 1 (Base TRI) | `qui-r1` | Química | Nível 1 | 3 variantes |
| Rodada 1 (Base TRI) | `geo-r1` | Geografia | Nível 1 | 3 variantes |
| Rodada 1 (Base TRI) | `bio-r1` | Biologia | Nível 1 | 3 variantes |
| Rodada 1 (Base TRI) | `fil-r1` | Filosofia | Nível 1 | 3 variantes |
| Rodada 1 (Base TRI) | `soc-r1` | Sociologia | Nível 1 | 3 variantes |
| Rodada 1 (Base TRI) | `ing-r1` | Inglês | Nível 1 | 3 variantes |
| Rodada 1 (Base TRI) | `esp-r1` | Espanhol | Nível 1 | 3 variantes |
| Rodada 1 (Base TRI) | `red-r1` | Redação | Nível 1 | 3 variantes |
| Rodada 2 (Núcleo) | `mat-r2` | Matemática | Nível 2 | 3 variantes |
| Rodada 2 (Núcleo) | `por-r2` | Português | Nível 2 | 3 variantes |
| Rodada 2 (Núcleo) | `fis-r2` | Física | Nível 2 | 3 variantes |
| Rodada 2 (Núcleo) | `his-r2` | História | Nível 2 | 3 variantes |
| Rodada 2 (Núcleo) | `qui-r2` | Química | Nível 2 | 3 variantes |
| Rodada 2 (Núcleo) | `geo-r2` | Geografia | Nível 2 | 3 variantes |
| Rodada 2 (Núcleo) | `bio-r2` | Biologia | Nível 2 | 3 variantes |
| Rodada 2 (Núcleo) | `fil-r2` | Filosofia | Nível 2 | 3 variantes |
| Rodada 2 (Núcleo) | `soc-r2` | Sociologia | Nível 2 | 3 variantes |
| Rodada 2 (Núcleo) | `ing-r2` | Inglês | Nível 2 | 3 variantes |
| Rodada 2 (Núcleo) | `esp-r2` | Espanhol | Nível 2 | 3 variantes |
| Rodada 2 (Núcleo) | `red-r2` | Redação | Nível 2 | 3 variantes |
| Rodada 3 (Aprofundamento) | `mat-r3` | Matemática | Nível 2 | 3 variantes |
| Rodada 3 (Aprofundamento) | `por-r3` | Português | Nível 2 | 3 variantes |
| Rodada 3 (Aprofundamento) | `fis-r3` | Física | Nível 2 | 3 variantes |
| Rodada 3 (Aprofundamento) | `qui-r3` | Química | Nível 2 | 3 variantes |
| Rodada 3 (Aprofundamento) | `bio-r3` | Biologia | Nível 2 | 3 variantes |

### 4.3 Algoritmo de sorteio, anti-repetição e execução (`E.sortearDiagnostico`)

1. **Histórico de recência (`s.testeVistos`):** cada questão respondida é gravada no final da fila (teto de 120 registros). Em novas tentativas, o algoritmo escolhe apenas variantes **não vistas** daquele slot — garantindo **3 tentativas completas consecutivas 100% inéditas (27 × 3 = 81 questões únicas)**. Se todas as variantes de um slot já foram vistas, descarta automaticamente a vista mais recentemente.
2. **Embaralhamento Fisher-Yates por rodada:** mantém a progressão pedagógica **Rodada 1 (Base TRI) → Rodada 2 (Núcleo) → Rodada 3 (Aprofundamento)**, mas embaralha a ordem interna das questões em cada rodada.
3. **Escalonador sem colisão adjacente de área:** usa verificação gulosa crítica (`cnt[area] * 2 >= pool.length`) para garantir que **nunca** apareçam duas questões seguidas da mesma área dentro de uma rodada (testado em 400 sorteios com 0 colisões — inclusive na Rodada 3, que tem 3 itens de Natureza e 2 de outras áreas).
4. **Alternativas `A–E` não são embaralhadas:** para preservar referências textuais em comentários de questões legadas (ex.: *"A alternativa E está correta porque..."*).
5. **Cronômetro e ritmo:** cada questão exibe timer live com referência **`3:00`** (amarelo aos `3:00`, vermelho aos `4:00`). Ao final, calcula tempo total, tempo médio por questão e tempo médio por matéria.
6. **Retomada / encerramento parcial seguro:** o botão *"Parar o teste e usar o que já respondi"* aproveita todas as respostas dadas. Se o aluno já tinha um teste anterior e não cobriu todas as 11 matérias na nova tentativa, o site **mantém** o resultado anterior das matérias não respondidas e exibe banner com botão *"Limpar resultados antigos dessas matérias"*.
7. **Integração com Redação e Caderno de Erros:** erros nos slots de Redação (`q.assunto`) gravam `0` em `s.testeAssuntos`, priorizando aquela competência em `E.filaRed`. Na tela final, um botão de 1 clique envia todas as questões erradas para o Caderno de Erros (`diag:<qid>`).

---

## 5. Motor Matemático do Ciclo Adaptativo (`js/motor.js`)

O coração da plataforma é 100% determinístico, transparente e recalculado instantaneamente sempre que o aluno altera metas, faz o diagnóstico, marca domínio, conclui missões ou lança simulados.

### 5.1 Autoavaliação efetiva por matéria (`E.autoEfetiva`)

Converte a autoavaliação em multiplicador `SELF = {1: 0.6, 2: 1.0, 3: 1.5}`. Se o aluno avaliou assuntos pendentes daquela matéria no **Mapa de Domínio**, o fator dos assuntos entra progressivamente conforme a cobertura (`cov`), saturando ao marcar pelo menos 3 assuntos:

$$\text{cov} = \min\left(1,\; \frac{n_{\text{avaliados pendentes}}}{\max(1,\; \min(3,\; N_{\text{assuntos da matéria}}))}\right)$$

$$f_s(m) = (1 - \text{cov}) \cdot f_{s,\text{mat}}(m) + \text{cov} \cdot \overline{f_{s,\text{assuntos}}}(m)$$

### 5.2 Dificuldade com decaimento progressivo do diagnóstico (`E.dificuldade`)

Evita que um único teste inicial de 2–3 questões dite o ciclo para sempre. Conforme o aluno resolve questões reais nas missões (1ª tentativa), a confiança nas missões (`confM`) sobe de `0` a `1` ao atingir **20 questões**, enquanto o peso do diagnóstico decai linearmente de **70% para 0%**:

$$f_t(m) = 1{,}5 - 0{,}9 \cdot \frac{\text{acertos}_{\text{diag}}}{\text{total}_{\text{diag}}}, \qquad f_m(m) = 1{,}5 - 0{,}9 \cdot \frac{\text{acertos}_{\text{missões}}}{\text{total}_{\text{missões}}}$$

$$\text{confM} = \min\left(1,\; \frac{\text{total}_{\text{missões}}}{20}\right), \qquad w_M = 0{,}75 \cdot \text{confM}, \qquad w_T = 0{,}70 \cdot (1 - \text{confM}), \qquad w_S = 1 - w_M - w_T$$

$$D(m) = w_S \cdot f_s(m) + w_T \cdot f_t(m) + w_M \cdot f_m(m)$$

*Exemplos:* **Dia 1** (sem missões): `70%` diagnóstico + `30%` autoavaliação. **Após 10 questões** (`confM = 0,5`): `37,5%` missões + `35%` diagnóstico + `27,5%` autoavaliação. **Após 20+ questões** (`confM = 1`): `75%` missões reais + **`0%` diagnóstico** + `25%` autoavaliação.

### 5.3 Fator ENEM anterior e lacuna dos últimos 3 simulados

- **`E.fatorEnem(s, area)`:** compara a nota informada com `faixasEnem` da área → **`1,30`** (abaixo da faixa 1), **`1,10`** (abaixo da faixa 2), **`0,95`** (abaixo da faixa 3), **`0,80`** (acima ou igual à faixa 3) ou `1,00` (se não informou).
- **`E.fatorLacunaSimulado(s, area)`:** usa a média de aproveitamento `acc` (acertos ÷ 45 ou nota redação ÷ 1000) dos **últimos 3 simulados**:

$$L(a) = \max\left(0{,}80,\; \min\left(1{,}35,\; 1{,}35 - 0{,}65 \cdot \overline{\text{acc}}(a)\right)\right)$$

### 5.4 Peso final e divisão percentual (`E.pesoMateria` e `E.prioridades`)

$$P(m) = W_{\text{área}}(m) \cdot \text{parte}(m) \cdot D(m) \cdot F_{\text{ENEM}}(m) \cdot L(m)$$

Onde $W_{\text{área}}$ é `pesoTRI` se `metaNota >= 720`, ou `1,0` caso contrário. **Redação é excluída de `E.prioridades`** porque possui um **bloco fixo garantido em toda volta semanal**.

### 5.5 Ordenação interna da matéria (`ordenarMateria`)

Dentro de cada matéria pendente, os assuntos são ordenados respeitando 4 regras rígidas:
1. **Nível TRI crescente** (`1` Base TRI → `2` Núcleo → `3` Alavancador 780+).
2. **Domínio por assunto** dentro do mesmo nível: **Dificuldade (`3`) → neutro/Médio (`2`) → Domino (`1`)**.
3. **Desempate por tipo de disciplina:**
   - **Matérias modulares** (`bio`, `geo`, `his`, `fil`, `soc`, `por`): incidência (`inc`) decrescente.
   - **Matérias sequenciais** (`mat`, `fis`, `qui`, `ing`, `esp`): ordem pedagógica original do mapa.
4. **Resolução topológica de pré-requisitos:** garante que nenhum assunto entre na frente de um pré-requisito ainda pendente na fila (ou ainda não concluído/pulado).

### 5.6 Intercalação entre matérias — *Weighted Stride Scheduling* (`E.fila`)

Para escolher qual matéria ocupa o próximo slot da fila (sem Redação), cada matéria `l` tem um acumulador `pass` (iniciado em `0`) e calcula dinamicamente o passo (`calcStep`) baseado no **próximo assunto da ponta**:

$$\text{incNorm}(m, a) = \frac{\text{inc}(a)}{\overline{\text{inc}}(m)}, \qquad \text{fatorNivel} = \{1: 1{,}25,\; 2: 1{,}00,\; 3: 0{,}80\}, \qquad \text{fatorAssunto} = \{1: 0{,}72,\; 2: 1{,}00,\; 3: 1{,}30\}$$

$$\text{step}(l) = \frac{1}{P(m) \cdot \text{incNorm}(m, a) \cdot \text{fatorNivel}(\text{nível}) \cdot \text{fatorAssunto}(a)}$$

A cada iteração, escolhe-se a matéria com menor **score efetivo** (com penalidade anti-repetição de **`×1,15`** se houver outra área disponível):

$$\text{score}(l) = (\text{pass}_l + \text{step}(l)) \cdot \begin{cases} 1{,}15 & \text{se área}(l) = \text{últimaÁrea e há outra área} \\ 1{,}00 & \text{caso contrário} \end{cases}$$

Assuntos marcados com **"Adiantar"** têm prioridade absoluta na frente da fila.

### 5.7 Fila de Redação, montagem da volta semanal e estimativa de término

- **`E.filaRed(s)`:** ordena as 5 competências priorizando erros do diagnóstico (`testeAssuntos[id] === 0`) e assuntos marcados como `Dificuldade` (`3`), depois neutros/médios, depois `Domino`, respeitando ordem pedagógica e `prereqs`.
- **`E.montarItens(s, manter)`:** monta uma volta com `size = max(4, dias × blocosDia)` blocos:
  - Preserva itens já concluídos (`manter`).
  - Preenche o corpo com assuntos da `E.fila` (priorizando `pub: true`).
  - Insere **1 bloco de Redação** (próximo item de `E.filaRed` ou `red-livre`) exatamente no **meio da volta**.
  - Coloca **1 bloco `rev`** (Revisão do Caderno de Erros) sempre no **final da volta**.
- **`E.estimativa(s)` e `E.alertaRitmo(s)`:** divide o total de blocos pendentes por `blocosSemana - 1` (descontando o bloco fixo de revisão) para projetar semanas restantes e data final. Se ultrapassar a data do ENEM (`2027-11-07`), dispara alerta automático de ritmo no Painel e no Painel do Professor.

---

## 6. Telas Principais: Início, Meu Ciclo, Biblioteca e Mapa de Domínio

### 6.1 Painel Inicial (`#/`)
- **Cabeçalho hero:** contagem regressiva dinâmica para o ENEM, meta de nota, saudação com número da volta atual e **Roda do Ciclo em SVG** (cada fatia representa 1 bloco da volta, com cor fixa da área, opacidade diferenciada entre feito/pendente e pulso suave no bloco atual).
- **Card *Seu próximo bloco*:** borda esquerda na cor da área, estimativa de tempo, botão **`Começar →`**, atalho **`Estudei por fora`** e **`Ver a volta`**.
- **Card *Primeiros passos*** (enquanto não dispensado/concluído) e **banners dinâmicos**: aviso de navegador interno, lembrete do dia (estudo e/ou redação), alerta de ritmo atrasado e lembrete de backup após 14 dias.
- **KPIs (carrossel snap com dots indicadores no celular):** assuntos concluídos (+ contagem *por fora*), erros vencidos hoje (atalho direto para `#/erros`) e data estimada de término.
- **Card *Constância desta semana*:** barra de 7 dias (`Seg–Dom`), sequência de dias seguidos (🔥), resumo dos horários de estudo/redação e botão de configuração rápida.
- **Card *Rumo à meta*:** último simulado vs. meta, última redação e atalhos para Simulados e Redação.
- **Progresso por área** (barra de conclusão + % de acertos na 1ª tentativa, excluindo *por fora*) e bloco de envio ao professor / instalação PWA / tour.

### 6.2 Meu Ciclo (`#/ciclo`)
- Lista completa dos blocos da volta semanal atual (com status `feito`, `agora`, `por fora` e link inline `Estudei por fora`), acompanhada da **Roda do Ciclo**.
- **Próximos na fila:** lista os 12 assuntos seguintes fora da volta atual com botões `Adiantar` (com aviso se faltar pré-requisito) e `Estudei por fora`.
- **Suas prioridades:** barras percentuais de todas as matérias objetivas (Redação fora da divisão por ter slot fixo), fim estimado e atalhos para `Refazer questionário`, `Refazer teste` e `Mapa de domínio`.

### 6.3 Biblioteca Completa (`#/biblioteca` — v2 otimizada por `js/mobile.js`)
- **Busca instantânea sem acentos** (ex.: `logaritmo`, `foucault`, `ecologia`) por assunto, matéria ou ID.
- **Chips de filtro com contadores dinâmicos:** `A estudar`, `Nesta volta`, `Base TRI`, `🔥 9–10`, `Com questões`, além de `🔴 Dificuldades` (exibido quando há assuntos marcados), `Expandir/Recolher todas` e legenda **`O que são os selos?`**.
- **Barra de salto rápido por área** (`Linguagens`, `Humanas`, `Natureza`, `Matemática`, `Redação`) com scroll suave compensando o topo fixo.
- **Acordeões por matéria** com anel de progresso CSS `conic-gradient` (`feitas/total`), botão **`📐 Fórmulas de...` / `📌 Quadros-resumo de...`** (agrega em modal `abertura.formulas` de todas as missões publicadas da matéria) e lista de assuntos com barra visual de incidência (10 risquinhos, vermelha em 9–10).
- **Menu de ações `⋯` por assunto (bottom sheet no celular):**
  - Seletor rápido de **Domínio** (`Domino` / `Médio` / `Dificuldade` com toggle off)
  - **`Estudar agora`** / `Revisar a missão`
  - **`Provar com 2 questões`**: sorteia 2 questões da missão; acertou `2/2`, dispensa o assunto do ciclo com confete; errou, nada muda e oferece trazer para esta volta
  - **`Estudei por fora`**: escolhe fonte (`Livro/Apostila`, `Videoaula`, `Cursinho/Aula`, `Outro`) e marca como concluído — ou pula direto para as questões (`A.abrirEm = {etapa: 'praticar'}`)
  - **`Trazer para esta volta`** (verifica `prereqsPendentes` e sugere adiantar o pré-requisito primeiro)
  - **`Voltar à fila`** (se pulado) ou **`Reestudar`** (se concluído)

### 6.4 Mapa de Domínio (`#/dominio` — `js/dominio.js`)
Autoavaliação **totalmente opcional**, assunto por assunto, integrada em tempo real ao motor do ciclo:
- **Estado neutro padrão:** o aluno só marca o que quiser; tocar de novo no botão ativo desmarca (`0`).
- **3 estados:** `Domino` (`1`, fator **`0.72`**), `Médio` (`2`, fator **`1.00`**) e `Dificuldade` (`3`, fator **`1.30`**).
- **Resumo no topo:** barra de progresso de assuntos avaliados e contadores `dif / médio / dom`.
- **Busca, filtros com contadores** (`Todos`, `Dificuldades`, `Médios`, `Dominados`, `Não avaliados`), salto por área e **ações em lote por matéria** (`Marcar matéria: Domino / Médio / Dificuldade / Limpar`).
- **Atalho `"Pular com 2 questões"`:** aparece diretamente em assuntos marcados como `Domino` que ainda estão pendentes.
- **Efeitos integrados em toda a plataforma:**
  1. Recalcula imediatamente `E.autoEfetiva`, `E.fila`, `E.filaRed` e a volta atual.
  2. Dentro da missão: assuntos `Domino` exibem banner verde sugerindo ir direto às questões ou provar com 2 questões; assuntos `Dificuldade` exibem tag vermelha de destaque.
  3. **Auto-promoção inteligente ao concluir a missão (`E.concluirMissao`):** gabaritou (`100%`) → sobe automaticamente para `Domino` (`1`); acertou `>= 80%` estando em `Dificuldade` (`3`) → promove para `Médio` (`2`).
  4. **Visível para o professor:** compactado no payload v3 (`dd`, `dm`, `da`) e listado em `professor.html`.

---

## 7. Player da Missão (6 Etapas) e Caderno de Erros

### 7.1 As 6 etapas padronizadas (`js/missao.js`)

| Etapa | Conteúdo |
|---|---|
| **1. Abertura** | Tempo estimado, gancho, banner de domínio (se `Domino`/`Dificuldade`), selo de conclusão anterior, incidência no ENEM, *"Por que cai"*, *"O que estudar primeiro"*, fórmulas/quadros-chave e exemplo *Na prática* |
| **2. Teoria** | 3 cartões diretos com HTML rico (tabelas, frações, visores), ilustrações (`t.imagem`/`t.imagens` com zoom) e caixa **`GUARDE ISTO`** |
| **3. Dica do Prof** | 4 atalhos de resolução numerados e cartão em destaque com **mnemônico** |
| **4. Resolvidos** | 2 exercícios estilo ENEM: o aluno tenta primeiro, depois revela a resolução **passo a passo** sob demanda e o box **`O CAMINHO MAIS RÁPIDO`** |
| **5. Pegadinhas** | 4 confusões clássicas em acordeão (`<details>`) + **Checagem de 30 segundos** antes de marcar |
| **6. Praticar** | Bateria de questões reais (mínimo 5 por missão), cronômetro `3:00`, placar visual, registro de causa do erro e gabarito comentado completo |

### 7.2 Recursos integrados ao componente de questão (`A.questao` em `js/ui.js`)
- **Cronômetro por questão:** meta `3:00` (amarelo em `3:00`, vermelho em `4:00`).
- **Atalhos de teclado (desktop):** teclas **`A`–`E`** para selecionar alternativa, **`Enter`** para verificar e **`Enter`** novamente para avançar (ocultados automaticamente em telas touch via `.so-teclado`).
- **Zoom de imagens (`A.renderImagem` / `#qZoom`):** tocar/clicar em qualquer ilustração abre modal ampliado com legenda, trava de scroll, focus trap e fechamento por `Esc`/clique fora.
- **Gráficos interativos (`A.renderGraficoQuestao`):** renderiza `line` ou `bar` (uma ou múltiplas séries) com `Chart.js` local; se indisponível offline, gera automaticamente **tabela HTML equivalente** (`fallbackTabela`).
- **Resultado da missão:** anel SVG animado, percentual, mensagem personalizada, aviso de **auto-promoção de domínio** (se ocorreu), comparação *1ª tentativa vs. melhor*, **confete** para notas `>= 75%` (respeitando `prefers-reduced-motion`) e botão para refazer ou ir ao próximo bloco.
- **Tentativa fora do ciclo:** quem chegou por *"Estudei por fora → Ir direto para as questões"* começa direto na aba **Praticar**, preservando a flag `externo` e a `fonte`.

### 7.3 Caderno de Erros e revisão espaçada (`#/erros`)
- **Agenda automática:** toda questão errada em missão, Mini-Simulado ou enviada do Diagnóstico entra com revisão agendada em **`3` dias**.
- **Progressão dos intervalos:** **`3 → 7 → 21 → 45 dias`** (`INTERVALOS_REV = [3, 7, 21, 45]`).
  - **Acertou:** avança para o próximo estágio; após acertar a revisão de **45 dias**, a questão sai do caderno.
  - **Errou:** reinicia imediatamente para o estágio `0` (**3 dias**).
- **Suporte unificado:** revisa erros de missões (`<missao>:<idx>`) e questões diagnósticas (`diag:<qid>`) na mesma sessão em modo foco. Se alguma questão deixar de existir no mapa, é limpa automaticamente sem travar a fila.
- **Diagnóstico de causas de erro:** exibe barras percentuais dos 4 motivos registrados durante a prática (`Faltou conteúdo`, `Interpretação`, `Desatenção/conta`, `Faltou tempo`). Os contadores permanecem salvos mesmo depois que a questão sai do caderno.
- **Dia sem pendências:** permite marcar manualmente o bloco de revisão da volta como concluído e sugere reler a *Dica do Prof* e as *Pegadinhas* das missões feitas.

---

## 8. Simulados, Curva TRI e Mini-Simulado de Retenção

### 8.1 Registro de simulados e estimador TRI (`#/simulados` — `js/simulados.js`)
- **Formatos suportados:** **`Completo`**, **`Dia 1`** (Linguagens, Humanas e Redação) e **`Dia 2`** (Natureza e Matemática) — oculta automaticamente campos não aplicáveis ao dia selecionado.
- **Pré-visualização instantânea:** ao digitar os acertos (`0–45`), exibe a nota estimada em tempo real (`≈ XXX pts TRI`).
- **Nota TRI oficial (opcional):** se o aluno tiver a nota oficial do exame, pode informá-la em campo retrátil para **sobrescrever** a estimativa.
- **Recalibração automática:** ao salvar ou excluir um simulado, `E.recalcularVolta(s)` recalcula a volta usando os **últimos 3 simulados**.

**Tabela de interpolação linear usada em `E.estimarTRI`:**

| Área | 0 acertos | 15 acertos | 25 acertos | 35 acertos | 40 acertos | 45 acertos |
|---|---:|---:|---:|---:|---:|---:|
| **Linguagens** | 300 | 480 | 565 | 635 | 683 | 794 |
| **Humanas** | 320 | 500 | 590 | 685 | 747 | 830 |
| **Natureza** | 320 | 515 | 625 | 730 | 790 | 865 |
| **Matemática** | 340 | 585 | 715 | 830 | 910 | 980 |

### 8.2 KPIs, maior retorno TRI e gráficos
- **4 KPIs:** última média estimada, evolução vs. 1º simulado, distância para a meta configurada e **área de maior retorno TRI** (`(estimarTRI(méd + 5) - estimarTRI(méd)) × pesoTRI`, destacando onde +5 acertos geram mais pontos).
- **Gráfico 1 — Evolução da média geral:** linha com área sombreada adaptada ao tema ativo + linha tracejada verde da meta.
- **Gráfico 2 — Evolução por área:** alternância instantânea entre **`Acertos (0–45)`** e **`Nota estimada`**, com as 4 cores fixas das áreas.
- **Histórico completo** em tabela rolável horizontalmente com exclusão confirmada.

### 8.3 Mini-Simulado de Retenção (10 questões · 30 min)
- Monta automaticamente uma prova rápida com **10 questões em contagem regressiva de 30:00** (aviso amarelo em `6:00`, alerta vermelho em `3:00`).
- **Prioridade de seleção do pool:**
  1. Assuntos concluídos **apenas *"por fora"*** (valida se o aluno realmente fixou).
  2. Assuntos já concluídos no site.
  3. Assuntos ainda pendentes com alta incidência (`notaInc >= 8`) para completar as 10 questões.
- Roda em `modoFoco` com `guardaSaida`, placar superior, registro de causa de erro e envio automático de cada erro para o **Caderno de Erros** (acertos em questões já existentes no caderno avançam a revisão!). Ao final, exibe barras de acerto por matéria e confete se `>= 75%`.

---

## 9. Redação ENEM (C1–C5 e 13 Propostas Oficiais 2020–2026)

A seção `#/redacao` (`js/app.js` + `js/temas-redacao.js` + `img/redacao/`) é dividida em **3 abas claras**: **`📄 Propostas`**, **`✍️ Enviar & Notas`** e **`✅ Checklist & Guia`**.

### 9.1 Banco oficial de 13 propostas do ENEM (2020–2026)

Todas as folhas são exibidas **exatamente como as páginas originais em PDF**, convertidas em imagens WebP otimizadas (200 DPI) com miniaturas leves na galeria:

| # | ID | Ano | Edição | Tipo | Tema Oficial | Arquivo |
|---:|---|---:|---|---|---|---|
| 01 | `enem-2026-1` | **2026** | 1ª Aplicação | 1ª Aplicação | A valorização do Sistema Único de Saúde (SUS) como direito universal | `img/redacao/enem-2026-1.webp` |
| 02 | `enem-2025-1` | **2025** | 1ª Aplicação | 1ª Aplicação | Perspectivas acerca do envelhecimento na sociedade brasileira | `img/redacao/enem-2025-1.webp` |
| 03 | `enem-2025-belem` | **2025** | Aplicação Belém (PA) | Aplicação Especial | A valorização dos trabalhadores rurais no Brasil | `img/redacao/enem-2025-belem.webp` |
| 04 | `enem-2024-1` | **2024** | 1ª Aplicação | 1ª Aplicação | Desafios para a valorização da herança africana no Brasil | `img/redacao/enem-2024-1.webp` |
| 05 | `enem-2024-2` | **2024** | 2ª Aplicação | 2ª Aplicação | Desafios para a valorização da arte de periferia no cenário cultural brasileiro | `img/redacao/enem-2024-2.webp` |
| 06 | `enem-2023-1` | **2023** | 1ª Aplicação | 1ª Aplicação | Desafios para o enfrentamento da invisibilidade do trabalho de cuidado realizado pela mulher no Brasil | `img/redacao/enem-2023-1.webp` |
| 07 | `enem-2023-2` | **2023** | 2ª Aplicação | 2ª Aplicação | Desafios para a (re)inserção socioeconômica da população em situação de rua no Brasil | `img/redacao/enem-2023-2.webp` |
| 08 | `enem-2022-1` | **2022** | 1ª Aplicação | 1ª Aplicação | Desafios para a valorização de comunidades e povos tradicionais no Brasil | `img/redacao/enem-2022-1.webp` |
| 09 | `enem-2022-2` | **2022** | 2ª Aplicação | 2ª Aplicação | Medidas para o enfrentamento da recorrência da insegurança alimentar no Brasil | `img/redacao/enem-2022-2.webp` |
| 10 | `enem-2021-1` | **2021** | 1ª Aplicação | 1ª Aplicação | Invisibilidade e registro civil: garantia de acesso à cidadania no Brasil | `img/redacao/enem-2021-1.webp` |
| 11 | `enem-2021-2` | **2021** | 2ª Aplicação | 2ª Aplicação | Reconhecimento da contribuição das mulheres nas ciências da saúde no Brasil | `img/redacao/enem-2021-2.webp` |
| 12 | `enem-2020-1` | **2020** | 1ª Aplicação | 1ª Aplicação | O estigma associado às doenças mentais na sociedade brasileira | `img/redacao/enem-2020-1.webp` |
| 13 | `enem-2020-2` | **2020** | 2ª Aplicação | 2ª Aplicação | A falta de empatia nas relações sociais no Brasil | `img/redacao/enem-2020-2.webp` |

### 9.2 Leitor de folhas em tela ampla e sorteio aleatório
- **Galeria filtrável:** busca sem acentos por título/ano/aplicação, filtros de status/edição (`Todas`, `Pendentes`, `Feitas`, `1ª Aplicação`, `2ª Aplicação / Belém`) e filtro por ano (`Todos` ou `2020`–`2026`).
- **Escolha aleatória (`🎲`):** sorteia preferencialmente entre propostas **ainda não feitas** sem repetir o tema atual; salva como proposta escolhida e abre a folha oficial imediatamente. Disponível na galeria, dentro do leitor e no modal de lembretes.
- **Leitor dedicado (`#propModal`, tela cheia no celular):**
  - 5 níveis de zoom (**`100%`, `125%`, `150%`, `180%`, `210%`**) via botões `−`/`+`, clique na folha (desktop) ou toque duplo (celular), além de pinça nativa.
  - Navegação **`←`/`→`** entre as 13 propostas, atalhos de teclado (`Esc`, `←`, `→`, `+`, `-`, `0`).
  - Ações no rodapé: **`Usar este tema`** (preenche envio e registro de notas), **`Sortear outro`**, **`Marcar/Desmarcar feita`** e link para abrir a imagem em nova aba.
- **Rotina semanal inline:** seleção de dia(s) da semana (`Dom`–`Sáb`), horário, ativar/pausar lembrete, botão de configurar notificações e exportação `.ics`.

### 9.3 Aba *Enviar & Notas*
- **Metas e diagnóstico:** seletor de meta semanal (`1–3` por semana) e meta de nota (`800` a `1000`). Calcula automaticamente a **competência mais fraca** usando a média das **últimas 4 redações** e oferece botão direto para treinar a missão correspondente (`red-c1` a `red-c5`).
- **Competências e envio pelo WhatsApp:** acesso às 5 missões (`C1`–`C5`), referência de distribuição em 30 linhas (`5 / 9 / 9 / 7`) e botão verde que abre o WhatsApp do professor com mensagem pronta (nome, tema e contagem do checklist) para anexar a foto da folha escrita à mão; marca automaticamente a proposta como feita e conclui o bloco `red-livre` da volta.
- **Registro de notas C1–C5:** seletores em **degraus oficiais de 40 pontos (`0` a `200`)**, preview em tempo real do total (`/1000`), tempo gasto, gráfico de evolução Chart.js comparado à meta de nota e tabela histórica com exclusão confirmada.

### 9.4 Aba *Checklist & Guia*
- **Checklist de autocorreção (20 itens em 5 blocos):** *Tema* (2), *Introdução* (2), *Desenvolvimento* (5), *Proposta de intervenção* (6 — ação, agente, meio, efeito, detalhamento, coerência/direitos humanos) e *O que zera a redação* (3).
- **Estratégia de 60 minutos:** `10 min` (leitura, peças do tema e tese) + `40 min` (escrita definitiva) + `10 min` (revisão com checklist).
- **Banco de 9 repertórios coringa produtivos:** Constituição de 1988 (arts. 5º e 6º), Declaração Universal dos Direitos Humanos (1948), Lei 10.639/2003, ECA (1990), Lei Brasileira de Inclusão (2015), Lei Maria da Penha (2006), LGPD (2018), Carolina Maria de Jesus (*Quarto de despejo*, 1960) e Milton Santos (território e desigualdade).

---

## 10. Rotina Semanal, Notificações Web/PWA e Exportação `.ics`

Módulo `js/lembretes.js` acessível pelo sino **`🔔`** (desktop e mobile), pelo menu *Mais*, pelo card de Constância no Painel e pela tela de Redação:

- **Agendamento duplo independente:**
  - **Horário de estudar:** dias da semana (`Dom`–`Sáb`, padrão Seg–Sex) + horário (padrão `19:00`).
  - **Dia(s) de fazer a redação:** dias da semana (padrão Domingo) + horário (padrão `15:00`), exibindo a proposta escolhida ou sugerindo a próxima pendente com botão de sorteio.
- **Motor de disparo inteligente (`verificarAgora`, checado a cada 30s + `visibilitychange` + `focus`):**
  - **Estudo:** dispara se hoje for dia configurado, o aluno **ainda não estudou hoje**, o horário está na janela `[estMin, estMin + 120 min]` e ainda não disparou na data — incluindo no corpo o **próximo bloco exato** da volta.
  - **Redação:** dispara na janela `[redMin, redMin + 180 min]` se nenhuma redação foi registrada hoje — incluindo a proposta oficial escolhida/sugerida e abrindo direto em `#/redacao`.
  - Usa `ServiceWorkerRegistration.showNotification()` (com fallback para `new Notification()`), respeita permissão do navegador, exibe aviso específico para iOS fora do modo PWA e oferece botão **`Testar notificação`**.
- **Banner no Painel (`bannerHoje`):** mesmo sem permissão de push, exibe cartão visual amigável no dia da redação ou após o horário de estudo configurado.
- **Exportação de agenda `.ics` (`gerarICS` / `baixarICS`):** gera arquivo padrão **iCalendar (RFC 5545)** com recorrência semanal (`RRULE:FREQ=WEEKLY;BYDAY=...`) e alarmes nativos (`VALARM`: `-10 min` e `0 min` para estudo; `-15 min` e `0 min` para redação) — garantindo alarme no celular **mesmo com o navegador fechado ou tela bloqueada** no Google Agenda ou Apple Calendário.

---

## 11. Tutorial Leve e Onboarding Contínuo

Módulo `js/tutorial.js` (estado independente em `promover_guia_v1`, desenhado para ajudar alunos iniciantes sem atrapalhar quem já conhece o app):

1. **Card *"Seus primeiros passos"* no Painel:** checklist de 4 marcos (*Montar seu ciclo* ✓, *Configurar horário de estudo*, *Abrir 1ª missão* e *Enviar plano ao professor*). Atualiza-se automaticamente conforme o aluno interage, pode ser dispensado com 1 toque e some com toast comemorativo ao completar os 4 marcos.
2. **Dica contextual na 1ª missão:** faixa discreta na etapa Abertura explicando que o aluno pode seguir as 6 abas ou pular direto para *Praticar*; some ao clicar em `Entendi`.
3. **Tour rápido Spotlight (5 passos · ~30s):** acionável pelo card de primeiros passos ou a qualquer momento pelo botão **`?`** (desktop) / *Como usar o site* (menu *Mais* mobile). Escurece a tela destacando:
   - Passo 1: *Próximo bloco* (`.proximo`)
   - Passo 2: *Roda do Ciclo* (`.roda-wrap`)
   - Passo 3: *Estudei por fora*
   - Passo 4: *Navegação principal / Tabbar* (Erros, Redação e Simulados)
   - Passo 5: *Sininho de horários e envio ao professor*
   - Suporta teclado (`←`, `→`, `Esc`), foco preso, reposicionamento automático em scroll/resize e adaptação inteligente acima/abaixo no celular.

---

## 12. Sistema de Temas (7 Predefinições + All Black), Acessibilidade e Camada Mobile

### 12.1 Arquitetura *Cores Fixas vs. Cores Adaptáveis* (`js/temas.js` + `css/style.css`)

Para preservar a memória visual de estudos sem limitar a personalização, os tokens CSS foram separados em duas camadas:

- **Cores FIXAS (permanecem sempre reconhecíveis):** identidade das **5 áreas do ENEM** (`Ling #E4572E`, `Hum #E8A33D`, `Nat #2A9D8F`, `Mat #3D5A98`, `Red #8E5BB5`) e semântica universal de acerto/erro (`--verde #2BA36B`, `--vermelho #D64545`). *(No tema All Black, pequenos rótulos recebem realce de brilho `brightness(1.38) saturate(1.18)` para contraste elevado sobre preto absoluto.)*
- **Cores ADAPTÁVEIS (mudam por tema):** fundo da página (`--papel`), superfícies secundárias e cartões (`--papel2`, `--branco`, `--ctrl-bg`), tipografia (`--tinta`, `--tinta2`), bordas e sombras (`--linha`, `--sombra`, `--borda-traco`), cor principal de destaque (`--amarelo`, `--destaque-tinta`, `--marca-bg`), cabeçalho translúcido (`--topo-bg`), superfícies semânticas (`--ok-bg`, `--no-bg`, `--warn-bg`, `--sel-bg`, tags `Base`/`Núcleo`/`780+`), traços externos dos ícones SVG (`--svg-traco`), cor da barra de status mobile (`<meta name="theme-color">`) e todas as paletas do **`Chart.js`** (disparadas via evento `promover:tema`).

### 12.2 As 7 predefinições disponíveis

O seletor visual (**🎨** no topo desktop, *Temas e aparência* no menu *Mais* mobile e **🎨** em `professor.html`) aplica qualquer tema **ao vivo sem fechar o modal** e sincroniza automaticamente entre o app do aluno e a página do professor via `localStorage 'promover_tema'`:

| Predefinição | Nome | Modo | Barra (`theme-color`) | Amostra (`Fundo · Cartão · Texto · Destaque`) | Descrição |
|---|---|---|---|---|---|
| ⬛ **`allblack`** | **All Black · Alto Contraste** *(Alto Contraste)* | Escuro | `#000000` | `#000000` · `#0A0A0D` · `#FFFFFF` · `#FFE600` | Preto puro (#000) com texto branco e destaque elétrico de máximo contraste |
| ☀️ **`light`** | **Papel Clássico** | Claro | `#1D2A44` | `#FBF7EF` · `#FFFFFF` · `#1D2A44` · `#FFD23F` | Visual original em papel creme com marca-texto amarelo |
| 📜 **`sepia`** | **Caderno Sépia** | Claro | `#2C2117` | `#F4ECD8` · `#FBF6EA` · `#2C2117` · `#F0A43B` | Tom pergaminho quente para leitura prolongada com menos brilho |
| 🌿 **`menta`** | **Folha Sálvia** | Claro | `#133128` | `#EEF6F2` · `#FFFFFF` · `#133128` · `#34D399` | Claro suave em verde botânico com destaque menta |
| 🌙 **`dark`** | **Noite Azul** | Escuro | `#111827` | `#111827` · `#182234` · `#F1F5F9` · `#FFD23F` | Escuro clássico azul-marinho com destaque amarelo |
| 🌊 **`oceano`** | **Oceano Ciano** | Escuro | `#07131E` | `#07131E` · `#0D1F30` · `#ECFEFF` · `#38BDF8` | Azul-petróleo profundo com destaque ciano luminoso |
| 🔮 **`roxo`** | **Violetta Noturna** | Escuro | `#140F1F` | `#140F1F` · `#1D162C` · `#F5F3FF` · `#D8B4FE` | Escuro ameixa elegante com destaque lavanda claro |

**Destaques do modo `All Black · Alto Contraste` (`allblack`):**
- Fundo preto absoluto **`#000000`** (ideal para telas OLED e leitura noturna) com cartões `#0A0A0D` e controles `#121216`.
- Tipografia branca pura **`#FFFFFF`** e secundária de alto contraste **`#D4D4D8`** (zero cinzas "apagados").
- Bordas brancas nítidas em cards, botões, campos, alternativas e modais; sombra deslocada visível e bordas laterais preservando a cor fixa da área em `.proximo`, amarelo elétrico `#FFE600` em `.guia-card`/`.bloco.agora` e verde `#4ADE80` em cards concluídos.
- Tags e feedbacks com bordas luminosas específicas (`#4ADE80` acerto/Base, `#FF5A5F` erro/atraso, `#FFE600` alerta/incidência, `#38BDF8` Núcleo, `#C084FC` Alavancador 780+).
- Anel de foco triplo acessível (`outline: 3px solid #FFE600` + dupla sombra preta/branca).
- Gráficos Chart.js re-coloridos automaticamente com grade branca sutil (`22%`), linha principal `#FFE600`, simulado `#38BDF8` e redação `#C084FC`.
- **Base compartilhada `data-mode="dark"`:** todos os 4 temas escuros herdam regras semânticas consistentes sem duplicação de CSS.

### 12.3 Acessibilidade e impressão
- `:focus-visible` nítido em todos os elementos interativos; `role="dialog"`, `aria-modal`, `aria-pressed`, `aria-current`, `aria-live="polite"` no toast e **focus trap** + restauração de foco em todos os modais, zoom, leitor de propostas e tour.
- `@media (prefers-reduced-motion: reduce)` desativa animações, transições e confetes.
- `@media print` remove cabeçalhos, botões, overlays e sombras para impressão limpa de relatórios e da página do professor.

### 12.4 Camada mobile dedicada (`css/mobile.css` + `js/mobile.js`, `<= 760px`)
- **Barra inferior fixa (`tabbar`):** 5 alvos de toque grandes (`Início`, `Meu ciclo`, `Biblioteca`, `Erros` com badge vermelho de pendências até `99+`, e `Mais`).
- **Topo compacto:** apenas marca + ícones de **Sino (notificações)** e **Backup/Envio** (ponto verde quando lembretes ativos; ponto amarelo quando backup atrasado `>= 14` dias).
- **Menu *Mais*:** acesso rápido a Simulados, Redação, Mapa de Domínio, Enviar ao professor, Horários/notificações, Tour rápido, **Temas e aparência**, Instalar no celular e Refazer questionário.
- **Modais como *Bottom Sheets*:** sobem de baixo com alça visual, fechamento por **arraste para baixo (`> 110px`)** e trava de scroll (`overscroll-behavior: contain`).
- **Preservação de rolagem:** voltar/atualizar ações nas rotas `Início`, `Meu ciclo`, `Biblioteca`, `Mapa de domínio`, `Redação` e `Enviar` mantém a posição de leitura.
- **Ajustes iOS/Android:** `viewport-fit=cover` + `env(safe-area-inset-*)`, fontes `16px` em inputs (evita auto-zoom no Safari iOS), alvos `>= 40–48px`, máscaras de scroll horizontal (`.sc-esq`/`.sc-dir`) e carrossel de KPIs com dots.

---

## 13. Comunicação com o Mentor, Backup JSON, Payload v3 e Página do Professor

### 13.1 Envio via WhatsApp (`#/enviar`)
- Dois modos: **`Meu progresso`** (resumo por área na 1ª tentativa, últimas 6 missões com fonte/tempo, caderno de erros e redações) e **`Meu plano`** (prioridades, volta atual, pulados, reestudar e fim estimado).
- Valida nome completo, permite editar na hora, abre `https://wa.me/<MAPA.whatsapp>?text=...` e inclui botão **`Copiar mensagem`** com fallback (`execCommand('copy')`) para links muito longos no celular.
- **Backup `.json` (`E.exportarBackup` / `E.importarBackup`):** exporta estado completo envelopado em `{app: 'promover_enem', versaoSchema: 2, exportado, dados}`, atualiza `ultimoBackup` e restaura passando por `E.migrar`. Alerta automático aparece no Painel após **14 dias** sem backup (quando há `>= 3` missões ou `>= 1` simulado).

### 13.2 Especificação técnica do Payload v3 (sem servidor)

Todo o progresso do aluno é comprimido em uma string **Base64URL** seguida de um hash de integridade **djb2** (5 caracteres base36):

```text
<base64url(JSON)> . <HASH_DJB2_5_CHARS>
```

| Chave | Significado | Compactação |
|---|---|---|
| `v` | Versão do payload | `3` *(retrocompatível com v1/v2)* |
| `n`, `l`, `d`, `t`, `mn` | Nome, língua, dias, tempo, meta | Strings/inteiros curtos |
| `a`, `e`, `x` | Autoavaliação, ENEM anterior, teste diagnóstico | Objetos compactos |
| `p`, `r`, `ad`, `vi`, `vf` | Pulados, reestudar, adiantados, volta itens/feitos | **Índices numéricos** do mapa em vez de strings ID |
| `m` | Missões concluídas | Matriz `[idx, 1ª, melhor, total, min, tent, (fonte\|1)]` |
| `dd`, `dm`, `da` | **Mapa de Domínio** (`3` Dificuldade, `1` Domino, `2` Médio) | Arrays de índices numéricos (omitidos se vazios) |
| `sm`, `rh` | Últimos **4 simulados** e **4 redações** | Matrizes compactas com acertos/notas/C1–C5 |
| `em` | Causas dos erros | `[conteudo, interpretacao, desatencao, tempo]` |
| `er`, `ed`, `rv`, `ts` | Total erros, vencidos, redações enviadas, timestamp | Inteiros |

Com **carga cheia (87 missões ativas)**, o payload gera apenas **~2.284 caracteres** — cabendo facilmente em links do WhatsApp e permitindo que o professor detecte se o código foi adulterado (`✓ código verificado` vs. `⚠ código alterado`).

### 13.3 Página do Professor (`professor.html` + `js/professor.js`)
- **Entrada e Carteira local (`promover_prof_v1`):** aceita o link completo (`#c=...`) ou apenas o código colado. Salva automaticamente o aluno na carteira local (até **10 snapshots por mentorado**), exibindo meta, data do último envio (badge se `>= 10` dias sem enviar), assuntos feitos/externos, delta do último simulado, última redação e erros vencidos.
- **Exportação CSV:** gera planilha `;`-separada com **BOM UTF-8** (pronta para abrir com acentos corretos no Excel / Google Planilhas).
- **5 Alertas automáticos do Mentor (`gerarAlertasMentor`):**
  1. **Ritmo abaixo da data do ENEM** (mostra semanas de atraso previsto).
  2. **Revisão acumulada** (`>= 5` erros vencidos no caderno).
  3. **Alto volume só *"por fora"*** (`>= 3` e `>= 50%` do total sem questões no site → sugere Mini-Simulado).
  4. **Causa dominante de erro** (`>= 40%` com ao menos 3 registros).
  5. **Ponto de atenção na Redação** (competência mais baixa com média `<= 160/200`).
- **Visão completa do aluno:** KPIs, gráficos Chart.js sincronizados ao tema (Evolução dos simulados vs. Meta e Média C1–C5), tabela de Perfil/Autoavaliação/Diagnóstico, barras de Prioridades (sem Redação), acertos na 1ª tentativa, tabelas de simulados/redações/causas de erro, volta atual, próximos 10 da fila, ajustes (pulados, reestudar, adiantados, **Dificuldades declaradas** e **Dominados declarados**), tabela de todas as missões feitas e botão **`Imprimir`**.

---

## 14. Qualidade (QA), Execução Local, Publicação e Guias Práticos

### 14.1 Validação automatizada (`scripts/validar.js`)
Executando `node scripts/validar.js`, o QA permanente verifica:
1. Integridade de `pub`, `inc`, `notaInc`, `nivel` e `prereqs` nos **90 assuntos**.
2. Carga em sandbox VM de todas as **90 missões**: presença/mínimo de `abertura.formulas`, `teoria (>=3)`, `dica (>=4)`, `resolvidos (>=2)`, `pegadinhas (>=4)`, `checagem (>=4)`, `praticar (>=5)`, alternativas/gabaritos e comentários; bloqueia textos residuais de figura adaptada.
3. Integridade de todos os `34` gráficos (`q.grafico`) e existência em disco de todas as `44` imagens (`t.imagem`/`t.imagens`/`q.imagem`).
4. Roundtrip completo de codificação/decodificação do **payload v3** com carga cheia (**87 missões**).
5. Consistência exata do parâmetro `?v=` entre `index.html`, `professor.html` e `sw.js`, existência física de todos os arquivos no `CORE` e presença obrigatória dos módulos essenciais (`css/mobile.css`, `js/mobile.js`, `js/vendor/chart.umd.min.js`, `js/temas.js`, `js/temas-redacao.js`, `js/lembretes.js`, `js/tutorial.js`, `js/dominio.js`).
6. Integridade das **13 propostas oficiais de Redação** (campos obrigatórios, ausência de campos opinativos residuais, tipos válidos e existência em disco das 13 folhas e 13 miniaturas).

### 14.2 Como rodar localmente, publicar e manter
- **Local:**
  ```bash
  python3 -m http.server 8000 --bind 127.0.0.1
  # Aluno: http://localhost:8000/
  # Professor: http://localhost:8000/professor.html
  ```
- **Publicação:** site 100% estático — basta publicar a raiz do repositório (GitHub Pages, Netlify, Vercel, Cloudflare Pages).
- **Manutenção e atualização de cache:**
  - Data do ENEM e WhatsApp do professor ficam centralizados em `js/mapa.js` (`enem` e `whatsapp`).
  - Sempre que alterar CSS, JS ou missões: (1) atualizar `?v=` de forma idêntica em `index.html`, `professor.html` e `sw.js`; (2) atualizar `var CACHE` em `sw.js`; (3) atualizar `versao` em `js/mapa.js` (para bust das missões lazy-loaded); (4) rodar `node scripts/validar.js`.

### 14.3 Guia prático rápido — Rotina recomendada

**Para o Aluno:**
1. **Dia 1:** faça o onboarding (8 passos) + pelo menos a Rodada 1 do Teste Diagnóstico; se quiser, ajuste seus pontos fortes/fracos no **Mapa de Domínio**; escolha seu tema favorito (ex.: **All Black** para estudar à noite); configure o **sininho 🔔** e baixe o `.ics` no celular; envie **Meu plano** ao professor.
2. **Diariamente:** abra `#/`, toque em **`Começar →`** (ou marque *Estudei por fora* se viu fora do site), responda às questões marcando o motivo dos erros e revise o Caderno de Erros no fim da volta.
3. **Semanalmente:** no dia da Redação, escolha ou sorteie uma das 13 folhas oficiais, escreva no papel em 60 min (10/40/10), confira o checklist e envie a foto pelo WhatsApp; ao receber a correção, lance as notas `C1–C5`.
4. **A cada 2–4 semanas:** faça um simulado (ou Mini-Simulado de Retenção de 10 questões), lance no sistema para recalibrar as prioridades TRI, faça um backup `.json` e envie **Meu progresso** ao professor.

**Para o Professor:**
1. Clique no link `#c=...` recebido no WhatsApp (ou cole em `professor.html`).
2. Leia primeiro o bloco **Diagnóstico automático do mentor** (ritmo, erros acumulados, excesso de *por fora*, causa dominante de erro e competência mais fraca).
3. Cruze o **Mapa de Domínio declarado** (`Dificuldades` / `Dominados`) com o desempenho real nas missões e nos simulados.
4. Ao final do mês ou fechamento de turma, clique em **`⬇ Exportar CSV`** para consolidar o acompanhamento de toda a carteira.

---

## 15. Camada de Nuvem (Supabase + Cloudflare Pages Free), Acesso de 3 Dias e Rastreabilidade

- **Infraestrutura em produção (R$ 0/mês):** frontend estático na **Cloudflare Pages Free** (`https://promover-enem.pages.dev` e `/professor`) e backend **Supabase Free** em São Paulo (`sa-east-1`).
- **Cadastro sem SMTP e teste automático de 3 dias:** a Edge Function pública `cadastro-aluno` (`--no-verify-jwt`) libera definitivamente quem está em `alunos_autorizados` e concede **3 dias automáticos** (`origem_acesso = 'teste_3d'`, `acesso_ate = now() + 72h`) aos demais. Sem confirmação do mentor em `/professor`, o acesso expira e passa para `'cancelado'` preservando o progresso; ao confirmar, `acesso_ate` torna-se **`NULL`** (sem expiração).
- **Segurança e egress otimizado:** sign-up público desligado no Supabase Auth; `js/config-cloud.js` contém apenas `url` e `anonKey` públicas; RLS com `SECURITY DEFINER` + trigger `proteger_colunas_perfil()`; `baixarVersaoRemota()` consulta apenas `versao`/`conteudo_hash` antes de baixar `estado_json` (~95% menos leitura em reaberturas).
- **Cache PWA redirect-safe:** `sw.js` (`20261229cloud8`) trata redirecionamentos 308 da Cloudflare Pages, usa `no-cache` em navegações HTML e recarrega automaticamente via `controllerchange`.
- **Open Graph:** meta tags `og:*` e Twitter Card garantem a exibição **Promover ENEM** em prévias de links no WhatsApp.
- **Rastreabilidade integral:** consulte [`RASTREABILIDADE.md`](RASTREABILIDADE.md) para a tabela completa de commits (`v1.0-local` → `0c36884`), matriz `RF`/`RNF`/`SEC`, inventário das **139 questões oficiais** e **19 imagens `.webp`** adicionadas, contratos de dados e ADRs.
