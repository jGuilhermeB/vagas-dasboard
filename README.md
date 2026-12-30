# Agente de Vagas ATS — José Guilherme Barroso

Painel web construído em **Next.js (App Router) + React + TypeScript + Tailwind CSS**, seguindo os princípios **SOLID**, a partir da conversa **"Automação de Candidaturas LinkedIn — Google Gemini"** (40 turnos completos).

## Como rodar

Pré-requisitos: Node.js 22+ e npm.

```bash
cd C:\Users\GUILHERME\Desktop\projetos\vagas-ats-dashboard
npm install
npm run dev      # http://localhost:3000
npm test         # Vitest (testes unitários e de integridade de dados)
npm run lint     # ESLint
npx tsc --noEmit # Checagem estrita de tipos
npm run build    # Build de produção (inclui geração estática das 113 vagas)
```

## Rotas disponíveis

| Rota | Descrição |
| --- | --- |
| `/` | Visão geral, indicadores do site (113) vs. planilha oficial (146), agenda das 22h, cotas, critérios, regras permanentes da auditoria ATS, capacidades vs. limitações e Top 5 Nível 1 |
| `/vagas` | Listagem pesquisável e filtrável via query string (`?categoria=&nivel=&idioma=&status=&q=`) |
| `/vagas/[id]` | Detalhes completos da vaga (113 páginas estáticas SSG), links oficiais e currículo adaptado copiável com painel lateral separado de palavras-chave mapeadas |
| `/ranking` | Vagas agrupadas por chance realista de aprovação (Níveis 1 a 4), considerando o filtro de **Inglês B1 (Intermediário)** |
| `/lotes` | Lotes diários de `23/12/2026` a `28/12/2026` com contagem por categoria |
| `/curriculo` | Perfil completo, experiências com métricas reais, formação, certificação ISO/IEC 27001:2022, Inglês B1 e links oficiais do Google Drive |
| `/conversa` | Linha do tempo com todos os **40 turnos (68 mensagens)** transcritos em Markdown/GFM |

## Arquitetura em camadas

```text
src/
├── domain/          # Entidades e portas (interfaces pequenas e desacopladas)
├── application/     # Regras de negócio, filtros extensíveis, estatísticas e geradores de currículo
├── infrastructure/  # Repositórios em memória (implementam as portas de domínio)
├── data/            # Catálogo de 113 vagas, perfil, config do agente, snapshot (146) e transcrição
├── container.ts     # Composition Root (único ponto que liga data -> infrastructure -> application)
├── components/      # Componentes de UI apresentacionais e modulares
└── app/             # Rotas Next.js App Router (consomem apenas @/container e @/components)
tests/               # Suíte Vitest (filtros, ordenação, stats, lotes, regras ATS e dados)
docs/source/         # Transcrição redigida e notas de versões
```

## Mapa SOLID

- **SRP (Single Responsibility Principle):** cada arquivo tem uma única responsabilidade — `filters.ts` só filtra, `job-query-service.ts` só consulta/agrega/ordena, `resume-skills.ts` deduplica competências e sanitiza o final do resumo, `resume-generators.ts` formata currículos, `resume-service.ts` coordena perfil + gerador, e os componentes em `src/components/` cuidam apenas da apresentação.
- **OCP (Open/Closed Principle):** `FilterRegistry` em `src/application/filters.ts` permite registrar novos filtros por chave de query string sem alterar `createFiltersFromSearchParams`; `ResumeService` aceita qualquer lista de `ResumeGenerator` para suportar novos idiomas/formatos sem modificar o serviço.
- **LSP (Liskov Substitution Principle):** `PtResumeGenerator` e `EnResumeGenerator` são intercambiáveis atrás de `ResumeGenerator`; qualquer implementação de `JobReader`, `ProfileReader`, `ConversationReader`, `AgentConfigReader` ou `SheetSnapshotReader` pode substituir os repositórios em memória sem alterar os serviços.
- **ISP (Interface Segregation Principle):** `src/domain/ports.ts` separa interfaces pequenas e específicas (`JobReader`, `ProfileReader`, `ConversationReader`, `AgentConfigReader`, `SheetSnapshotReader`, `JobFilter`, `ResumeGenerator`) em vez de uma única interface genérica de repositório.
- **DIP (Dependency Inversion Principle):** `JobQueryService` e `ResumeService` dependem apenas das abstrações de `src/domain/ports.ts`; todas as páginas (`src/app/**`) dependem exclusivamente de `@/container`, nunca importando `@/data/*` ou `@/infrastructure/*` diretamente.

## Regras de auditoria dos currículos (Turnos 35–38)

Os geradores em `src/application/resume-generators.ts`, `src/application/resume-skills.ts` e o componente `src/components/resume/ResumeView.tsx` garantem:

1. **Zero seção `"Palavras-Chave ATS"` / `"ATS Keywords"`** dentro do texto copiável do currículo (as palavras-chave mapeadas são incorporadas organicamente ao Resumo e a Competências e exibidas separadamente em painel lateral informativo).
2. **Sem encerramento artificial** (`"Foco em ..."` / `"Focus on ..."`) no final do resumo profissional.
3. **Competências deduplicadas** sem sobreposição (ex.: mantém `Linux (Ubuntu Server, SSH)` em vez de repetir `Linux`, `Excel (VBA)` em vez de `Excel`, `REST APIs` em vez de `APIs`).
4. **Inglês — B1 (Intermediário)** / **English — B1 (Intermediate)** sempre presente e cabeçalho contendo apenas nome e cidade (`Fortaleza, CE — Brasil`).

## Fontes de dados e privacidade

- **Fonte primária:** transcrição integral dos 40 turnos da conversa *"Automação de Candidaturas LinkedIn"* no Google Gemini (`docs/source/conversa-gemini.md`).
- **Cobertura (`113` de `146` vagas):** a exportação automática da planilha Google Sheets via CLI `gdrive` retornou `403 appNotAuthorizedToFile`. Por isso, o site detalha todas as **113 vagas** descritas na conversa (40 base + 40 dos turnos 16–18 + 26 dos turnos 19–20 sem a duplicata da micro1 + 7 destaques do turno 40) e exibe em paralelo o **snapshot oficial de 146 vagas** informado pelo Gemini em `28/12/2026`.
- **Redações de privacidade aplicadas:** links do Gmail e endereço de e-mail de terceiros do Turno 4, bem como links de planilhas de investimentos não relacionadas dos Turnos 27–28, foram omitidos e substituídos por marcadores neutros.
