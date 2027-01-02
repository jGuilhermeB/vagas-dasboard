# Versões e Convenções do Projeto

- **Next.js**: `16.5.3` (App Router, `src/` directory, Turbopack, `cacheComponents: true`)
- **React / React DOM**: `19.3.1`
- **Tailwind CSS**: `4.3.3` (configurado via CSS em `src/app/globals.css` com `@import "tailwindcss";` e `@theme inline`)
- **TypeScript**: `^5`
- **ESLint**: `^10` (`eslint-config-next@16.5.3`)
- **Dependências adicionais**: `react-markdown@^10.1.0`, `remark-gfm@^4.0.1`, `clsx@^2.1.1`
- **Testes**: `vitest`, `vite-tsconfig-paths` (`npm test` -> `vitest run`, `tests/**/*.test.ts`)

## Convenções do Next.js 16 (App Router)
- **`params` e `searchParams` são `Promise`s** nos Server Components de página e `generateMetadata`.
- Alias de importação: `@/*` aponta para `./src/*`.
- **Sincronização estática compatível com `cacheComponents: true`:** os arquivos `src/data/jobs/synced-sheet-jobs.json` e `src/data/sheet-snapshot.json` são importados estaticamente através de `src/container.ts`, permitindo a geração estática (SSG) de todas as páginas `/vagas/[id]`.

## Fonte de dados e automação híbrida
- **Fonte primária:** Planilha Mestre no Google Sheets (`1eOTTEPjVJvbC0fszVqRzRPWdUSMsUqeTby3_xrR3Ozw`), acessada via plugin `gsheets` em uma única chamada (`gsheets readonly read-all ... --markdown-links --json`).
- **Paridade 100%:** `npm run sync:sheet` atualiza `src/data/jobs/synced-sheet-jobs.json` e `src/data/sheet-snapshot.json` com todas as vagas da planilha (240 vagas em `2027-01-01`).
- **Automação diária:** execução agendada às **22h30 BRT (`America/Fortaleza`)** que sincroniza a planilha, confere a cota do dia (`npm run sync:quota`), busca novas vagas se houver déficit em `10 BR_TI / 10 BR_NAO_TI / 20 GLOBAL_USD`, anexa via `npm run sheet:append`, ressincroniza, testa/compila e atualiza o repositório no GitHub.
- Os arquivos legados (`base-40.ts`, `batch-2026-12-23-25.ts`, `batch-2026-12-26-28.ts`) permanecem no repositório como semente histórica para preservar slugs `/vagas/[id]` e destaques curados das 113 vagas iniciais.
