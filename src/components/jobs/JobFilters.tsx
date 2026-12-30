'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export interface JobFiltersProps {
  totalCount: number;
  filteredCount: number;
}

const FILTER_KEYS = ['categoria', 'nivel', 'idioma', 'status', 'q'] as const;
type FilterKey = (typeof FILTER_KEYS)[number];

/**
 * Filtros sincronizados com a URL (`?categoria=&nivel=&idioma=&status=&q=`).
 * Como utiliza `useSearchParams`, deve ser envolvido em `<Suspense>` no App Router.
 */
export function JobFilters({ totalCount, filteredCount }: JobFiltersProps) {
  const router = useRouter();
  const pathname = usePathname() ?? '/vagas';
  const searchParams = useSearchParams();

  const categoria = searchParams.get('categoria') ?? '';
  const nivel = searchParams.get('nivel') ?? '';
  const idioma = searchParams.get('idioma') ?? '';
  const status = searchParams.get('status') ?? '';
  const urlQuery = searchParams.get('q') ?? '';

  const [queryInput, setQueryInput] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setQueryInput(urlQuery);
  }

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const updateParam = useCallback(
    (key: FilterKey, value: string) => {
      const next = new URLSearchParams(searchParams.toString());
      const trimmed = value.trim();
      if (trimmed) {
        next.set(key, trimmed);
      } else {
        next.delete(key);
      }
      const queryString = next.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  function handleQueryChange(value: string) {
    setQueryInput(value);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      updateParam('q', value);
    }, 250);
  }

  function handleClear() {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    setQueryInput('');
    const next = new URLSearchParams(searchParams.toString());
    for (const key of FILTER_KEYS) {
      next.delete(key);
    }
    const queryString = next.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  }

  const hasActiveFilters = Boolean(
    categoria || nivel || idioma || status || urlQuery || queryInput,
  );

  const selectClassName =
    'w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 transition-colors focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500';

  return (
    <section
      aria-label="Filtros de vagas"
      className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-4"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="sm:col-span-2">
          <label
            htmlFor="filtro-busca"
            className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-zinc-500"
          >
            Buscar
          </label>
          <div className="relative">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              id="filtro-busca"
              type="search"
              value={queryInput}
              onChange={(event) => handleQueryChange(event.target.value)}
              placeholder="Cargo, empresa, competência..."
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-600 transition-colors focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="filtro-categoria"
            className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-zinc-500"
          >
            Categoria
          </label>
          <select
            id="filtro-categoria"
            value={categoria}
            onChange={(event) => updateParam('categoria', event.target.value)}
            className={selectClassName}
          >
            <option value="">Todas</option>
            <option value="BR_TI">Brasil · TI</option>
            <option value="BR_NAO_TI">Brasil · Não-TI</option>
            <option value="GLOBAL_USD">Global · USD</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filtro-nivel"
            className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-zinc-500"
          >
            Prioridade
          </label>
          <select
            id="filtro-nivel"
            value={nivel}
            onChange={(event) => updateParam('nivel', event.target.value)}
            className={selectClassName}
          >
            <option value="">Todas</option>
            <option value="1">N1 · Altíssima</option>
            <option value="2">N2 · Alta</option>
            <option value="3">N3 · Média</option>
            <option value="4">N4 · Desafio</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filtro-idioma"
            className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-zinc-500"
          >
            Idioma
          </label>
          <select
            id="filtro-idioma"
            value={idioma}
            onChange={(event) => updateParam('idioma', event.target.value)}
            className={selectClassName}
          >
            <option value="">Todos</option>
            <option value="pt-BR">Português (pt-BR)</option>
            <option value="en">Inglês (en)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filtro-status"
            className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-zinc-500"
          >
            Status
          </label>
          <select
            id="filtro-status"
            value={status}
            onChange={(event) => updateParam('status', event.target.value)}
            className={selectClassName}
          >
            <option value="">Todos</option>
            <option value="nao_aplicada">Não aplicada</option>
            <option value="em_andamento">Em andamento</option>
            <option value="aplicada">Aplicada</option>
            <option value="entrevista">Entrevista</option>
            <option value="oferta">Oferta</option>
            <option value="encerrada">Encerrada</option>
          </select>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800/80 pt-3">
        <p className="text-xs text-zinc-400" aria-live="polite">
          Exibindo{' '}
          <span className="font-mono font-semibold tabular-nums text-zinc-100">
            {filteredCount}
          </span>{' '}
          de{' '}
          <span className="font-mono font-semibold tabular-nums text-zinc-300">
            {totalCount}
          </span>{' '}
          vagas
        </p>

        <button
          type="button"
          onClick={handleClear}
          disabled={!hasActiveFilters}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Limpar filtros
        </button>
      </div>
    </section>
  );
}
