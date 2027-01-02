import type { Metadata } from 'next';
import { Suspense } from 'react';
import { container, type SearchParamsInput } from '@/container';
import { JobFilters } from '@/components/jobs/JobFilters';
import { JobTable } from '@/components/jobs/JobTable';
import { OfficialTotalsBanner } from '@/components/ui/OfficialTotalsBanner';

export const metadata: Metadata = {
  title: {
    absolute: 'Vagas — Agente de Vagas ATS',
  },
  description:
    'Catálogo filtrável de vagas mapeadas pelo Agente de Vagas ATS, organizadas por ranking, categoria, nível de chance, idioma e status de candidatura.',
};

export interface VagasPageProps {
  searchParams: Promise<SearchParamsInput>;
}

async function FilteredJobsSection({
  searchParams,
  totalCount,
}: {
  searchParams: Promise<SearchParamsInput>;
  totalCount: number;
}) {
  const sp = await searchParams;
  const filters = container.createFiltersFromSearchParams(sp);
  const filteredJobs = await container.jobQueryService.list(filters);

  const hasActiveFilters = filters.length > 0;
  const emptyMessage = hasActiveFilters
    ? 'Nenhuma vaga corresponde aos filtros selecionados. Ajuste ou limpe os filtros para visualizar todas as oportunidades.'
    : 'Nenhuma vaga cadastrada no catálogo no momento.';

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <p className="shrink-0 text-xs font-medium text-slate-400">
          {hasActiveFilters ? (
            <>
              Exibindo{' '}
              <span className="font-semibold tabular-nums text-cyan-300">
                {filteredJobs.length}
              </span>{' '}
              de{' '}
              <span className="font-semibold tabular-nums text-slate-200">
                {totalCount}
              </span>{' '}
              vagas
            </>
          ) : (
            <>
              <span className="font-semibold tabular-nums text-slate-100">
                {totalCount}
              </span>{' '}
              vagas no catálogo
            </>
          )}
        </p>
      </div>

      <JobFilters
        totalCount={totalCount}
        filteredCount={filteredJobs.length}
      />

      <section aria-label="Lista de vagas">
        <JobTable jobs={filteredJobs} emptyMessage={emptyMessage} />
      </section>
    </div>
  );
}

function JobsSectionFallback() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Carregando vagas">
      <div className="h-28 animate-pulse rounded-xl border border-slate-800 bg-slate-900/60" />
      <div className="h-96 animate-pulse rounded-xl border border-slate-800 bg-slate-900/60" />
    </div>
  );
}

export default async function VagasPage({ searchParams }: VagasPageProps) {
  const [allJobs, snapshot] = await Promise.all([
    container.jobQueryService.list(),
    container.sheetSnapshotReader.get(),
  ]);

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
          Vagas
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-400">
          Explore todas as oportunidades sincronizadas da Planilha Mestre,
          filtre por categoria, nível de chance, idioma ou status e acesse o
          currículo adaptado para cada vaga.
        </p>
      </header>

      <OfficialTotalsBanner
        snapshot={snapshot}
        catalogCount={allJobs.length}
      />

      <Suspense fallback={<JobsSectionFallback />}>
        <FilteredJobsSection
          searchParams={searchParams}
          totalCount={allJobs.length}
        />
      </Suspense>
    </div>
  );
}
