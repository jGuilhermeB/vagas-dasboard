import type { Experience } from '@/domain/profile';
import { Badge } from '@/components/ui/Badge';

export interface ExperienceListProps {
  experiences: Experience[];
}

export function ExperienceList({ experiences }: ExperienceListProps) {
  if (experiences.length === 0) {
    return (
      <p className="text-sm text-zinc-400">
        Nenhuma experiência profissional cadastrada.
      </p>
    );
  }

  return (
    <ol className="relative space-y-4 border-l border-zinc-800 pl-5 sm:pl-6">
      {experiences.map((exp) => (
        <li key={exp.id} className="relative">
          <span
            aria-hidden="true"
            className="absolute -left-[25px] top-2.5 h-2 w-2 rounded-full bg-zinc-400 ring-4 ring-zinc-950 sm:-left-[29px]"
          />
          <article className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-0.5">
                <h3 className="text-sm font-semibold text-zinc-100">
                  {exp.role}
                </h3>
                <p className="text-xs font-medium text-zinc-300">
                  {exp.organization}
                  {exp.location ? (
                    <span className="font-normal text-zinc-500">
                      {' '}
                      · {exp.location}
                    </span>
                  ) : null}
                </p>
              </div>
              <Badge variant="slate" className="self-start font-mono tabular-nums">
                {exp.period}
              </Badge>
            </div>

            {exp.bullets.length > 0 ? (
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-zinc-300 marker:text-zinc-600">
                {exp.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            ) : null}

            {exp.tags.length > 0 ? (
              <ul
                aria-label={`Competências relacionadas a ${exp.role}`}
                className="mt-4 flex flex-wrap gap-1.5"
              >
                {exp.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[11px] text-zinc-400"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}
          </article>
        </li>
      ))}
    </ol>
  );
}
