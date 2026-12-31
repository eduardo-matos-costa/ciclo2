# Instruções para Agentes de IA

Antes de explorar, editar ou executar tarefas neste repositório (`ciclo2` — **Promover ENEM**), leia obrigatoriamente [agente.md](./agente.md) e, para histórico e rastreio de requisitos/decisões, consulte [RASTREABILIDADE.md](./RASTREABILIDADE.md).

Pontos essenciais:
- **Nunca** altere a visibilidade/privacidade do repositório no GitHub.
- A branch `main` está em produção com a camada de nuvem Supabase + Cloudflare Pages Free (`https://promover-enem.pages.dev`). A tag **`v1.0-local`** (`88afdd0`) preserva a última versão 100% local e deve permanecer intacta.
- **Regra de custo R$ 0:** mantenha exclusivamente **Cloudflare Pages Free** + **Supabase Free** (sem planos pagos, add-ons, cartão ou troca de provedor sem aprovação explícita).
- Projeto zero-build (HTML/CSS/JS vanilla + PWA): mantenha `?v=` sincronizado entre `index.html`, `professor.html` e `sw.js` (atual: `20261231cloud13`), e rode `node scripts/validar.js` após alterações.
- Preserve terminações CRLF em `css/mobile.css` e `js/mobile.js`, **não** embaralhe alternativas `A–E` e faça apenas acréscimos (*append-only*) em `praticar` para preservar índices do Caderno de Erros.
- Responda sempre em Português do Brasil (`pt-BR`).
