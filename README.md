# Promover ENEM (`ciclo2`)

Aplicação web estática (**PWA**) 100% client-side para organizar um ciclo de estudos individual e adaptativo para o **ENEM**. Construída com HTML5, CSS3, JavaScript vanilla e `Chart.js 4.4.7` empacotado localmente — **zero dependências de build, zero backend e ~4,3 MB no total**.

## Resumo do acervo

- **90 missões publicadas** distribuídas em **12 matérias** e **5 áreas do ENEM**
- **180 exercícios resolvidos** passo a passo
- **465 questões de prática** (+ **21 questões** por aluno no teste diagnóstico inicial; 23 no banco filtradas por idioma)
- **44 ilustrações** (`35 WebP` otimizadas + `9 diagramas SVG`) com zoom em tela cheia
- **34 gráficos interativos** renderizados localmente via Chart.js (com fallback automático em tabela HTML)

---

## Funcionalidades principais

### 1. Onboarding inteligente e teste diagnóstico (`js/onboarding.js`)
Questionário rápido de **8 perguntas** para montar o ciclo inicial:
1. Nome completo (usado no relatório enviado ao professor)
2. Meta de nota: **`650+`**, **`720+`** ou **`780+`**
3. Língua estrangeira: **Inglês** ou **Espanhol** (exibe apenas os assuntos da língua escolhida)
4. Dias de estudo por semana (**3 a 7 dias**)
5. Tempo diário: **1, 2 ou 3 blocos por dia** (30–40 min por missão)
6. Autoavaliação por matéria (*Domino*, *Mais ou menos*, *Tenho dificuldade*)
7. Notas anteriores do ENEM *(opcional)*
8. Teste diagnóstico opcional com **21 questões estilo ENEM** por aluno (23 no banco, filtradas por Inglês ou Espanhol; tem peso maior que a autoavaliação na definição das prioridades)

### 2. Motor de ciclo e calibração TRI (`js/motor.js`, `js/mapa.js`)
- **Pesos TRI ativados para metas `720+`**:
  - Matemática: **`1,35`**
  - Redação: **`1,30`**
  - Ciências da Natureza: **`1,15`**
  - Ciências Humanas: **`0,95`**
  - Linguagens: **`0,85`**
  *(Para metas abaixo de 720, todas as áreas têm peso `1,00`.)*
- **Trilhas de dificuldade**: `Base TRI`, `Núcleo` e `Alavancador 780+`, com verificação de pré-requisitos ao adiantar assuntos.
- **Voltas semanais dinâmicas**: incluem 1 bloco de Redação e 1 bloco de Revisão ao final, **sem acúmulo de atraso** caso o aluno perca um dia.
- **Flexibilidade de estudo**:
  - **Estudei por fora**: conclui o assunto informando a fonte (livro, apostila, videoaula, cursinho) ou pula direto para as questões.
  - **Adiantar**: traz o assunto para a volta atual (com alerta de pré-requisitos pendentes).
  - **Pular** / **Voltar à fila** e **Reestudar**.

### 3. Player de missões (`js/missao.js`, `js/ui.js`)
Cada missão segue **6 etapas padronizadas**:
1. **Abertura** — incidência no ENEM, por que cai, o que estudar primeiro, fórmulas/quadros-chave e exemplo *Na prática*
2. **Teoria** — cartões objetivos com tabelas, equações e ilustrações (`t.imagem` / `t.imagens`)
3. **Dica do Prof** — atalhos de resolução e mnemônico
4. **Resolvidos** — exercícios com resolução passo a passo revelada sob demanda
5. **Pegadinhas** — confusões mais comuns da prova + checagem de 30 segundos
6. **Praticar** — bateria de questões com gabarito comentado

Recursos integrados ao player:
- **Cronômetro por questão** (meta `3:00`, aviso visual a partir de `3:00` e alerta em `4:00`)
- **Atalhos de teclado**: teclas **`A`–`E`** para selecionar alternativa e **`Enter`** para verificar
- **Gráficos interativos** (`q.grafico`) via Chart.js local, com fallback automático em tabela HTML caso o canvas não esteja disponível
- **Zoom em modal** ao tocar/clicar em qualquer figura (`A.renderImagem`, `.q-zoom-modal`, fecha com **`Esc`** ou botão **Fechar**)
- **Causa do erro** *(opcional)*: `Faltou conteúdo`, `Interpretação`, `Desatenção/conta` ou `Faltou tempo`

### 4. Caderno de erros e revisão espaçada (`js/missao.js`, `js/motor.js`)
- Toda questão errada entra no caderno com intervalos automáticos de **3 → 7 → 21 → 45 dias**.
- Quatro revisões corretas removem a questão do caderno; qualquer erro reinicia o ciclo para **3 dias**.
- Painel com diagnóstico percentual das causas de erro registradas durante a prática.

### 5. Biblioteca completa (`js/painel.js`)
- **Busca instantânea** normalizada (ignora acentos e maiúsculas/minúsculas).
- **Filtros rápidos**: `Todos`, `Liberados`, `Pendentes`, `Base TRI` e `🔥 Nota 9–10`.
- Selos de **incidência (nota 1 a 10)** e nível TRI em cada assunto.
- Botão **Fórmulas / Quadros** que reúne em modal os resumos (`abertura.formulas`) de todas as missões daquela matéria.

### 6. Simulados e Mini-Simulado de Retenção (`js/simulados.js`)
- Registro de simulados nos formatos **`Completo`**, **`Dia 1`** (Ling/Hum/Red) e **`Dia 2`** (Nat/Mat).
- Estimativa automática de nota **TRI** (ou entrada manual da nota TRI oficial, que sobrescreve a estimativa).
- Cálculo da **área de maior retorno TRI** (ganho estimado para `+5` acertos).
- Gráficos de evolução da **média geral** (comparada à meta) e **por área** (alternando entre acertos e nota estimada).
- Os últimos **3 simulados** recalibram automaticamente as prioridades do ciclo.
- **Mini-Simulado de Retenção**: **10 questões em 30 min** focadas em validar assuntos já concluídos (especialmente os marcados como *"Estudei por fora"*), enviando erros direto para o caderno.

### 7. Redação C1–C5 e 13 propostas oficiais em folha original (`js/app.js`, `js/temas-redacao.js`, `img/redacao/`)
- 5 missões por competência (iniciando pela **C2**, pois fuga ao tema zera a redação).
- **13 propostas oficiais completas do ENEM (2020–2026)** — 1ª Aplicação, 2ª Aplicação e Aplicação Belém (PA) — exibidas exatamente como as páginas originais em imagem WebP (200 DPI) com miniaturas leves.
- Leitor dedicado em tela ampla (tela cheia no celular) com zoom suave (`100%` a `210%`), clique na folha para ampliar/reduzir, navegação `←`/`→` entre as 13 provas, atalhos de teclado e link para abrir a imagem em aba separada.
- Busca por título/ano/aplicação, filtros por status/aplicação/ano, **escolha aleatória de tema** (entre pendentes sem repetir o atual, salvando e abrindo a folha oficial na hora — disponível na página de Redação, no leitor e no modal de lembretes), marcação automática ou manual das propostas feitas e preenchimento rápido no envio pelo WhatsApp ou no registro de notas.
- **Rotina semanal de redação**: escolha dos dia(s) da semana e horário para escrever, com sugestão automática de proposta oficial nos lembretes e exportação `.ics`.
- Registro de correções em degraus de **40 pontos** (`0` a `200` por competência), com meta semanal e meta de nota.
- Destaque automático da **competência mais fraca** e gráfico de evolução frente à meta.
- Checklist interativo de autocorreção (inclui critérios que zeram a prova), estratégia de **60 minutos**, banco de repertórios coringa e envio rápido da foto da redação pelo WhatsApp.

### 8. Horários de estudo, notificações e agenda `.ics` (`js/lembretes.js`)
- Configuração de dias da semana e horário de estudo (além dos dia(s) e horário da redação), acessível pelo botão **🔔** no topo, pelo menu *Mais* no celular, pelo Painel e pela página de Redação.
- **Notificações Web/PWA** com clique abrindo diretamente a rota correspondente via Service Worker (`notificationclick`), além de banner in-app no Painel.
- Como o site é estático (sem servidor push), as notificações do navegador disparam com o app/aba aberto ou em segundo plano; para alerta garantido mesmo com o celular bloqueado/navegador fechado, há **exportação semanal em `.ics`** pronta para importar no Google Agenda ou Apple Calendário.

### 9. Painel do professor (`professor.html`, `js/professor.js`)
- Lê o link ou código compacto **v3** (`#c=...`) compartilhado pelo aluno via WhatsApp — **sem necessidade de servidor**.
- **Carteira local de mentorados** (`promover_prof_v1`) com histórico de envios e indicador de dias sem envio.
- **Diagnóstico automático com alertas**: ritmo abaixo da data do ENEM, erros vencidos acumulados (`>= 5`), alto volume concluído apenas *"por fora"*, causa dominante de erro e competência mais fraca na Redação.
- Gráficos Chart.js e **exportação da carteira em CSV** (com BOM UTF-8, pronto para Excel/Planilhas).

### 10. PWA, camada mobile e privacidade (`manifest.json`, `sw.js`, `js/mobile.js`, `css/mobile.css`)
- **Instalável como app** no Android (Chrome) e iPhone (Safari), com aviso automático quando aberto em navegadores internos (WhatsApp/Instagram).
- **Camada mobile dedicada** (`<= 760px`): barra de navegação inferior com contador de erros devidos, menu *"Mais"*, modais em formato *bottom sheet* (fecháveis por arraste para baixo), preservação da posição de rolagem e biblioteca otimizada para uso com o polegar.
- **Tema claro/escuro** sincronizado entre o app do aluno e o painel do professor (`promover_tema`).
- **Offline completo**: Service Worker `network-first` com fallback em cache; pré-cache do `CORE` (incluindo `css/mobile.css`, `js/mobile.js`, `js/vendor/chart.umd.min.js`, `js/temas-redacao.js` e `js/lembretes.js`) e cache dinâmico das missões e imagens conforme o acesso.
- **Privacidade local-first**: todo progresso fica salvo apenas no navegador do dispositivo (`localStorage`), com **exportação e restauração de backup `.json`**.

---

## Mapa de conteúdo por matéria

| Código | Matéria | Área | Missões | Resolvidos | Praticar | Gráficos | Ilustrações (WebP + SVG) |
|---|---|---|---:|---:|---:|---:|---:|
| `mat` | Matemática | Matemática | 11 | 22 | 55 | 4 | 2 (2 SVG) |
| `red` | Redação | Redação | 5 | 10 | 25 | 0 | 0 |
| `por` | Português | Linguagens | 10 | 20 | 57 | 0 | 7 (7 WebP) |
| `ing` | Inglês | Linguagens | 3 | 6 | 20 | 0 | 5 (5 WebP) |
| `esp` | Espanhol | Linguagens | 3 | 6 | 18 | 0 | 3 (3 WebP) |
| `fis` | Física | Natureza | 8 | 16 | 40 | 7 | 6 (4 WebP + 2 SVG) |
| `qui` | Química | Natureza | 13 | 26 | 65 | 12 | 9 (7 WebP + 2 SVG) |
| `bio` | Biologia | Natureza | 9 | 18 | 45 | 7 | 3 (3 SVG) |
| `his` | História | Humanas | 8 | 16 | 40 | 0 | 0 |
| `geo` | Geografia | Humanas | 8 | 16 | 40 | 2 | 9 (9 WebP) |
| `fil` | Filosofia | Humanas | 5 | 10 | 25 | 0 | 0 |
| `soc` | Sociologia | Humanas | 7 | 14 | 35 | 2 | 0 |
| **Total** | **12 matérias** | **5 áreas** | **90** | **180** | **465** | **34** | **44 (35 WebP + 9 SVG)** |

---

## Arquitetura e estrutura do projeto

```text
.
├── index.html                    # App principal do aluno
├── professor.html                # Painel de leitura do código/progresso do aluno
├── manifest.json                 # Manifesto PWA (ícones, nome, tema, start_url)
├── sw.js                         # Service Worker (network-first + fallback offline)
├── css/
│   ├── style.css                 # Estilos base, player, tema escuro, zoom (.q-zoom-modal)
│   └── mobile.css                # Ajustes responsivos, tabbar e bottom sheets
├── js/
│   ├── mapa.js                   # Metadados do ENEM, áreas, pesos TRI, matérias e diagnóstico
│   ├── motor.js                  # Estado, ciclo, revisão espaçada, TRI, payload v3 e backup
│   ├── vendor/
│   │   └── chart.umd.min.js      # Chart.js 4.4.7 local (funcionamento offline)
│   ├── ui.js                     # Shell, modal, zoom de imagem, Chart.js, questão e atalhos
│   ├── temas-redacao.js          # 13 propostas oficiais do ENEM (2020–2026) do PDF
│   ├── lembretes.js              # Horários, notificações Web/PWA e exportação .ics
│   ├── onboarding.js             # Questionário inicial (8 perguntas) e teste diagnóstico
│   ├── painel.js                 # Início, Meu ciclo, Biblioteca, busca/filtros e formulários
│   ├── missao.js                 # Player de 6 etapas e Caderno de erros
│   ├── simulados.js              # Registro de simulados, curvas TRI e Mini-Simulado
│   ├── mobile.js                 # Camada mobile (tabbar, bottom sheet, rolagem)
│   ├── app.js                    # Redação C1–C5, leitor de folhas oficiais, WhatsApp e roteador
│   └── professor.js              # Decodificador v3, carteira local, alertas e exportação CSV
├── img/
│   ├── icon.svg                  # Ícone vetorial do app
│   ├── icon-192.png              # Ícone PWA 192×192
│   ├── icon-512.png              # Ícone PWA 512×512
│   ├── apple-touch-icon.png      # Ícone iOS 180×180
│   ├── redacao/                  # 13 folhas oficiais ENEM 2020–2026 (.webp + thumb/)
│   └── missoes/                  # 44 ilustrações organizadas por missão (<id>/*.webp|svg)
├── missoes/                      # 90 módulos JS de missão (window.MISSOES['<id>'])
└── scripts/
    └── validar.js                # Script permanente de QA
```

### Ordem de carregamento dos scripts (`index.html`)
A ordem é importante para que cada camada estenda corretamente `window.APP`:
1. `js/mapa.js` → `js/motor.js` → `js/vendor/chart.umd.min.js` (`defer`)
2. `js/ui.js` → `js/temas-redacao.js` → `js/lembretes.js` → `js/onboarding.js` → `js/painel.js` → `js/missao.js` → `js/simulados.js`
3. `js/mobile.js` *(carrega **depois** de `painel.js` e `simulados.js`, e **antes** de `app.js`)*
4. `js/app.js` *(inicializa o roteador, inicia `A.lembretes` e define `window.APP_OK = true`)*

### Chaves usadas no `localStorage`
| Chave | Uso |
|---|---|
| `promover_enem_v1` | Perfil, voltas do ciclo, missões feitas, erros, motivos, simulados e redações do aluno |
| `promover_prof_v1` | Carteira local de mentorados salvos na página do professor |
| `promover_tema` | Preferência de tema compartilhada (`light` ou `dark`) |

---

## Como rodar localmente e publicar

### Pré-requisitos
- Qualquer servidor HTTP estático (evite abrir diretamente via `file://`, pois o Service Worker e alguns recursos exigem `http://` ou `https://`).
- **Node.js** *(opcional)* apenas para executar `scripts/validar.js`.

### Rodando no computador
```bash
# Opção 1 — Python 3
python3 -m http.server 8000 --bind 127.0.0.1

# Opção 2 — Node.js
npx serve . -l 8000
```

Acesse:
- **App do aluno:** `http://localhost:8000/`
- **Painel do professor:** `http://localhost:8000/professor.html`

### Publicação (deploy)
Por ser um site estático sem etapa de build, basta publicar a **raiz do repositório** em qualquer hospedagem estática (GitHub Pages, Netlify, Vercel, Cloudflare Pages, etc.).

---

## Como adicionar ou editar missões, imagens e gráficos

### Estrutura de uma missão (`missoes/<id>.js`)
```js
window.MISSOES = window.MISSOES || {};
window.MISSOES['exemplo-01'] = {
  id: 'exemplo-01',
  materia: 'geo',
  titulo: 'Título da missão',
  gancho: 'Frase curta explicando o que o aluno vai dominar.',
  minutos: 30,
  abertura: {
    incidencia: 'Texto de incidência',
    porque: 'Por que cai no ENEM',
    estudar: ['Tópico 1', 'Tópico 2'],
    formulas: [['Chave', 'Resumo rápido']],
    napratica: 'Exemplo curto de aplicação.'
  },
  teoria: [
    {
      titulo: 'Título do cartão',
      html: '<p>Conteúdo em HTML.</p>',
      // Opcional: uma imagem ou array "imagens: [...]"
      imagem: {
        src: 'img/missoes/geo-01/exemplo.webp',
        alt: 'Descrição acessível da figura',
        legenda: 'Fonte ou legenda exibida abaixo da imagem.'
      },
      guarde: 'Síntese final para memorização.'
    }
  ],
  dica: { itens: [['Atalho', 'Explicação']], mnemonico: '...', mnemonicoNota: '...' },
  resolvidos: [/* mínimo 2 objetos { questao, passos, atalho } */],
  pegadinhas: [/* mínimo 4 pares [titulo, explicacao] */],
  checagem: [/* mínimo 4 itens */],
  praticar: [
    {
      ano: 'ENEM 2024',
      enunciado: '<p>Enunciado da questão.</p>',
      // Opcionais:
      imagem: { src: 'img/missoes/geo-01/questao.webp', alt: '...', legenda: '...' },
      grafico: {
        tipo: 'line', // ou 'bar'
        titulo: 'Título do gráfico',
        xLabel: 'Eixo X',
        yLabel: 'Eixo Y',
        x: [0, 1, 2],
        y: [10, 20, 30] // ou series: [{ label: 'Série A', data: [10, 20, 30] }]
      },
      alternativas: { A: '...', B: '...', C: '...', D: '...', E: '...' },
      correta: 'A',
      comentario: 'Justificativa do gabarito e eliminação dos distratores.'
    }
  ]
};
```

### Convenção de imagens
- Salve as figuras em `img/missoes/<id-da-missao>/<nome>.webp` (fotos, charges, cartazes) ou `.svg` (diagramas vetoriais).
- Prefira `.webp` leve (largura máxima ~`900–1000 px`, `1400 px` para tabelas detalhadas como a Tabela Periódica).

### Checklist de atualização de cache (`?v=`)
Sempre que editar CSS, JS ou missões:
1. Atualize o parâmetro `?v=` **de forma idêntica** em `index.html`, `professor.html` e `sw.js`.
2. Atualize o nome `var CACHE = 'promover-enem-...'` em `sw.js`.
3. Atualize `versao` em `js/mapa.js` (usada no carregamento das missões em `missoes/<id>.js?v=...`).
4. Rode `node scripts/validar.js` para confirmar consistência.

---

## Validação automatizada (QA)

Execute na raiz do projeto:

```bash
node scripts/validar.js
```

O script verifica automaticamente:
1. **Mapa e motor (`js/mapa.js`, `js/motor.js`)** — integridade de `pub`, `inc`, `notaInc`, `nivel` e `prereqs`.
2. **90 missões em sandbox VM** — presença e tamanho mínimo de `abertura.formulas`, `teoria` (`>= 3`), `dica` (`>= 4`), `resolvidos` (`>= 2`), `pegadinhas` (`>= 4`), `checagem` (`>= 4`), `praticar` (`>= 5`), alternativas/gabaritos e comentários, além de barrar textos residuais de figura adaptada.
3. **Mídia e gráficos** — consistência de `x`/`y`/`series` em todos os `q.grafico` e existência em disco de todas as imagens (`q.imagem`, `t.imagem`, `t.imagens`).
4. **Payload v3** — roundtrip completo de codificação/decodificação com carga cheia (**87 missões ativas**).
5. **PWA e cache-bust** — igualdade do parâmetro `?v=` entre `index.html`, `professor.html` e `sw.js`, existência física de todos os arquivos listados em `CORE` e presença obrigatória de `css/mobile.css`, `js/mobile.js`, `js/vendor/chart.umd.min.js`, `js/temas-redacao.js` e `js/lembretes.js`.
6. **Propostas oficiais de redação (`js/temas-redacao.js`, `img/redacao/`)** — exatamente 13 propostas do PDF (ENEM 2020–2026), IDs únicos, campos obrigatórios (`id`, `ano`, `edicao`, `tipo`, `titulo`, `imagem`, `thumb`), `tipo` válido (`regular`, `segunda` ou `especial`), ausência de campos opinativos residuais e existência em disco de todas as 13 folhas e 13 miniaturas.

Saída esperada na versão atual:

```json
{
  "status": "OK",
  "totalAssuntos": 90,
  "totalRes": 180,
  "totalPrat": 465,
  "totalGraf": 34,
  "totalImg": 44,
  "totalTemasRedacao": 13,
  "versaoAssets": "20261228sort",
  "payloadV3_87Missoes_chars": 2284,
  "diasParaEnem": 314
}
```

---

## Configurações e manutenção

- **Data do ENEM (`js/mapa.js`)**: definida em `enem: { ano: 2027, data: '2027-11-07', estimada: true }`. Ajuste assim que o edital oficial for publicado.
- **WhatsApp do professor (`js/mapa.js` / `js/app.js`)**: o número utilizado nos links de envio está configurado em `MAPA.whatsapp` (e exibido na interface de envio em `js/app.js`).
- **Observação sobre `missoes/qui-07.js` (Radioatividade)**: esta missão utiliza 5 exercícios de fixação da Mentoria no formato do ENEM, pois a apostila de referência não traz questões oficiais para esse assunto.