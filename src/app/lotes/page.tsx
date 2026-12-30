import type { Metadata } from 'next';
import { container, type JobBatchGroup } from '@/container';
import { Badge } from '@/components/ui/Badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { OfficialTotalsBanner } from '@/components/ui/OfficialTotalsBanner';
import { StatCard, type StatAccent } from '@/components/ui/StatCard';
import { JobTable } from '@/components/jobs/JobTable';

export const metadata: Metadata = {
  title: 'Lotes Diários — Agente de Vagas ATS',
  description:
    'Acompanhamento cronológico dos lotes diários de vagas catalogadas e comparativo com o total oficial da planilha.',
};

const SPECIAL_BATCH_DATE = '2026-12-28';

const STAT_ACCENTS: StatAccent[] = ['cyan', 'emerald', 'violet', 'amber', 'slate'];

function formatBatchDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) return isoDate;
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

function formatJobsLabel(count: number): string {
  return count === 1 ? '1 vaga' : `${count} vagas`;
}

function buildCategoryHelper(batch: JobBatchGroup): string {
  const { BR_TI, BR_NAO_TI, GLOBAL_USD } = batch.countsByCategory;
  return `TI: ${BR_TI} · Não-TI: ${BR_NAO_TI} · USD: ${GLOBAL_USD}`;
}

export default async function LotesPage() {
  const [batches, snapshot] = await Promise.all([
    container.jobQueryService.groupByBatch(),
    container.sheetSnapshotReader.get(),
  ]);

  const catalogCount = batches.reduce((acc, batch) => acc + batch.jobs.length, 0);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
            Lotes Diários
          </h1>
          <Badge variant="cyan" className="tabular-nums">
            {batches.length === 1 ? '1 lote' : `${batches.length} lotes`}
          </Badge>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-400">
          Visão consolidada por data de coleta das vagas detalhadas na conversa
          do agente, com distribuição por categoria e atalhos rápidos para cada
          lote.
        </p>
      </header>

      <OfficialTotalsBanner snapshot={snapshot} catalogCount={catalogCount} />

      {batches.length > 0 ? (
        <>
          <section
            aria-label="Resumo por lote diário"
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            {batches.map((batch, index) => {
              const formattedDate = formatBatchDate(batch.batchDate);
              const accent =
                batch.batchDate === SPECIAL_BATCH_DATE
                  ? 'amber'
                  : STAT_ACCENTS[index % STAT_ACCENTS.length];

              return (
                <StatCard
                  key={batch.batchDate}
                  label={`Lote ${formattedDate}`}
                  value={batch.jobs.length}
                  helper={buildCategoryHelper(batch)}
                  accent={accent}
                />
              );
            })}
          </section>

          <nav
            aria-label="Navegação rápida por data de lote"
            className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800/90 bg-slate-900/60 px-4 py-3"
          >
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Ir para o lote:
            </span>
            {batches.map((batch) => {
              const formattedDate = formatBatchDate(batch.batchDate);
              return (
                <a
                  key={batch.batchDate}
                  href={`#lote-${batch.batchDate}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/50 hover:bg-cyan-500/10 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/70"
                >
                  <span className="tabular-nums">{formattedDate}</span>
                  <span className="rounded-full bg-slate-950/70 px-1.5 py-0.5 text-[11px] tabular-nums text-slate-400">
                    {batch.jobs.length}
                  </span>
                </a>
              );
            })}
          </nav>

          <div className="space-y-6">
            {batches.map((batch) => {
              const formattedDate = formatBatchDate(batch.batchDate);
              const isSpecialBatch = batch.batchDate === SPECIAL_BATCH_DATE;
              const { BR_TI, BR_NAO_TI, GLOBAL_USD } = batch.countsByCategory;

              return (
                <section
                  key={batch.batchDate}
                  id={`lote-${batch.batchDate}`}
                  className="scroll-mt-24"
                >
                  <Card>
                    <CardHeader className="gap-3 border-b border-slate-800/80 pb-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <CardTitle className="text-lg tabular-nums">
                              Lote de {formattedDate}
                            </CardTitle>
                            <Badge variant="default" className="tabular-nums">
                              {formatJobsLabel(batch.jobs.length)}
                            </Badge>
                          </div>
                          <CardDescription>
                            Registros detalhados atribuídos à execução de{' '}
                            {formattedDate}.
                          </CardDescription>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="cyan" className="tabular-nums">
                            Brasil · TI: {BR_TI}
                          </Badge>
                          <Badge variant="amber" className="tabular-nums">
                            Brasil · Não-TI: {BR_NAO_TI}
                          </Badge>
                          <Badge variant="violet" className="tabular-nums">
                            Global · USD: {GLOBAL_USD}
                          </Badge>
                        </div>
                      </div>

                      {isSpecialBatch ? (
                        <div
                          role="note"
                          className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-950/25 px-3.5 py-2.5 text-xs leading-relaxed text-amber-200"
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                          >
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" x2="12" y1="8" y2="12" />
                            <line x1="12" x2="12.01" y1="16" y2="16" />
                          </svg>
                          <p>
                            <strong className="font-semibold text-amber-100">
                              Nota sobre o lote de 28/12/2026:
                            </strong>{' '}
                            o lote oficial adicionou{' '}
                            <span className="font-semibold tabular-nums">
                              40
                            </span>{' '}
                            novas vagas (elevando o total acumulado da planilha
                            para{' '}
                            <span className="font-semibold tabular-nums">
                              146
                            </span>
                            ), e a conversa detalhou o Top 5 mais 2 prazos
                            urgentes (7 registros exibidos aqui).
                          </p>
                        </div>
                      ) : null}
                    </CardHeader>

                    <CardContent className="pt-4">
                      <JobTable
                        jobs={batch.jobs}
                        emptyMessage={`Nenhuma vaga detalhada no lote de ${formattedDate}.`}
                      />
                    </CardContent>
                  </Card>
                </section>
              );
            })}
          </div>
        </>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-sm text-slate-400">
              Nenhum lote diário encontrado no catálogo atual.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
