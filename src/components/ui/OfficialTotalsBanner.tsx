import type { SheetSnapshot } from '@/domain/job';
import { formatBrDate } from '@/lib/date';

export interface OfficialTotalsBannerProps {
  snapshot: SheetSnapshot;
  catalogCount: number;
}

export function OfficialTotalsBanner({
  snapshot,
  catalogCount,
}: OfficialTotalsBannerProps) {
  const dataFormatada = formatBrDate(snapshot.asOf);
  const isSynced = catalogCount === snapshot.total;

  return (
    <div
      role="status"
      aria-label="Sincronização da base"
      className="flex flex-col gap-3 rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex flex-wrap items-center gap-2 text-zinc-400">
        {isSynced ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-emerald-400"
            />
            100% sincronizada
          </span>
        ) : null}
        <p>
          Base sincronizada em{' '}
          <span className="font-mono text-zinc-200">{dataFormatada}</span>
          <span className="mx-2 text-zinc-700">·</span>
          <span className="font-mono font-semibold tabular-nums text-zinc-100">
            {snapshot.total}
          </span>{' '}
          vagas na planilha mestre
          <span className="mx-2 text-zinc-700">·</span>
          <span className="font-mono font-semibold tabular-nums text-zinc-100">
            {catalogCount}
          </span>{' '}
          catalogadas localmente
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
        <a
          href={snapshot.sheetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-zinc-200 transition-colors hover:text-white"
        >
          Abrir Planilha ↗
        </a>
        <span className="text-zinc-700" aria-hidden="true">
          |
        </span>
        <a
          href={snapshot.resumesFolderUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-zinc-400 transition-colors hover:text-zinc-100"
        >
          Drive (.docx) ↗
        </a>
      </div>
    </div>
  );
}
