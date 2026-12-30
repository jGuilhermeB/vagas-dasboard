import clsx from 'clsx';

export type StatAccent = 'emerald' | 'cyan' | 'amber' | 'rose' | 'violet' | 'slate';

export interface StatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  accent?: StatAccent;
  className?: string;
}

const DOT_CLASSES: Record<StatAccent, string> = {
  emerald: 'bg-emerald-500',
  cyan: 'bg-sky-400',
  amber: 'bg-amber-400',
  rose: 'bg-rose-400',
  violet: 'bg-indigo-400',
  slate: 'bg-zinc-500',
};

export function StatCard({
  label,
  value,
  helper,
  accent = 'slate',
  className,
}: StatCardProps) {
  return (
    <div
      className={clsx(
        'rounded-lg border border-zinc-800 bg-zinc-900/60 p-4',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className={clsx('h-1.5 w-1.5 shrink-0 rounded-full', DOT_CLASSES[accent])}
        />
        <p className="text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
          {label}
        </p>
      </div>
      <p className="mt-2 font-mono text-2xl font-semibold tracking-tight tabular-nums text-zinc-50">
        {value}
      </p>
      {helper ? <p className="mt-1 text-xs text-zinc-500">{helper}</p> : null}
    </div>
  );
}
