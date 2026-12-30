import type { Metadata } from 'next';
import Link from 'next/link';
import clsx from 'clsx';
import { container } from '@/container';
import type { ChanceTier, Job } from '@/domain/job';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import { OfficialTotalsBanner } from '@/components/ui/OfficialTotalsBanner';
import { StatCard, type StatAccent } from '@/components/ui/StatCard';
import { JobCard } from '@/components/jobs/JobCard';
import { TierBadge } from '@/components/jobs/TierBadge';

export const metadata: Metadata = {
  title: {
    absolute: 'Ranking ATS — Agente de Vagas ATS',
  },
  description:
    'Priorização realista das vagas por nível de chance de aprovação (Turnos 9 e 10), considerando experiências comprovadas e o filtro do Inglês nível B1 (Intermediário).',
};

interface TierConfig {
  tier: ChanceTier;
  anchorId: string;
  label: string;
  shortLabel: string;
  accent: StatAccent;
  badgeVariant: BadgeVariant;
  sectionBorderClass: string;
  dotClass: string;
  description: string;
  strategyTip: string;
}

const TIER_CONFIGS: readonly TierConfig[] = [
  {
    tier: 1,
    anchorId: 'nivel-1',
    label: 'Altíssima chance',
    shortLabel: 'Altíssima',
    accent: 'emerald',
    badgeVariant: 'emerald',
    sectionBorderClass: 'border-emerald-500/30',
    dotClass: 'bg-emerald-400',
    description:
      'Aderência direta às experiências comprovadas em suporte, operação, infraestrutura, governança ou gestão, sem barreiras eliminatórias de idioma ou senioridade.',
    strategyTip:
      'Prioridade máxima de candidatura: revisar palavra-chave do currículo .docx específico e aplicar primeiro.',
  },
  {
    tier: 2,
    anchorId: 'nivel-2',
    label: 'Alta chance',
    shortLabel: 'Alta',
    accent: 'cyan',
    badgeVariant: 'cyan',
    sectionBorderClass: 'border-cyan-500/30',
    dotClass: 'bg-cyan-400',
    description:
      'Boa correspondência técnica ou de domínio, com pequenas lacunas contornáveis via portfólio, certificação ISO/IEC 27001:2022 ou experiências transferíveis.',
    strategyTip:
      'Segunda fila imediata: destacar entregas mensuráveis e adequar o resumo executivo para a linguagem da vaga.',
  },
  {
    tier: 3,
    anchorId: 'nivel-3',
    label: 'Média chance',
    shortLabel: 'Média',
    accent: 'amber',
    badgeVariant: 'amber',
    sectionBorderClass: 'border-amber-500/30',
    dotClass: 'bg-amber-400',
    description:
      'Vagas com maior concorrência, requisitos parciais ainda em consolidação ou interação internacional que pode testar fluência além do Inglês B1 (Intermediário).',
    strategyTip:
      'Candidatura estratégica: focar nas oportunidades em que a exigência de idioma é escrita/assíncrona ou flexível.',
  },
  {
    tier: 4,
    anchorId: 'nivel-4',
    label: 'Baixa chance / Desafio',
    shortLabel: 'Baixa / Desafio',
    accent: 'rose',
    badgeVariant: 'rose',
    sectionBorderClass: 'border-rose-500/30',
    dotClass: 'bg-rose-400',
    description:
      'Posições de aposta (stretch) com forte exigência de inglês avançado/fluente em voz, senioridade acima do histórico atual ou escopo muito específico.',
    strategyTip:
      'Aplicação seletiva para calibração de mercado e treino, sem deslocar tempo das vagas de Níveis 1 e 2.',
  },
] as const;

export default async function RankingPage() {
  const [jobs, stats, snapshot] = await Promise.all([
    container.jobQueryService.list(),
    container.jobQueryService.stats(),
    container.sheetSnapshotReader.get(),
  ]);

  const jobsByTier: Record<ChanceTier, Job[]> = {
    1: [],
    2: [],
    3: [],
    4: [],
  };

  for (const job of jobs) {
    jobsByTier[job.tier].push(job);
  }

  for (const tier of [1, 2, 3, 4] as const) {
    jobsByTier[tier].sort((a, b) => a.rank - b.rank);
  }

  const totalEstimated = jobs.filter((job) => job.tierEstimated).length;

  return (
    <div className="space-y-8">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="cyan">Turnos 9 e 10</Badge>
          <Badge variant="amber">Filtro: Inglês B1 (Intermediário)</Badge>
          <Badge variant="slate">Catálogo detalhado: {stats.total} vagas</Badge>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            Ranking ATS por chance realista
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
            A ordenação abaixo consolida a recalibração realista feita nos{' '}
            <strong className="font-semibold text-slate-100">
              Turnos 9 e 10
            </strong>
            , cruzando cada vaga com as experiências efetivamente comprovadas no
            currículo e aplicando o filtro eliminatório do{' '}
            <strong className="font-semibold text-amber-200">
              Inglês nível B1 (Intermediário)
            </strong>{' '}
            — especialmente crítico em vagas globais remotas em dólar que exigem
            reuniões síncronas e comunicação falada avançada.
          </p>
        </div>
      </header>

      <OfficialTotalsBanner snapshot={snapshot} catalogCount={stats.total} />

      <section aria-label="Comparativo por nível entre catálogo e planilha">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TIER_CONFIGS.map((config) => {
            const catalogCount = stats.byTier[config.tier];
            const officialCount = snapshot.byTier[config.tier];
            return (
              <a
                key={config.tier}
                href={`#${config.anchorId}`}
                className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/70"
              >
                <StatCard
                  label={`Nível ${config.tier} · ${config.shortLabel}`}
                  value={catalogCount}
                  helper={`${catalogCount} detalhada${catalogCount === 1 ? '' : 's'} no site vs. ${officialCount} na planilha oficial`}
                  accent={config.accent}
                  className="h-full transition-colors hover:border-slate-600/90 hover:bg-slate-900"
                />
              </a>
            );
          })}
        </div>
      </section>

      <Card className="border-slate-800/90 bg-slate-900/60">
        <CardContent className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <h2 className="text-sm font-semibold tracking-tight text-slate-100">
              Critérios da recalibração (Turnos 9 e 10)
            </h2>
            <p className="max-w-3xl text-xs leading-relaxed text-slate-400 sm:text-sm">
              O ranking deixa de premiar apenas sobreposição de palavras-chave
              ATS e passa a ponderar{' '}
              <span className="text-slate-200">evidência prática comprovável</span>,{' '}
              <span className="text-slate-200">aderência de senioridade</span> e{' '}
              <span className="text-slate-200">
                viabilidade real no Inglês B1 (Intermediário)
              </span>
              . Vagas em português ou em inglês assíncrono ganham prioridade sobre
              oportunidades que demandam fluência conversacional C1/C2.
            </p>
          </div>

          <nav
            aria-label="Atalhos por nível"
            className="flex flex-wrap items-center gap-2 lg:shrink-0"
          >
            {TIER_CONFIGS.map((config) => (
              <a
                key={config.anchorId}
                href={`#${config.anchorId}`}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/40 hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/70"
              >
                <span
                  aria-hidden="true"
                  className={clsx('h-2 w-2 rounded-full', config.dotClass)}
                />
                <span>Nível {config.tier}</span>
                <span className="tabular-nums text-slate-400">
                  ({jobsByTier[config.tier].length})
                </span>
              </a>
            ))}
          </nav>
        </CardContent>
      </Card>

      {totalEstimated > 0 ? (
        <aside
          aria-label="Aviso sobre níveis estimados"
          className="flex items-start gap-3 rounded-xl border border-dashed border-amber-500/35 bg-amber-950/20 px-4 py-3.5 text-sm text-amber-100"
        >
          <span
            aria-hidden="true"
            className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-500/35 bg-amber-500/15 text-amber-300"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
              <path d="M12 9v4" />
              <path d="M12 17h.01" />
            </svg>
          </span>
          <div className="space-y-1">
            <p className="font-medium text-amber-200">
              Nota de transparência: {totalEstimated}{' '}
              {totalEstimated === 1 ? 'vaga marcada' : 'vagas marcadas'} como{' '}
              <span className="rounded-full border border-dashed border-amber-400/50 px-1.5 py-0.5 text-[11px] lowercase">
                estimado
              </span>
            </p>
            <p className="text-xs leading-relaxed text-amber-100/80 sm:text-sm">
              Vagas de lotes posteriores não foram reavaliadas manualmente na
              lista consolidada dos Turnos 9 e 10. O nível exibido para esses
              itens foi mapeado diretamente a partir da chance informada pelo
              Gemini em cada lote.
            </p>
          </div>
        </aside>
      ) : null}

      <div className="space-y-12">
        {TIER_CONFIGS.map((config) => {
          const tierJobs = jobsByTier[config.tier];
          const estimatedCount = tierJobs.filter(
            (job) => job.tierEstimated,
          ).length;
          const officialCount = snapshot.byTier[config.tier];

          return (
            <section
              key={config.tier}
              id={config.anchorId}
              aria-labelledby={`${config.anchorId}-title`}
              className="scroll-mt-24 space-y-5"
            >
              <div
                className={clsx(
                  'rounded-xl border bg-slate-900/75 p-5 shadow-sm',
                  config.sectionBorderClass,
                )}
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <TierBadge tier={config.tier} />
                      <span className="text-xs font-medium tabular-nums text-slate-400">
                        {tierJobs.length}{' '}
                        {tierJobs.length === 1
                          ? 'vaga detalhada'
                          : 'vagas detalhadas'}{' '}
                        · {officialCount} na planilha oficial
                      </span>
                    </div>

                    <h2
                      id={`${config.anchorId}-title`}
                      className="text-xl font-bold tracking-tight text-slate-100 sm:text-2xl"
                    >
                      Nível {config.tier} — {config.label}
                    </h2>

                    <p className="max-w-3xl text-sm leading-relaxed text-slate-300">
                      {config.description}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-400">
                      <strong className="font-medium text-slate-200">
                        Estratégia:
                      </strong>{' '}
                      {config.strategyTip}
                    </p>
                  </div>

                  <Link
                    href={`/vagas?nivel=${config.tier}`}
                    className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-medium text-slate-100 transition-colors hover:border-cyan-500/50 hover:bg-slate-800 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/70"
                  >
                    <span>Filtrar na tabela</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>

                {estimatedCount > 0 ? (
                  <p className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3 text-xs text-amber-200/90">
                    <span className="rounded-full border border-dashed border-amber-400/50 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium lowercase tracking-wide text-amber-300">
                      estimado
                    </span>
                    <span>
                      Neste nível,{' '}
                      <strong className="font-semibold tabular-nums">
                        {estimatedCount}
                      </strong>{' '}
                      {estimatedCount === 1
                        ? 'item pertence'
                        : 'itens pertencem'}{' '}
                      a lotes posteriores e{' '}
                      {estimatedCount === 1 ? 'teve o nível mapeado' : 'tiveram o nível mapeado'}{' '}
                      a partir da chance informada pelo Gemini.
                    </span>
                  </p>
                ) : null}
              </div>

              {tierJobs.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {tierJobs.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/40 px-5 py-8 text-center text-sm text-slate-400">
                  Nenhuma vaga detalhada neste nível no catálogo do site. A
                  planilha oficial registra{' '}
                  <span className="font-semibold tabular-nums text-slate-200">
                    {officialCount}
                  </span>{' '}
                  {officialCount === 1 ? 'vaga' : 'vagas'} no Nível{' '}
                  {config.tier}.
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
