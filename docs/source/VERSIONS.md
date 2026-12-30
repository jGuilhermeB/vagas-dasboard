# Versões e Convenções do Projeto

- **Next.js**: `16.5.3` (App Router, `src/` directory, Turbopack)
- **React / React DOM**: `19.3.1`
- **Tailwind CSS**: `4.3.3` (configurado via CSS em `src/app/globals.css` com `@import "tailwindcss";` e `@theme inline`)
- **TypeScript**: `^5`
- **ESLint**: `^10` (`eslint-config-next@16.5.3`)
- **Dependências adicionais**: `react-markdown@^10.1.0`, `remark-gfm@^4.0.1`, `clsx@^2.1.1`
- **Testes**: `vitest`, `vite-tsconfig-paths` (`npm test` -> `vitest run`, `tests/**/*.test.ts`)

## Convenções do Next.js 16 (App Router)
- **`params` e `searchParams` são `Promise`s** nos Server Components de página e `generateMetadata`.
  - Exemplo em `/vagas/[id]/page.tsx`:
    `export default async function Page({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; ... }`
  - Exemplo em `/vagas/page.tsx`:
    `export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) { const sp = await searchParams; ... }`
- Alias de importação: `@/*` aponta para `./src/*`.
- **Nota sobre dados**: A exportação automática da planilha Google Sheets via `gdrive` retornou 403 (`appNotAuthorizedToFile`). Portanto, todos os dados do site vêm da transcrição completa (`docs/source/conversa-gemini.md`, turnos 1–40).
  - Total detalhado no site: **113 vagas** (40 base + 40 dos turnos 16–18 + 26 dos turnos 19–20 sem a duplicata micro1 + 7 destaques do turno 40).
  - Total oficial acumulado na planilha em `2026-12-28`: **146 vagas** (`SheetSnapshot`).
