import type { ResumeDocument } from '@/domain/ports';
import { Badge } from '@/components/ui/Badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { CopyButton } from '@/components/ui/CopyButton';
import { KeywordChips } from '@/components/jobs/KeywordChips';

export interface ResumeViewProps {
  resume: ResumeDocument;
  atsKeywords: string[];
  jobTitle: string;
}

export function ResumeView({ resume, atsKeywords, jobTitle }: ResumeViewProps) {
  const isCurated = resume.source === 'curated';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card className="bg-zinc-900/50">
          <CardHeader className="border-b border-zinc-800 pb-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={isCurated ? 'emerald' : 'slate'}>
                  {isCurated ? 'Curado' : 'Gerado'}
                </Badge>
                <Badge variant="default" className="font-mono">
                  {resume.locale}
                </Badge>
              </div>
              <CardTitle className="text-base">
                Currículo adaptado — {jobTitle}
              </CardTitle>
              <CardDescription>
                Documento limpo de 1 página pronto para cópia e exportação.
              </CardDescription>
            </div>
            <CopyButton
              text={resume.plainText}
              label="Copiar currículo"
              copiedLabel="Copiado"
              className="shrink-0 self-start"
            />
          </CardHeader>

          <CardContent className="space-y-6 pt-5">
            <section className="space-y-1.5">
              <h4 className="font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Objetivo
              </h4>
              <p className="text-sm leading-relaxed text-zinc-100">
                {resume.objective}
              </p>
            </section>

            <section className="space-y-1.5 border-t border-zinc-800/80 pt-5">
              <h4 className="font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Resumo profissional
              </h4>
              <p className="text-sm leading-relaxed text-zinc-300">
                {resume.summary}
              </p>
            </section>

            {resume.skills.length > 0 ? (
              <section className="space-y-2.5 border-t border-zinc-800/80 pt-5">
                <h4 className="font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Competências e ferramentas
                </h4>
                <ul className="flex flex-wrap gap-1.5">
                  {resume.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-xs text-zinc-300"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {resume.highlights.length > 0 ? (
              <section className="space-y-2 border-t border-zinc-800/80 pt-5">
                <h4 className="font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Destaques
                </h4>
                <ul className="list-disc space-y-1.5 pl-5 text-sm text-zinc-300 marker:text-zinc-600">
                  {resume.highlights.map((highlight) => (
                    <li key={highlight} className="leading-relaxed">
                      {highlight}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section className="space-y-3 border-t border-zinc-800/80 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Texto completo
                </h4>
                <CopyButton
                  text={resume.plainText}
                  label="Copiar texto"
                  copiedLabel="Copiado"
                />
              </div>
              <pre className="max-h-[34rem] overflow-auto whitespace-pre-wrap rounded-md border border-zinc-800 bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-200">
                {resume.plainText}
              </pre>
            </section>
          </CardContent>
        </Card>
      </div>

      <aside className="lg:col-span-1">
        <Card className="bg-zinc-900/50 lg:sticky lg:top-20">
          <CardHeader className="border-b border-zinc-800 pb-3">
            <CardTitle>Palavras-chave mapeadas</CardTitle>
            <CardDescription>
              Já incorporadas ao resumo e às competências acima — não entram
              como seção separada no currículo.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <KeywordChips keywords={atsKeywords} />
            <p className="border-t border-zinc-800/80 pt-3 text-xs leading-relaxed text-zinc-500">
              Manter os termos distribuídos no contexto real preserva a leitura
              humana e evita filtros automáticos de repetição.
            </p>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}
