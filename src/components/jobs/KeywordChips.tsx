import clsx from 'clsx';

export interface KeywordChipsProps {
  keywords: string[];
  title?: string;
  subtitle?: string;
  emptyMessage?: string;
  className?: string;
}

export function KeywordChips({
  keywords,
  title,
  subtitle,
  emptyMessage = 'Nenhuma palavra-chave registrada para esta vaga.',
  className,
}: KeywordChipsProps) {
  return (
    <div className={clsx('flex flex-col gap-3', className)}>
      {title || subtitle ? (
        <div className="space-y-1">
          {title ? (
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
              {title}
            </h4>
          ) : null}
          {subtitle ? (
            <p className="text-xs leading-relaxed text-zinc-400">{subtitle}</p>
          ) : null}
        </div>
      ) : null}

      {keywords.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5" aria-label={title ?? 'Palavras-chave'}>
          {keywords.map((keyword) => (
            <li
              key={keyword}
              className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-xs text-zinc-300"
            >
              {keyword}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-zinc-500">{emptyMessage}</p>
      )}
    </div>
  );
}
