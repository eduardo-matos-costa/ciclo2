# Promover ENEM (`ciclo2`)

Aplicação web estática (**PWA**) local-first para organizar um ciclo de estudos individual e adaptativo para o **ENEM**, com camada opcional de nuvem (**Supabase Free** + **Cloudflare Pages Free** — **R$ 0/mês**). Construída com HTML5, CSS3, JavaScript vanilla e `Chart.js 4.4.7` empacotado localmente — **zero dependências de build**.

**Produção atual:**
- **App do aluno:** `https://promover-enem.pages.dev`
- **Painel do mentor:** `https://promover-enem.pages.dev/professor`
- **Versão de assets (`?v=`):** `20261229cloud8` · **Tag local preservada:** `v1.0-local` (`88afdd0`)
- **Documentação complementar:** [`agente.md`](agente.md) (guia de código/regras) · [`DEPLOY_CLOUD.md`](DEPLOY_CLOUD.md) (operação em nuvem) · [`RASTREABILIDADE.md`](RASTREABILIDADE.md) (rastreio completo de releases, requisitos, segurança, questões e ADRs) · [`apresentacao.md`](apresentacao.md) (guia integral)

## Resumo do acervo

- **90 missões publicadas** distribuídas em **12 matérias** e **5 áreas do ENEM** (`270` cartões de teoria)
- **224 exercícios resolvidos** passo a passo
- **560 questões de prática** — totalizando **784 questões de missão** (**352** oficiais ENEM + **3** exercícios resolvidos de Redação adaptados = **100%** das 355 questões ENEM da apostila de referência cobertas, mais **432** questões autorais/TRI complementares)
- **87 questões no banco diagnóstico** (`29` slots × `3` variantes calibradas; `27` sorteadas por tentativa por idioma)
- **63 ilustrações** nas missões (`54 WebP` + `9 diagramas SVG`) com zoom em tela cheia
- **34 gráficos interativos** renderizados localmente via Chart.js (com fallback automático em tabela HTML)
- **13 propostas oficiais de Redação (2020–2026)** em folhas originais WebP + miniaturas

---

## Funcionalidades principais

### 1. Onboarding inteligente e teste diagnóstico (`js/onboarding.js`)
Questionário rápido de **8 perguntas** para montar o ciclo inicial:
1. Nome completo (usado na conta e nos relatórios)
2. Meta de nota: **`650+`**, **`720+`** ou **`780+`**
3. Língua estrangeira: **Inglês** ou **Espanhol** (exibe apenas os assuntos da língua escolhida)
4. Dias de estudo por semana (**3 a 7 dias**)
5. Tempo diário: **1, 2 ou 3 blocos por dia** (30–40 min por missão)
6. Autoavaliação por matéria (*Domino*, *Mais ou menos*, *Tenho dificuldade*)
7. Notas anteriores do ENEM *(opcional)*
8. Teste diagnóstico opcional em 3 rodadas (banco de **87 questões** em 29 slots × 3 variantes, com embaralhamento e anti-repetição, mantendo `A–E` fixas; tem peso maior que a autoavaliação na definição das prioridades)

### 2. Motor de ciclo, Mapa de Domínio e calibração TRI (`js/motor.js`, `js/mapa.js`, `js/dominio.js`)
- **Pesos TRI ativados para metas `720+`**:
  - Matemática: **`1,35`**
  - Redação: **`1,30`**
  - Ciências da Natureza: **`1,15`**
  - Ciências Humanas: **`0,95`**
  - Linguagens: **`0,85`**
  *(Para metas abaixo de 720, todas as áreas têm peso `1,00`.)*
- **Trilhas de dificuldade**: `Base TRI`, `Núcleo` e `Alavancador 780+`, com verificação de pré-requisitos ao adiantar assuntos.
- **Mapa de Domínio (`#/dominio`)**: autoavaliação opcional assunto por assunto (*Domino*, *Médio*, *Dificuldade*) com recalibração imediata das prioridades.
- **Voltas semanais dinâmicas**: incluem 1 bloco de Redação e 1 bloco de Revisão ao final, **sem acúmulo de atraso** caso o aluno perca um dia.
- **Flexibilidade de estudo**: *Estudei por fora*, *Adiantar*, *Pular / Voltar à fila* e *Reestudar*.

### 3. Player de missões (`js/missao.js`, `js/ui.js`)
Cada missão segue **6 etapas padronizadas**:
1. **Abertura** — incidência no ENEM, por que cai, o que estudar primeiro, fórmulas/quadros-chave e exemplo *Na prática*
2. **Teoria** — cartões objetivos com tabelas, equações e ilustrações (`t.imagem` / `t.imagens`)
3. **Dica do Prof** — atalhos de resolução e mnemônico
4. **Resolvidos** — exercícios com resolução passo a passo revelada sob demanda
5. **Pegadinhas** — confusões mais comuns da prova + checagem de 30 segundos
6. **Praticar** — bateria de questões com gabarito comentado e ordem fixa **`A–E`**

Recursos integrados: cronômetro por questão (`3:00` / `4:00`), atalhos `A–E` e `Enter`, gráficos Chart.js com fallback em tabela, zoom em modal (`Esc` para fechar) e causa opcional do erro (`Faltou conteúdo`, `Interpretação`, `Desatenção/conta`, `Faltou tempo`).

### 4. Caderno de erros e revisão espaçada (`js/missao.js`, `js/motor.js`)
- Intervalos automáticos de **3 → 7 → 21 → 45 dias**.
- Quatro revisões corretas removem a questão do caderno; qualquer erro reinicia o ciclo para **3 dias**.
- Questões novas da apostila foram adicionadas **sempre ao final** (*append-only*) para preservar os índices `s.erros["mid:qIdx"]` existentes.

### 5. Biblioteca completa (`js/painel.js`, `js/mobile.js`)
- Busca instantânea sem acentos, filtros rápidos (`Todos`, `Liberados`, `Pendentes`, `Base TRI`, `🔥 Nota 9–10`), selos de incidência e modal **Fórmulas / Quadros** consolidado por matéria.

### 6. Simulados e Mini-Simulado de Retenção (`js/simulados.js`)
- Registro nos formatos **`Completo`**, **`Dia 1`** e **`Dia 2`**, estimativa automática de nota TRI (ou nota oficial manual), cálculo da **área de maior retorno TRI** e gráficos de evolução.
- Os últimos **3 simulados** recalibram automaticamente as prioridades do ciclo.
- **Mini-Simulado de Retenção**: **10 questões em 30 min** para validar assuntos já concluídos (inclusive *por fora*).

### 7. Redação C1–C5 e 13 propostas oficiais (`js/app.js`, `js/temas-redacao.js`, `img/redacao/`)
- 5 missões por competência (iniciando pela **C2**).
- **13 propostas oficiais do ENEM (2020–2026)** em folhas WebP de alta resolução + miniaturas, leitor com zoom (`100%`–`210%`), busca, filtros, sorteio aleatório de tema, rotina semanal e registro de notas `C1–C5`.

### 8. Camada de nuvem, acesso automático de 3 dias e painel do mentor (`js/supabase-lite.js`, `js/cloud.js`, `js/professor.js`)
- **Modo dual:** com `js/config-cloud.js` preenchido, ativa login/cadastro na nuvem Supabase; com `url`/`anonKey` vazias, roda 100% no modo local (`v1.0-local`).
- **Cadastro sem SMTP (`cadastro-aluno`):** e-mail pré-liberado entra definitivo; novo aluno sem pré-liberação entra automaticamente por **3 dias (`teste_3d`)**. Se o mentor não confirmar em 72h, o acesso é bloqueado pelo RLS e marcado como `'cancelado'` (progresso preservado). Ao confirmar em `/professor`, `acesso_ate` vira `NULL` (definitivo).
- **Sincronização local-first otimista:** debounce de 4s, `E.hashConteudo` estável, lock otimista via RPC `salvar_estado_aluno` e otimização de egress via `baixarVersaoRemota()` (~95% menos leitura em reaberturas).
- **Painel do mentor (`/professor`):** 4 abas na nuvem (Aguardando confirmação, E-mails pré-liberados, Turma com KPIs/relatórios/reset de senha/pausa/CSV/backup JSON completo) + fallback legado `#c=...` (payload v3 verificado por hash).

### 9. Temas, tutorial, rotina `.ics`, Open Graph e PWA (`js/temas.js`, `js/tutorial.js`, `js/lembretes.js`, `sw.js`)
- **7 predefinições de temas** (3 claros + 4 escuros, incluindo **All Black · Alto Contraste**), sincronizadas entre aluno e mentor (`promover_tema`).
- **Tutorial guiado (`js/tutorial.js`)**, **horários/notificações Web e exportação `.ics` (`js/lembretes.js`)**.
- **Meta tags Open Graph / Twitter Card** para prévia **Promover ENEM** ao compartilhar links no WhatsApp.
- **PWA offline-first:** `sw.js` com `cache-first` para `?v=`/`/img/`, `network-first` + `no-cache` para navegações HTML, install redirect-safe (redirects 308 da Cloudflare Pages) e auto-update via `controllerchange`.
- **Camada mobile dedicada (`<= 760px`):** `css/mobile.css` e `js/mobile.js` (**preservar terminações CRLF**).

---

## Mapa de conteúdo por matéria

| Código | Matéria | Área | Missões | Resolvidos | Praticar | Gráficos | Ilustrações (WebP + SVG) |
|---|---|---|---:|---:|---:|---:|---:|
| `mat` | Matemática | Matemática | 11 | 22 | 55 | 4 | 2 (0 WebP + 2 SVG) |
| `red` | Redação | Redação | 5 | 10 | 25 | 0 | 0 |
| `por` | Português | Linguagens | 10 | 20 | 57 | 0 | 7 (7 WebP) |
| `ing` | Inglês | Linguagens | 3 | 9 | 30 | 0 | 5 (5 WebP) |
| `esp` | Espanhol | Linguagens | 3 | 11 | 28 | 0 | 3 (3 WebP) |
| `fis` | Física | Natureza | 8 | 16 | 46 | 7 | 12 (10 WebP + 2 SVG) |
| `qui` | Química | Natureza | 13 | 28 | 66 | 12 | 12 (10 WebP + 2 SVG) |
| `bio` | Biologia | Natureza | 9 | 30 | 69 | 7 | 12 (9 WebP + 3 SVG) |
| `his` | História | Humanas | 8 | 16 | 40 | 0 | 0 |
| `geo` | Geografia | Humanas | 8 | 16 | 40 | 2 | 9 (9 WebP) |
| `fil` | Filosofia | Humanas | 5 | 20 | 45 | 0 | 0 |
| `soc` | Sociologia | Humanas | 7 | 26 | 59 | 2 | 1 (1 WebP) |
| **Total** | **12 matérias** | **5 áreas** | **90** | **224** | **560** | **34** | **63 (54 WebP + 9 SVG)** |

---

## Arquitetura e estrutura do projeto

```text
.
├── index.html                                # App principal do aluno (SPA + PWA + Open Graph)
├── professor.html                            # Painel do mentor (nuvem ou fallback legado #c=)
├── manifest.json                             # Manifesto PWA
├── sw.js                                     # Service Worker (cache promover-enem-20261229cloud8)
├── css/
│   ├── style.css                             # Estilos base, 7 temas, All Black, auth e painel mentor
│   └── mobile.css                            # Ajustes responsivos, tabbar e bottom sheets (CRLF)
├── js/
│   ├── mapa.js                               # Áreas, pesos TRI, 90 assuntos e 87 questões diagnósticas
│   ├── motor.js                              # Estado, ciclo, erros, TRI, hash estável e payload v3
│   ├── vendor/chart.umd.min.js               # Chart.js 4.4.7 local
│   ├── temas.js                              # 7 predefinições de temas (incluindo All Black)
│   ├── config-cloud.js                       # URL e anonKey públicas do Supabase
│   ├── supabase-lite.js                      # Cliente REST/Auth/RPC/Edge Functions (zero CDN)
│   ├── cloud.js                              # Sync local-first, baixarVersaoRemota, teste 3d e login
│   ├── ui.js                                 # Shell, modal, zoom, Chart.js, questão e A.salvar
│   ├── temas-redacao.js                      # 13 propostas oficiais ENEM (2020–2026)
│   ├── lembretes.js                          # Rotina, notificações Web/PWA e .ics
│   ├── tutorial.js                           # Guia de primeiros passos e tour rápido
│   ├── onboarding.js                         # Questionário (8 passos) e teste diagnóstico
│   ├── painel.js                             # Início, Meu ciclo e Biblioteca
│   ├── missao.js                             # Player de 6 etapas e Caderno de erros
│   ├── simulados.js                          # Registro TRI, curvas e Mini-Simulado
│   ├── dominio.js                            # Mapa de Domínio opcional por assunto
│   ├── mobile.js                             # Camada mobile (tabbar, bottom sheet, Biblioteca v2, CRLF)
│   ├── app.js                                # Redação, leitor oficial, Enviar/Backup e roteador
│   └── professor.js                          # Painel do mentor (4 abas nuvem + legado #c=)
├── img/
│   ├── icon.svg, icon-192.png, icon-512.png, apple-touch-icon.png
│   ├── redacao/                              # 13 folhas oficiais ENEM 2020–2026 (.webp + thumb/)
│   └── missoes/                              # 63 ilustrações (<id>/*.webp|svg)
├── missoes/                                  # 90 módulos JS de missão
├── supabase/
│   ├── schema.sql                            # Tabelas, triggers, RLS e RPC salvar_estado_aluno
│   └── functions/
│       ├── cadastro-aluno/index.ts           # Edge Function pública (--no-verify-jwt)
│       └── mentor-alunos/index.ts            # Edge Function autenticada do mentor (8 ações)
├── scripts/
│   └── validar.js                            # Script permanente de QA
├── AGENTS.md                                 # Ponteiro curto para agentes de IA
├── agente.md                                 # Regras invioláveis e guia técnico
├── DEPLOY_CLOUD.md                           # Guia de deploy e limites do plano gratuito
├── RASTREABILIDADE.md                        # Matriz de rastreabilidade, lotes e ADRs
├── apresentacao.md                           # Documentação integral em Markdown
└── apresentacao.pdf                          # Versão editorial em PDF (A4, atualizada em 20261229cloud8)
```

### Ordem de carregamento dos scripts (`index.html`)
1. `js/mapa.js` → `js/motor.js` → `js/vendor/chart.umd.min.js` (`defer`)
2. `js/temas.js` → `js/config-cloud.js` → `js/supabase-lite.js` → `js/cloud.js`
3. `js/ui.js` → `js/temas-redacao.js` → `js/lembretes.js` → `js/tutorial.js` → `js/onboarding.js` → `js/painel.js` → `js/missao.js` → `js/simulados.js` → `js/dominio.js`
4. `js/mobile.js` → `js/app.js`

### Chaves usadas no `localStorage`
| Chave | Uso |
|---|---|
| `promover_enem_v1` | Estado local legado (e origem oferecida na migração para nuvem) |
| `promover_enem_u_<uid>` | Estado isolado por conta autenticada na nuvem |
| `promover_sync_u_<uid>` | Metadados de sync (`versao`, `hash`, `dirty`, `lastSyncAt`) |
| `promover_perfil_u_<uid>` | Cache offline do perfil para abertura instantânea |
| `promover_auth_v1` | Sessão JWT Supabase |
| `promover_tema` | Tema ativo compartilhado entre aluno e mentor |
| `promover_prof_v1` | Carteira local do mentor (modo legado `#c=...`) |
| `promover_guia_v1` | Flags leves do tutorial |

---

## Como rodar localmente e validar

```bash
# Servidor local (evite abrir via file://)
python -m http.server 8000 --bind 127.0.0.1
# Aluno:     http://localhost:8000/
# Professor: http://localhost:8000/professor.html

# Validação automatizada (QA)
node scripts/validar.js
```

Saída esperada na versão atual:

```json
{
  "status": "OK",
  "totalAssuntos": 90,
  "totalRes": 224,
  "totalPrat": 560,
  "totalGraf": 34,
  "totalImg": 63,
  "totalTemasRedacao": 13,
  "versaoAssets": "20261229cloud8",
  "payloadV3_87Missoes_chars": 2284,
  "diasParaEnem": 313
}
```

### Checklist de atualização de cache (`?v=`)
Sempre que alterar CSS, JS ou `js/config-cloud.js`:
1. Atualize `?v=` **de forma idêntica** em `index.html`, `professor.html` e `sw.js`.
2. Atualize `var CACHE = 'promover-enem-...'` em `sw.js`.
3. Se alterar missões, atualize `versao` em `js/mapa.js`.
4. Rode `node scripts/validar.js`.

---

## Configurações e observações

- **Data do ENEM (`js/mapa.js`)**: `enem: { ano: 2027, data: '2027-11-07', estimada: true }`.
- **WhatsApp do professor (`js/mapa.js`)**: `MAPA.whatsapp`.
- **Plano gratuito (R$ 0)**: Supabase Free pausa após 7 dias sem uso e não possui backup automático (use **"Backup completo da turma (.json)"** toda semana em `/professor`).
- **Conteúdo de `qui-07`**: mantém 5 exercícios autorais de fixação (tema ausente na apostila de referência).
- **Recomposição de OCR em `soc-04` (ENEM 2023 Q.61, Caderno Azul)**: comando e alternativas truncadas no PDF foram recompostos fielmente à prova oficial (gabarito `E`).
