import Link from 'next/link';
import { container } from '@/container';
import { Badge } from '@/components/ui/Badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { OfficialTotalsBanner } from '@/components/ui/OfficialTotalsBanner';
import { StatCard } from '@/components/ui/StatCard';
import { CategoryBadge } from '@/components/jobs/CategoryBadge';
import { JobCard } from '@/components/jobs/JobCard';

function formatBrDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) return isoDate;
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

export default async function HomePage() {
  const [jobs, stats, snapshot, agentConfig] = await Promise.all([
    container.jobQueryService.list(),
    container.jobQueryService.stats(),
    container.sheetSnapshotReader.get(),
    container.agentConfigReader.get(),
  ]);

  const topTierOneJobs = jobs.filter((job) => job.tier === 1).slice(0, 5);
  const totalDailyQuota = agentConfig.quotas.reduce(
    (sum, quota) => sum + quota.count,
    0,
  );
  const snapshotDate = formatBrDate(snapshot.asOf);

  const officialBreakdown = [
    {
      label: 'Total oficial',
      value: snapshot.total,
      valueClass: 'text-cyan-300',
    },
    {
      label: 'Nível 1',
      value: snapshot.byTier[1],
      valueClass: 'text-emerald-300',
    },
    {
      label: 'Nível 2',
      value: snapshot.byTier[2],
      valueClass: 'text-cyan-200',
    },
    {
      label: 'Nível 3',
      value: snapshot.byTier[3],
      valueClass: 'text-amber-300',
    },
    {
      label: 'Nível 4',
      value: snapshot.byTier[4],
      valueClass: 'text-rose-300',
    },
    {
      label: 'Em andamento',
      value: snapshot.byStatus.em_andamento,
      valueClass: 'text-amber-200',
    },
    {
      label: 'Aplicadas',
      value: snapshot.byStatus.aplicada,
      valueClass: 'text-emerald-200',
    },
  ];

  return (
    <div className="space-y-10">
      {/* 1. Hero */}
      <section
        aria-labelledby="hero-title"
        className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-br from-slate-900 via-slate-900/95 to-cyan-950/35 px-6 py-10 shadow-lg sm:px-10 sm:py-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl"
        />

        <div className="relative max-w-3xl space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="cyan">Sync Híbrido · Planilha Mestre</Badge>
            <Badge variant="emerald">Automação Diária 22h30 BRT</Badge>
            <Badge variant="slate">Snapshot {snapshotDate}</Badge>
          </div>

          <div className="space-y-3">
            <h1
              id="hero-title"
              className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]"
            >
              Agente de Vagas ATS — José Guilherme Barroso
            </h1>
            <p className="text-base leading-relaxed text-slate-300 sm:text-lg">
              Painel sincronizado diretamente com a{' '}
              <span className="font-medium text-cyan-200">
                Planilha Mestre no Google Sheets
              </span>{' '}
              e atualizado pela rotina híbrida diária (22h–22h30 BRT). Reúne o
              ranking de compatibilidade ATS, currículos otimizados em PT-BR e
              EN, cotas diárias e rastreamento de candidaturas em um único
              lugar.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/vagas"
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-sm transition-colors hover:bg-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            >
              <span>Ver todas as vagas</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>

            <Link
              href="/ranking"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-cyan-500/50 hover:bg-slate-800 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            >
              <span>Ver ranking ATS</span>
            </Link>

            <Link
              href="/lotes"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-800/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            >
              <span>Ver lotes diários</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Banner de totais oficiais da planilha vs catálogo */}
      <OfficialTotalsBanner snapshot={snapshot} catalogCount={stats.total} />

      {/* 3. Indicadores do catálogo + bloco compacto da planilha oficial */}
      <section aria-labelledby="metrics-heading" className="space-y-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="metrics-heading"
              className="text-xl font-semibold tracking-tight text-slate-100"
            >
              Visão geral do catálogo sincronizado
            </h2>
            <p className="text-sm text-slate-400">
              Estatísticas calculadas a partir das vagas sincronizadas
              diretamente da Planilha Mestre.
            </p>
          </div>
          <Badge variant="slate" className="w-fit">
            {stats.total} vagas indexadas no site
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Total detalhado"
            value={stats.total}
            helper={`Catálogo completo · ${snapshot.total} na planilha oficial`}
            accent="cyan"
          />
          <StatCard
            label="Nível 1 — Altíssima"
            value={stats.byTier[1]}
            helper={`Prioridade máxima · ${snapshot.byTier[1]} na planilha`}
            accent="emerald"
          />
          <StatCard
            label="Brasil · TI"
            value={stats.byCategory.BR_TI}
            helper="Vagas nacionais de tecnologia"
            accent="cyan"
          />
          <StatCard
            label="Brasil · Não-TI"
            value={stats.byCategory.BR_NAO_TI}
            helper="Operações, gestão, dados e atendimento"
            accent="amber"
          />
          <StatCard
            label="Global · USD"
            value={stats.byCategory.GLOBAL_USD}
            helper="Remoto internacional em dólar"
            accent="violet"
          />
          <StatCard
            label="Aplicadas"
            value={stats.byStatus.aplicada}
            helper={`${stats.byStatus.em_andamento} em andamento no catálogo`}
            accent="emerald"
          />
        </div>

        {/* Bloco compacto com totais oficiais da planilha */}
        <div
          aria-label={`Totais oficiais da planilha em ${snapshotDate}`}
          className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-4 sm:p-5"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-cyan-400"
              />
              <h3 className="text-xs font-semibold tracking-wider text-slate-300 uppercase">
                Totais oficiais da planilha ({snapshotDate})
              </h3>
            </div>
            <span className="text-xs text-slate-400">
              BR TI: {snapshot.byCategory.BR_TI} · BR Não-TI:{' '}
              {snapshot.byCategory.BR_NAO_TI} · Global USD:{' '}
              {snapshot.byCategory.GLOBAL_USD}
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {officialBreakdown.map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2.5"
              >
                <dt className="text-[11px] font-medium text-slate-400">
                  {item.label}
                </dt>
                <dd
                  className={`mt-1 text-xl font-bold tabular-nums ${item.valueClass}`}
                >
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 4. Agenda das 22h, Cotas Diárias e Critérios configurados */}
      <section aria-labelledby="config-heading" className="space-y-4">
        <div>
          <h2
            id="config-heading"
            className="text-xl font-semibold tracking-tight text-slate-100"
          >
            Agenda, cotas diárias e critérios
          </h2>
          <p className="text-sm text-slate-400">
            Parâmetros operacionais configurados para a rotina automatizada de
            curadoria e atualização da planilha.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader>
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/15 text-cyan-300"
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
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                </span>
                <CardTitle>Agenda diária</CardTitle>
              </div>
              <CardDescription>
                Execução recorrente para busca, auditoria ATS e entrega.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border border-cyan-500/20 bg-cyan-950/20 p-3.5">
                <p className="text-sm font-medium leading-relaxed text-cyan-100">
                  {agentConfig.schedule}
                </p>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/50 px-3.5 py-2.5 text-sm">
                <span className="text-slate-400">Meta diária consolidada</span>
                <span className="font-semibold tabular-nums text-emerald-300">
                  {totalDailyQuota} vagas/dia
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>Cotas diárias por categoria</CardTitle>
                <Badge variant="emerald">{totalDailyQuota} vagas por ciclo</Badge>
              </div>
              <CardDescription>
                Distribuição obrigatória entre vagas nacionais de TI, nacionais
                não-TI e remotas globais em dólar.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {agentConfig.quotas.map((quota) => (
                  <div
                    key={quota.category}
                    className="flex flex-col justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-4"
                  >
                    <div className="space-y-2">
                      <CategoryBadge category={quota.category} />
                      <p className="text-3xl font-bold tracking-tight tabular-nums text-slate-50">
                        {quota.count}
                        <span className="ml-1 text-xs font-normal text-slate-400">
                          /dia
                        </span>
                      </p>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-400">
                      {quota.rule}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Critérios de filtragem configurados</CardTitle>
            <CardDescription>
              Regras de localidade, regime, experiência e idiomas usadas para
              qualificar cada vaga antes da inclusão na planilha.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {agentConfig.criteria.map((criterion) => (
                <div
                  key={criterion.label}
                  className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-3.5"
                >
                  <dt className="text-xs font-medium tracking-wide text-cyan-300/90 uppercase">
                    {criterion.label}
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-slate-200">
                    {criterion.value}
                  </dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </section>

      {/* 5. Regras Permanentes da Auditoria ATS */}
      <section aria-labelledby="rules-heading">
        <Card className="border-amber-500/20 bg-gradient-to-br from-slate-900/90 to-amber-950/15">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/15 text-amber-300"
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
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </span>
                <CardTitle id="rules-heading">
                  Regras Permanentes da Auditoria ATS
                </CardTitle>
              </div>
              <Badge variant="amber">{agentConfig.rules.length} regras</Badge>
            </div>
            <CardDescription>
              Diretrizes inegociáveis aplicadas em toda geração de currículo,
              classificação e atualização da planilha.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {agentConfig.rules.map((rule, index) => (
                <li
                  key={rule}
                  className="flex items-start gap-3 rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-amber-500/35 bg-amber-500/15 font-mono text-xs font-semibold tabular-nums text-amber-300">
                    {index + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-slate-200">
                    {rule}
                  </p>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </section>

      {/* 6. Capacidades vs Limitações */}
      <section
        aria-labelledby="capabilities-heading"
        className="grid grid-cols-1 gap-4 lg:grid-cols-2"
      >
        <Card className="border-emerald-500/25 bg-emerald-950/10">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle
                id="capabilities-heading"
                className="text-emerald-200"
              >
                O que o agente consegue fazer
              </CardTitle>
              <Badge variant="emerald">
                {agentConfig.capabilities.length}
              </Badge>
            </div>
            <CardDescription>
              Etapas automatizadas diretamente na rotina diária de prospecção e
              preparação de currículos.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2.5">
              {agentConfig.capabilities.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-lg border border-emerald-500/15 bg-slate-950/50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-200"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-rose-500/25 bg-rose-950/10">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-rose-200">
                Limitações no LinkedIn e Drive
              </CardTitle>
              <Badge variant="rose">{agentConfig.limitations.length}</Badge>
            </div>
            <CardDescription>
              Ações que ainda dependem de confirmação ou execução manual por
              segurança e restrições das plataformas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2.5">
              {agentConfig.limitations.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-lg border border-rose-500/15 bg-slate-950/50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-200"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                  >
                    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                    <path d="M12 9v4" />
                    <path d="M12 17h.01" />
                  </svg>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>

      {/* 7. Prioridade imediata — Top 5 Nível 1 */}
      <section aria-labelledby="top-tier1-heading" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="top-tier1-heading"
                className="text-xl font-semibold tracking-tight text-slate-100"
              >
                Prioridade imediata — Top 5 Nível 1
              </h2>
              <Badge variant="emerald">Altíssima aderência</Badge>
            </div>
            <p className="mt-1 text-sm text-slate-400">
              As cinco primeiras vagas de maior compatibilidade ATS ordenadas
              pelo ranking geral.
            </p>
          </div>

          <Link
            href="/ranking"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-cyan-300 transition-colors hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/70"
          >
            <span>Ver ranking completo</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {topTierOneJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </section>
    </div>
  );
}
