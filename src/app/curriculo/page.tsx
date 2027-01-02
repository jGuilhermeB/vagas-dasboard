import type { Metadata } from 'next';
import clsx from 'clsx';
import { container } from '@/container';
import type { ResumeDocumentLink } from '@/domain/profile';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { ExperienceList } from '@/components/profile/ExperienceList';

export const metadata: Metadata = {
  title: {
    absolute: 'Currículo & Perfil — Agente de Vagas ATS',
  },
  description:
    'Perfil profissional, experiências, formação acadêmica, certificações, idiomas, competências, documentos oficiais no Google Drive e regras de redação dos currículos ATS.',
};

interface DocumentKindMeta {
  typeLabel: string;
  description: string;
  badgeVariant: BadgeVariant;
  cardClass: string;
  iconClass: string;
}

const DOCUMENT_KIND_META: Record<ResumeDocumentLink['kind'], DocumentKindMeta> =
  {
    sheet: {
      typeLabel: 'Planilha Google',
      description: 'Controle oficial consolidado de vagas, status e aderência.',
      badgeVariant: 'emerald',
      cardClass:
        'border-emerald-500/30 bg-emerald-950/15 hover:border-emerald-400/55',
      iconClass: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
    },
    docx: {
      typeLabel: 'Modelo DOCX',
      description: 'Arquivo editável otimizado para leitura limpa em ATS.',
      badgeVariant: 'cyan',
      cardClass: 'border-cyan-500/30 bg-cyan-950/15 hover:border-cyan-400/55',
      iconClass: 'border-cyan-500/35 bg-cyan-500/15 text-cyan-300',
    },
    pdf: {
      typeLabel: 'Documento PDF',
      description: 'Versão de leitura rápida para visualização e conferência.',
      badgeVariant: 'rose',
      cardClass: 'border-rose-500/30 bg-rose-950/15 hover:border-rose-400/55',
      iconClass: 'border-rose-500/35 bg-rose-500/15 text-rose-300',
    },
    folder: {
      typeLabel: 'Pasta do Drive',
      description: 'Pasta Currículos reunindo os arquivos .docx gerados e vinculados.',
      badgeVariant: 'amber',
      cardClass:
        'border-amber-500/30 bg-amber-950/15 hover:border-amber-400/55',
      iconClass: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
    },
  };

function DocumentIcon({ kind }: { kind: ResumeDocumentLink['kind'] }) {
  if (kind === 'sheet') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
      >
        <path d="M12 3v18" />
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <path d="M3 9h18" />
        <path d="M3 15h18" />
      </svg>
    );
  }

  if (kind === 'folder') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
      >
        <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
      </svg>
    );
  }

  if (kind === 'pdf') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
      >
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
        <polyline points="14 2 14 8 20 8" />
        <path d="M9 15h6" />
        <path d="M9 11h2" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" x2="8" y1="13" y2="13" />
      <line x1="16" x2="8" y1="17" y2="17" />
      <line x1="10" x2="8" y1="9" y2="9" />
    </svg>
  );
}

function isEnglishB1(language: string, level: string): boolean {
  const normalizedLang = language.toLowerCase();
  const normalizedLevel = level.toLowerCase();
  return (
    (normalizedLang.includes('inglês') || normalizedLang.includes('ingles')) &&
    normalizedLevel.includes('b1')
  );
}

function isIso27001(name: string): boolean {
  return name.includes('27001');
}

export default async function CurriculoPage() {
  const [profile, agentConfig, snapshot] = await Promise.all([
    container.profileReader.get(),
    container.agentConfigReader.get(),
    container.sheetSnapshotReader.get(),
  ]);

  return (
    <div className="space-y-10">
      {/* Cabeçalho do perfil */}
      <header className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-slate-900 via-slate-900/90 to-cyan-950/30 p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="cyan">Perfil profissional</Badge>
          <Badge variant="slate">{profile.location}</Badge>
          <Badge variant="emerald">
            {snapshot.total} vagas acompanhadas na planilha
          </Badge>
        </div>

        <div className="mt-4 space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            {profile.name}
          </h1>
          <p className="text-base font-medium text-cyan-300 sm:text-lg">
            {profile.headline}
          </p>
        </div>

        <p className="mt-4 max-w-4xl text-sm leading-relaxed text-slate-300 sm:text-base">
          {profile.summary}
        </p>
      </header>

      {/* Documentos oficiais no Google Drive */}
      <section aria-labelledby="drive-docs-title" className="space-y-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="drive-docs-title"
              className="text-xl font-bold tracking-tight text-slate-100 sm:text-2xl"
            >
              Documentos oficiais no Google Drive
            </h2>
            <Badge variant="amber">{snapshot.total} arquivos .docx</Badge>
          </div>
          <p className="max-w-3xl text-sm text-slate-400">
            Atalhos diretos para os modelos base em português e inglês, a
            planilha oficial de acompanhamento e a pasta{' '}
            <strong className="font-medium text-slate-200">Currículos</strong>{' '}
            com os {snapshot.total} arquivos <code className="font-mono text-xs text-cyan-300">.docx</code>{' '}
            personalizados pelo agente.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {profile.documents.map((doc) => {
            const meta = DOCUMENT_KIND_META[doc.kind];
            return (
              <a
                key={`${doc.kind}-${doc.url}`}
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                className={clsx(
                  'group flex h-full items-start gap-4 rounded-xl border p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/70',
                  meta.cardClass,
                )}
              >
                <span
                  className={clsx(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border',
                    meta.iconClass,
                  )}
                >
                  <DocumentIcon kind={doc.kind} />
                </span>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={meta.badgeVariant}>{meta.typeLabel}</Badge>
                    <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                      {doc.kind}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-100 group-hover:text-white sm:text-base">
                    {doc.label}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-400">
                    {meta.description}
                  </p>
                </div>

                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-slate-100"
                >
                  <path d="M15 3h6v6" />
                  <path d="M10 14 21 3" />
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                </svg>
              </a>
            );
          })}
        </div>
      </section>

      {/* Experiências profissionais */}
      <section aria-labelledby="experiencias-title" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="experiencias-title"
            className="text-xl font-bold tracking-tight text-slate-100 sm:text-2xl"
          >
            Experiências profissionais
          </h2>
          <span className="text-xs text-slate-400 tabular-nums">
            {profile.experiences.length}{' '}
            {profile.experiences.length === 1
              ? 'registro comprovado'
              : 'registros comprovados'}
          </span>
        </div>

        <ExperienceList experiences={profile.experiences} />
      </section>

      {/* Formação acadêmica & Certificações */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <section aria-labelledby="formacao-title" className="space-y-4">
          <h2
            id="formacao-title"
            className="text-xl font-bold tracking-tight text-slate-100 sm:text-2xl"
          >
            Formação acadêmica
          </h2>

          <div className="space-y-4">
            {profile.education.map((edu) => {
              const isUniasselviNote =
                Boolean(edu.note) &&
                edu.institution.toLowerCase().includes('uniasselvi');

              return (
                <Card key={`${edu.institution}-${edu.course}`}>
                  <CardHeader>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <CardTitle>{edu.course}</CardTitle>
                      <Badge variant="slate" className="self-start tabular-nums">
                        {edu.period}
                      </Badge>
                    </div>
                    <CardDescription className="font-medium text-cyan-300">
                      {edu.institution}
                    </CardDescription>
                  </CardHeader>

                  {edu.note ? (
                    <CardContent>
                      <div
                        role="note"
                        className={clsx(
                          'rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed',
                          isUniasselviNote
                            ? 'border-amber-500/35 bg-amber-950/25 text-amber-100'
                            : 'border-slate-700/80 bg-slate-800/50 text-slate-300',
                        )}
                      >
                        <strong
                          className={clsx(
                            'font-semibold',
                            isUniasselviNote
                              ? 'text-amber-300'
                              : 'text-slate-200',
                          )}
                        >
                          {isUniasselviNote
                            ? 'Atenção — divergência de data na UNIASSELVI: '
                            : 'Observação: '}
                        </strong>
                        {edu.note}
                      </div>
                    </CardContent>
                  ) : null}
                </Card>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="certificacoes-title" className="space-y-4">
          <h2
            id="certificacoes-title"
            className="text-xl font-bold tracking-tight text-slate-100 sm:text-2xl"
          >
            Certificações
          </h2>

          <div className="space-y-4">
            {profile.certifications.map((cert) => {
              const highlighted = isIso27001(cert.name);
              return (
                <Card
                  key={`${cert.name}-${cert.issued}`}
                  className={clsx(
                    highlighted &&
                      'border-emerald-500/40 bg-emerald-950/15 shadow-emerald-950/30',
                  )}
                >
                  <CardHeader>
                    <div className="flex flex-wrap items-center gap-2">
                      {highlighted ? (
                        <Badge variant="emerald">Destaque ATS</Badge>
                      ) : null}
                      <Badge variant="slate" className="tabular-nums">
                        Emissão: {cert.issued}
                      </Badge>
                      {cert.expires ? (
                        <Badge
                          variant={highlighted ? 'cyan' : 'slate'}
                          className="tabular-nums"
                        >
                          Validade: {cert.expires}
                        </Badge>
                      ) : null}
                    </div>
                    <CardTitle
                      className={clsx(highlighted && 'text-emerald-100')}
                    >
                      {cert.name}
                    </CardTitle>
                    <CardDescription className="font-medium text-slate-300">
                      {cert.issuer}
                    </CardDescription>
                  </CardHeader>

                  {(cert.credentialId || cert.url) ? (
                    <CardContent className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/70 pt-3">
                      {cert.credentialId ? (
                        <p className="text-xs text-slate-400">
                          Credencial:{' '}
                          <code className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-[11px] text-slate-200">
                            {cert.credentialId}
                          </code>
                        </p>
                      ) : (
                        <span />
                      )}

                      {cert.url ? (
                        <a
                          href={cert.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 transition-colors hover:text-cyan-200"
                        >
                          <span>Verificar credencial</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      ) : null}
                    </CardContent>
                  ) : null}
                </Card>
              );
            })}
          </div>
        </section>
      </div>

      {/* Idiomas & Competências */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <section aria-labelledby="idiomas-title" className="space-y-4">
          <h2
            id="idiomas-title"
            className="text-xl font-bold tracking-tight text-slate-100 sm:text-2xl"
          >
            Idiomas
          </h2>

          <div className="space-y-3">
            {profile.languages.map((lang) => {
              const highlightB1 = isEnglishB1(lang.language, lang.level);
              return (
                <Card
                  key={lang.language}
                  className={clsx(
                    highlightB1 && 'border-amber-500/40 bg-amber-950/20',
                  )}
                >
                  <CardContent className="flex flex-col gap-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-100">
                        {lang.language}
                      </span>
                      <Badge variant={highlightB1 ? 'amber' : 'slate'}>
                        {lang.level}
                      </Badge>
                    </div>
                    {highlightB1 ? (
                      <p className="text-xs leading-relaxed text-amber-100/85">
                        Parâmetro usado pelo agente para filtrar vagas globais e
                        calibrar o ranking realista nos Turnos 9 e 10.
                      </p>
                    ) : null}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="competencias-title"
          className="space-y-4 lg:col-span-2"
        >
          <h2
            id="competencias-title"
            className="text-xl font-bold tracking-tight text-slate-100 sm:text-2xl"
          >
            Competências agrupadas
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {profile.skills.map((group) => (
              <Card key={group.category}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm uppercase tracking-wide text-cyan-300">
                    {group.category}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="rounded-md border border-slate-700/75 bg-slate-800/70 px-2.5 py-1 text-xs font-medium text-slate-200"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>

      {/* Regras de redação dos currículos */}
      <section aria-labelledby="regras-title" className="space-y-4">
        <Card className="border-violet-500/30 bg-violet-950/15">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="violet">Diretrizes do Agente</Badge>
              <Badge variant="slate" className="tabular-nums">
                {agentConfig.rules.length} regras
              </Badge>
            </div>
            <CardTitle className="text-xl font-bold text-slate-100 sm:text-2xl">
              <span id="regras-title">Regras de redação dos currículos</span>
            </CardTitle>
            <CardDescription className="text-slate-300">
              Restrições aplicadas pelo agente na geração dos currículos ATS
              para garantir fidelidade ao histórico real e aderência aos filtros
              automáticos de recrutamento.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="space-y-2.5">
              {agentConfig.rules.map((rule, index) => (
                <li
                  key={rule}
                  className="flex items-start gap-3 rounded-lg border border-slate-800/90 bg-slate-900/75 px-4 py-3 text-sm leading-relaxed text-slate-200"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-violet-500/40 bg-violet-500/15 font-mono text-[11px] font-semibold tabular-nums text-violet-300">
                    {index + 1}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
