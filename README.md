# Agente de Vagas ATS — José Guilherme Barroso

Painel web construído em **Next.js (App Router) + React + TypeScript + Tailwind CSS**, seguindo os princípios **SOLID**, sincronizado diretamente com a **Planilha Mestre no Google Sheets** (`Painel de Vagas e Currículos ATS`) em modo híbrido com automação diária às **22h30 BRT (America/Fortaleza)**.

## Como rodar

Pré-requisitos: Node.js 22+ e npm.

```bash
npm ci
npm run dev          # http://localhost:3000
npm run sync:sheet   # Sincroniza todas as vagas e snapshot da Planilha Mestre (via CLI gsheets)
npm run sync:quota   # Verifica a contagem do lote de hoje e o déficit frente à meta 10/10/20
npm run sheet:append -- --input <vagas.json> [--dry-run]  # Valida, deduplica e anexa novas vagas
npm test             # Vitest (integridade, paridade do snapshot, regras ATS e sync)
npm run lint         # ESLint
npm run typecheck    # Checagem estrita de tipos (tsc --noEmit)
npm run build        # Build de produção (SSG de todas as páginas /vagas/[id])
```

## Automação diária híbrida (22h00–22h30 BRT)

1. A Planilha Mestre (`1eOTTEPjVJvbC0fszVqRzRPWdUSMsUqeTby3_xrR3Ozw`) centraliza as vagas acumuladas, status de candidatura e links para currículos `.docx` no Google Drive.
2. `npm run sync:sheet` executa uma única leitura (`gsheets readonly read-all ... --markdown-links --json`) com retry exponencial para HTTP 429, sanitiza dados pessoais (e-mail/telefone) para segurança do repositório público, preserva os slugs históricos de `/vagas/[id]` e grava:
   - `src/data/jobs/synced-sheet-jobs.json`
   - `src/data/sheet-snapshot.json`
3. Às **22h30 (`America/Fortaleza`)**, a rotina agendada no Antigravity sincroniza a planilha, confere `npm run sync:quota` e, caso o lote do dia esteja abaixo da meta diária de **40 vagas** (`10 BR_TI`, `10 BR_NAO_TI`, `20 GLOBAL_USD >= US$ 10/h`), busca oportunidades ativas e inéditas compatíveis com Inglês B1, anexa via `npm run sheet:append`, ressincroniza, roda a suíte de testes/build e publica a atualização no GitHub.

## Rotas disponíveis

| Rota | Descrição |
| --- | --- |
| `/` | Visão geral, indicador `100% sincronizada`, totais da Planilha Mestre, agenda das 22h30 BRT, cotas, critérios, regras ATS, capacidades vs. limitações e Top 5 Nível 1 |
| `/vagas` | Listagem pesquisável e filtrável via query string (`?categoria=&nivel=&idioma=&status=&q=`) |
| `/vagas/[id]` | Detalhes completos da vaga (geração estática SSG), links oficiais e currículo adaptado copiável com painel lateral separado de palavras-chave mapeadas |
| `/ranking` | Vagas agrupadas por chance realista de aprovação (Níveis 1 a 4), considerando o filtro de **Inglês B1 (Intermediário)** |
| `/lotes` | Lotes diários consolidados (`23/12/2026` até a última sincronização) com contagem por categoria |
| `/curriculo` | Perfil completo, experiências com métricas reais, formação, certificação ISO/IEC 27001:2022, Inglês B1 e links oficiais do Google Drive |

## Arquitetura em camadas

```text
scripts/
├── sync-from-gsheets.mjs      # CLI de sincronização híbrida e checagem de cota diária
└── append-jobs-to-gsheets.mjs # CLI de validação, deduplicação e append seguro na planilha
src/
├── domain/          # Entidades e portas (interfaces pequenas e desacopladas)
├── application/     # Regras de negócio, filtros extensíveis, parser de sync, stats e geradores de currículo
├── infrastructure/  # Repositórios em memória (implementam as portas de domínio)
├── data/            # Catálogo sincronizado (JSONs), perfil e config do agente
├── container.ts     # Composition Root (único ponto que liga data -> infrastructure -> application)
├── components/      # Componentes de UI apresentacionais e modulares
└── app/             # Rotas Next.js App Router (consomem apenas @/container e @/components)
tests/               # Suíte Vitest (filtros, ordenação, stats, lotes, regras ATS, sync e privacidade)
docs/source/         # Referência histórica e notas de versões
```

## Mapa SOLID

- **SRP (Single Responsibility Principle):** cada arquivo tem uma única responsabilidade — `sheet-sync.ts` só faz parse/mapeamento/sanitização dos dados da planilha, `filters.ts` só filtra, `job-query-service.ts` só consulta/agrega/ordena, `resume-skills.ts` deduplica competências e sanitiza o final do resumo, `resume-generators.ts` formata currículos, `resume-service.ts` coordena perfil + gerador, e os componentes em `src/components/` cuidam apenas da apresentação.
- **OCP (Open/Closed Principle):** `FilterRegistry` em `src/application/filters.ts` permite registrar novos filtros por chave de query string sem alterar `createFiltersFromSearchParams`; `ResumeService` aceita qualquer lista de `ResumeGenerator`.
- **LSP (Liskov Substitution Principle):** `PtResumeGenerator` e `EnResumeGenerator` são intercambiáveis atrás de `ResumeGenerator`; qualquer implementação de `JobReader`, `ProfileReader`, `AgentConfigReader` ou `SheetSnapshotReader` pode substituir os repositórios em memória sem alterar os serviços.
- **ISP (Interface Segregation Principle):** `src/domain/ports.ts` separa interfaces pequenas e específicas (`JobReader`, `ProfileReader`, `AgentConfigReader`, `SheetSnapshotReader`, `JobFilter`, `ResumeGenerator`).
- **DIP (Dependency Inversion Principle):** `JobQueryService` e `ResumeService` dependem apenas das abstrações de `src/domain/ports.ts`; todas as páginas (`src/app/**`) dependem exclusivamente de `@/container`.

## Regras de auditoria dos currículos

Os geradores em `src/application/resume-generators.ts`, `src/application/resume-skills.ts`, `scripts/append-jobs-to-gsheets.mjs` e `tests/data.test.ts` garantem:

1. **Zero seção `"Palavras-Chave ATS"` / `"ATS Keywords"`** dentro do texto copiável do currículo.
2. **Sem encerramento artificial** (`"Foco em ..."` / `"Focus on ..."`) no final do resumo profissional.
3. **Competências deduplicadas** sem sobreposição (ex.: mantém `Linux (Ubuntu Server, SSH)` em vez de repetir `Linux`, `Excel (VBA)` em vez de `Excel`, `REST APIs` em vez de `APIs`).
4. **Inglês — B1 (Intermediário)** / **English — B1 (Intermediate)** sempre presente e cabeçalho contendo apenas nome e cidade (`Fortaleza, CE — Brasil`).
5. **Privacidade no repositório público:** nenhum endereço de e-mail pessoal ou telefone é persistido nos JSONs de vagas ou renderizado no currículo copiável.
