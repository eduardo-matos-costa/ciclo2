# Mentoria Educacional Promover | ENEM (`ciclo2`)

Aplicação web estática (PWA) de ciclo de estudos individual para o ENEM, com 90 missões organizadas por incidência e TRI, caderno de erros com revisão espaçada, simulados, acompanhamento de redação (C1–C5), painel do professor e funcionamento offline.

## O que tem no site

- **Onboarding inteligente:** monta o ciclo inicial com base nas matérias, tempo disponível e meta de nota.
- **90 missões publicadas (`missoes/`):** Abertura, Teoria, Dica do Prof, Exercícios Resolvidos, Pegadinhas e Praticar (incluindo questões multimodais com imagem, gráficos interativos via Chart.js local e diagramas SVG).
- **Zoom nas figuras:** clique ou toque em qualquer ilustração/gráfico de teoria ou questão para abrir ampliado em modal (`Esc` ou botão Fechar).
- **Caderno de erros & revisões:** intervalos automáticos de **3, 7, 21 e 45 dias**, com diagnóstico por causa do erro.
- **Simulados & Redação:** registro de acertos, evolução gráfica (Chart.js offline) e checklist de autocorreção por competência (C1–C5).
- **PWA Offline:** `manifest.json` + `sw.js` com pré-cache dos assets essenciais (`css/`, `js/`, `js/vendor/chart.umd.min.js`) e cache dinâmico das missões e imagens conforme o aluno acessa.
- **Tema claro/escuro** e interface responsiva para celular (`css/mobile.css`, `js/mobile.js`).

## Estrutura de pastas

```text
.
├── index.html          # App principal do aluno
├── professor.html      # Painel de leitura do código/progresso do aluno
├── manifest.json       # Manifesto PWA
├── sw.js               # Service Worker (network-first + fallback offline)
├── css/                # Estilos (desktop, mobile e tema escuro)
├── js/                 # Lógica do app, motor TRI, UI e Chart.js local (js/vendor/)
├── img/                # Ícones PWA e ilustrações das missões (img/missoes/)
├── missoes/            # 90 arquivos de missão (bio, esp, fil, fis, geo, his, ing, mat, por, qui, red, soc)
└── scripts/validar.js  # Script de QA (estrutura, imagens, gráficos, ?v=, sw.js CORE e payload v3)
```

## Como rodar localmente

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Depois abra `http://localhost:8000` no navegador.

## Como validar o projeto

```bash
node scripts/validar.js
```

O script confere todas as 90 missões, alternativas/gabaritos, integridade dos gráficos, existência em disco de todas as imagens (`img/missoes/`), consistência dos parâmetros `?v=` entre `index.html`, `professor.html` e `sw.js`, arquivos do `CORE` do Service Worker e roundtrip do payload compacto v3.