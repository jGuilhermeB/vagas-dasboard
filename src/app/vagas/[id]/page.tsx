import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { container } from '@/container';
import { CategoryBadge } from '@/components/jobs/CategoryBadge';
import { StatusBadge } from '@/components/jobs/StatusBadge';
import { TierBadge } from '@/components/jobs/TierBadge';
import { ResumeView } from '@/components/resume/ResumeView';
import { Badge } from '@/components/ui/Badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';

export interface VagaDetailPageProps {
  params: Promise<{ id: string }>;
}

function formatBrDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (!match) return value;
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

function ExternalLinkIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 shrink-0"
    >
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  );
}

export async function generateStaticParams(): Promise<Array<{ id: string }>> {
  const jobs = await container.jobQueryService.list();
  return jobs.map((job) => ({ id: job.id }));
}

export async function generateMetadata({
  params,
}: VagaDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const job = await container.jobQueryService.getById(id);

  if (!job) {
    return {
      title: {
        absolute: 'Vaga não encontrada — Agente de Vagas ATS',
      },
      description: 'A vaga solicitada não foi localizada no catálogo.',
    };
  }

  return {
    title: {
      absolute: `${job.title} — ${job.company} | Agente de Vagas ATS`,
    },
    description: `Detalhes da vaga #${job.rank} (${job.title} em ${job.company}), análise de compatibilidade e currículo adaptado para ATS.`,
  };
}

export default async function VagaDetailPage({
  params,
}: VagaDetailPageProps) {
  const { id } = await params;

  const [job, snapshot] = await Promise.all([
    container.jobQueryService.getById(id),
    container.sheetSnapshotReader.get(),
  ]);

  if (!job) {
    notFound();
  }

  const resume = await container.resumeService.forJob(job);
  const localeLabel = job.locale === 'en' ? 'Inglês (en)' : 'Português (pt-BR)';
  const formattedDeadline = job.deadline ? formatBrDate(job.deadline) : null;
  const formattedBatchDate = formatBrDate(job.batchDate);

  return (
    <div className="space-y-8">
      <nav aria-label="Navegação estrutural">
        <Link
          href="/vagas"
          className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-cyan-400 transition-colors hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/70"
        >
          <span aria-hidden="true">←</span>
          <span>Voltar para vagas</span>
        </Link>
      </nav>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-cyan-300">
            #{job.rank}
          </span>
          <CategoryBadge category={job.category} />
          <TierBadge tier={job.tier} estimated={job.tierEstimated} />
          <StatusBadge status={job.status} />
          <Badge variant="slate">{localeLabel}</Badge>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
            {job.title}
          </h1>
          <p className="text-base text-slate-300">
            <span className="font-medium text-slate-100">{job.company}</span>
            <span className="mx-2 text-slate-600">·</span>
            <span className="text-slate-400">Lote de {formattedBatchDate}</span>
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Resumo e metadados da vaga</CardTitle>
            <CardDescription>
              Informações consolidadas a partir da análise do Agente de Vagas
              ATS.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5">
                <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Regime e modelo
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-100">
                  {job.regime}
                </dd>
              </div>

              <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5">
                <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Remuneração
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-100">
                  {job.compensation}
                </dd>
              </div>

              <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5">
                <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Experiência exigida
                </dt>
                <dd className="mt-1 text-sm font-medium text-slate-100">
                  {job.experience}
                </dd>
              </div>

              <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5">
                <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Prazo de inscrição
                </dt>
                <dd className="mt-1 text-sm font-medium">
                  {formattedDeadline ? (
                    <span className="text-amber-300">{formattedDeadline}</span>
                  ) : (
                    <span className="text-slate-500">Não informado</span>
                  )}
                </dd>
              </div>

              {job.chanceLabel ? (
                <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5">
                  <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Classificação de chance
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-emerald-300">
                    {job.chanceLabel}
                  </dd>
                </div>
              ) : null}

              {job.source ? (
                <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5">
                  <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Fonte
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-slate-100">
                    {job.source}
                  </dd>
                </div>
              ) : null}
            </dl>

            <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Aderência ao perfil
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                {job.fit}
              </p>
            </div>

            {job.notes ? (
              <div className="rounded-lg border border-amber-500/25 bg-amber-950/15 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  Observações
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-amber-100/90">
                  {job.notes}
                </p>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Links e arquivos</CardTitle>
            <CardDescription>
              Acesse o anúncio original da vaga e o arquivo do currículo gerado.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {job.url ? (
                <a
                  href={job.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-cyan-500/50 bg-cyan-500/20 px-4 py-2.5 text-sm font-semibold text-cyan-100 transition-colors hover:border-cyan-400 hover:bg-cyan-500/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/70"
                >
                  <span>Abrir vaga original</span>
                  <ExternalLinkIcon />
                </a>
              ) : (
                <div className="space-y-2.5 rounded-lg border border-dashed border-slate-700 bg-slate-950/60 p-3.5">
                  <p className="text-xs leading-relaxed text-slate-400">
                    O link individual desta vaga não constou na transcrição da
                    conversa. Consulte o registro completo na planilha oficial.
                  </p>
                  <a
                    href={snapshot.sheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:border-cyan-400/60 hover:bg-cyan-500/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/70"
                  >
                    <span>Abrir planilha oficial</span>
                    <ExternalLinkIcon />
                  </a>
                </div>
              )}
            </div>

            <div className="space-y-2 border-t border-slate-800/80 pt-4">
              {job.resumeDocxUrl ? (
                <a
                  href={job.resumeDocxUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-200 transition-colors hover:border-emerald-400/70 hover:bg-emerald-500/25 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70"
                >
                  <span>Abrir currículo (.docx)</span>
                  <ExternalLinkIcon />
                </a>
              ) : (
                <div className="space-y-2.5 rounded-lg border border-dashed border-slate-700 bg-slate-950/60 p-3.5">
                  <p className="text-xs leading-relaxed text-slate-400">
                    O link direto do arquivo <code>.docx</code> não constou na
                    transcrição. Acesse a pasta de currículos no Google Drive.
                  </p>
                  <a
                    href={snapshot.resumesFolderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/70"
                  >
                    <span>Abrir pasta Currículos</span>
                    <ExternalLinkIcon />
                  </a>
                </div>
              )}
            </div>

            {job.url || job.resumeDocxUrl ? (
              <div className="flex flex-wrap gap-2 border-t border-slate-800/80 pt-4 text-xs">
                {job.url ? (
                  <a
                    href={snapshot.sheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-400 transition-colors hover:text-cyan-300"
                  >
                    <span>Planilha oficial</span>
                    <ExternalLinkIcon />
                  </a>
                ) : null}
                {job.url && job.resumeDocxUrl ? (
                  <span aria-hidden="true" className="text-slate-700">
                    ·
                  </span>
                ) : null}
                {job.resumeDocxUrl ? (
                  <a
                    href={snapshot.resumesFolderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-400 transition-colors hover:text-cyan-300"
                  >
                    <span>Pasta Currículos</span>
                    <ExternalLinkIcon />
                  </a>
                ) : null}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <section aria-label="Currículo adaptado para esta vaga" className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight text-slate-100">
            Currículo otimizado para ATS
          </h2>
          <p className="text-sm text-slate-400">
            Texto pronto para cópia e envio, alinhado às competências e ao
            idioma exigido pela vaga.
          </p>
        </div>

        <ResumeView
          resume={resume}
          atsKeywords={job.atsKeywords}
          jobTitle={job.title}
        />
      </section>
    </div>
  );
}
