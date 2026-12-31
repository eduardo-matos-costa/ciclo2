# Prompt Futuro — Questões Salvas e Gráficos de Estudo (Promover ENEM)

> **Status:** rascunho salvo para implementação futura (nenhum código foi alterado ainda).  
> **Como usar:** quando quiser implementar, copie o bloco abaixo e envie para o agente neste repositório.

---

```text
Quero implementar duas novas funcionalidades no Promover ENEM (repo `ciclo2`, produção em `main`), mantendo 100% da compatibilidade com a arquitetura atual.

Antes de começar, leia `AGENTS.md`, `agente.md` e `RASTREABILIDADE.md`.

### Regras obrigatórias (nunca quebre)
- Custo fixo **R$ 0**: manter apenas **Cloudflare Pages Free + Supabase Free** (não criar novas tabelas no Supabase se tudo couber no `estado_json` existente e respeitando a otimização de egress).
- Projeto **zero-build** (HTML/CSS/JS vanilla + PWA).
- **Não** embaralhar alternativas `A–E` e manter `praticar` estritamente *append-only* para preservar índices do Caderno de Erros.
- Preservar terminações **CRLF** em `css/mobile.css` e `js/mobile.js`.
- **Não** alterar a visibilidade do repositório no GitHub nem tocar na tag `v1.0-local` (`88afdd0`).
- Ao finalizar, atualizar a versão `?v=` de forma idêntica em `index.html`, `professor.html` e `sw.js` (incluindo `CACHE`), atualizar `AGENTS.md`/`agente.md`/`RASTREABILIDADE.md`, rodar `node --check` nos JS alterados, checar CRLF e confirmar `node scripts/validar.js` com `"status": "OK"`.
- Responder sempre em Português do Brasil (`pt-BR`).

---

### Parte 1 — Lista "Questões salvas"
1. **Persistência no estado do aluno (`js/motor.js`):**
   - Adicionar `s.questoesSalvas` em `E.novo()` / `E.migrar()` (array ou objeto leve, com retrocompatibilidade para alunos antigos).
   - Usar chaves estáveis *append-only* para não quebrar referências antigas:
     - Prática de missão: `"mid:qIdx"` (ex.: `"mat-01:3"`)
     - Exercício resolvido: `"mid:res:rIdx"` (ex.: `"mat-01:res:0"`)
     - Questão diagnóstica: `"diag:qid"`
   - Salvar metadados mínimos (ex.: `chave`, `tipo`, `assunto`, `salvaEm`, opcionalmente nota curta se fizer sentido), mantendo o `estado_json` leve (sincroniza automaticamente no Supabase sem nova tabela).
   - Criar helpers em `js/motor.js` (ex.: `E.questaoSalva(s, chave)`, `E.alternarQuestaoSalva(s, meta)`, `E.listarQuestoesSalvas(s)`).

2. **Botão de salvar/remover questão (`js/ui.js` e pontos de uso):**
   - Integrar um botão discreto e acessível de favorito/marcador (`🔖 Salvar` / `Salva`) no componente universal `A.questao()` (`js/ui.js`), garantindo funcionamento em:
     - Missões (`praticar` e `resolvidos`)
     - Caderno de Erros / Revisão rápida
     - Mini-Simulado / Diagnóstico
     - Teste de pulo (`testePulo`)
   - Dar feedback visual imediato (`A.toast` e alternância de estado `aria-pressed`).

3. **Tela dedicada `#/salvas` (desktop e mobile):**
   - Criar rota `#/salvas` (em `js/app.js` / `js/painel.js` ou módulo dedicado `js/salvas.js`, registrado em `index.html` e `sw.js`).
   - Adicionar acesso fácil no menu principal / **Mais** (mobile) e/ou junto da aba **Erros**.
   - Funcionalidades da tela:
     - Listar todas as questões salvas com matéria, assunto, origem (Prática / Resolvido / Diagnóstico) e data em que foi salva.
     - Filtros por área/matéria e campo de busca simples.
     - Botão **Refazer agora** (abre a questão com `A.questao()` e gabarito comentado) e **Remover** da lista.
     - Estado vazio claro explicando como salvar qualquer questão durante o estudo.
   - Garantir que o visual funcione bem nos temas claro/escuro de `js/temas.js` e no celular (`css/mobile.css` preservando CRLF).

---

### Parte 2 — Gráficos e Estatísticas de Estudo
1. **Registro diário compacto (`js/motor.js`):**
   - Adicionar `s.atividadeDiaria` em `E.novo()` / `E.migrar()`, indexado por data ISO `YYYY-MM-DD`:
     - `{ q: <questoesFeitas>, a: <acertos>, c: [<ids de assuntos/conteúdos estudados no dia>] }`
   - Definir janela de retenção razoável (ex.: últimos 180 ou 365 dias) + totais acumulados leves (`s.totaisEstudo` ou cálculo combinando `s.atividadeDiaria` + `s.missoes`) para **não** inflar o `estado_json` nem o egress do Supabase.
   - Alimentar `atividadeDiaria` automaticamente sempre que o aluno:
     - responder uma questão (em missão, revisão de erros, teste diagnóstico ou `testePulo`) — contabilizando feitas e acertos no dia;
     - concluir uma missão ou marcar `"Estudei por fora"` (`E.concluirMissao` / `E.concluirExterno`) — registrando o `id` do assunto no dia;
     - (aproveitar `E.registrarEstudo(s)` para manter `s.diasEstudo` e ofensiva em sincronia).
   - **Retrocompatibilidade:** para alunos que já estudam antes dessa atualização, exibir também o que já existe em `s.missoes[*].data` e `s.diasEstudo` (deixando claro no texto quando o detalhamento por dia de questões começa a partir daquela data).

2. **Visualizações com `Chart.js` (já embutido em `js/vendor/chart.umd.min.js`):**
   - **Cards de resumo acumulado:**
     - Total de questões feitas (e % de acerto geral)
     - Total de conteúdos/assuntos estudados
     - Dias ativos de estudo e média de questões por dia ativo
     - Questões salvas (atalho para `#/salvas`)
   - **Gráfico de questões feitas por dia:**
     - Seletor de período: `7 dias` · `30 dias` · `90 dias`
     - Barras empilhadas (ou alternância) mostrando **acertos × erros** (ou total de questões feitas por dia)
   - **Gráfico / linha do tempo de conteúdos estudados por dia:**
     - Gráfico de barras com a quantidade de conteúdos concluídos por dia
     - Ao clicar/tocar em um dia (ou na lista logo abaixo), mostrar **quais conteúdos/assuntos** foram estudados naquela data (com matéria e link para abrir a revisão)
   - **Quebra por área / matéria:**
     - Total de questões feitas e taxa de acerto por área ou matéria, destacando pontos fortes e onde focar.
   - Respeitar as cores dos temas de `js/temas.js` e garantir legibilidade no celular (sem overflow horizontal).

3. **Integração no painel do aluno e (opcionalmente) do mentor:**
   - Expor as estatísticas em uma seção clara de **Progresso / Estatísticas** (ex.: rota `#/estatisticas` ou aba dentro de **Meu ciclo** / **Mais**, sem poluir a tela inicial nem aumentar a `.mot-bar`).
   - Se for enxuto e seguro para o egress, exibir o resumo diário básico (questões feitas, dias ativos e últimos conteúdos) também no detalhe do aluno em `professor.html` / `js/professor.js`.

---

### Entrega e verificação esperada
1. Respeitar todas as regras de `AGENTS.md` e `agente.md`.
2. Incluir `s.questoesSalvas` e `s.atividadeDiaria` de forma segura no `E.hashConteudo` / sync com Supabase (sem reenvios desnecessários).
3. Testar via Node VM a migração de um estado antigo, salvar/remover questões, contabilização diária de questões/acertos/conteúdos e cálculo de totais.
4. Validar sintaxe (`node --check`), CRLF (`js/mobile.js` e `css/mobile.css`), sincronização de `?v=` e `node scripts/validar.js` → `"status": "OK"`.
5. Testar visualmente (desktop e mobile, temas claro e escuro) que `#/salvas` e os gráficos renderizam corretamente sem erros no console.
6. Fazer commit e push em `origin main` e me explicar de forma clara o que foi criado e como testar.
```

---

### Observação rápida para quando for implementar
- Hoje o projeto **já tem**:
  - `Chart.js` local em `js/vendor/chart.umd.min.js` (zero dependência externa / zero custo);
  - `s.diasEstudo` (até 90 dias) e `s.missoes[id].data` em `js/motor.js`;
  - componente universal `A.questao()` em `js/ui.js`, ideal para receber o botão de salvar questão;
  - sincronização `estado_json` no Supabase com `E.hashConteudo` estável.
- Por isso, **não** será preciso criar novas tabelas nem pagar nenhum recurso extra.
