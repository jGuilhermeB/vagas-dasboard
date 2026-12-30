import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

export type BadgeVariant =
  | 'default'
  | 'emerald'
  | 'cyan'
  | 'amber'
  | 'rose'
  | 'violet'
  | 'slate';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
  children: ReactNode;
}

const DOT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-zinc-400',
  emerald: 'bg-emerald-500',
  cyan: 'bg-sky-400',
  amber: 'bg-amber-400',
  rose: 'bg-rose-400',
  violet: 'bg-indigo-400',
  slate: 'bg-zinc-500',
};

const TEXT_CLASSES: Record<BadgeVariant, string> = {
  default: 'text-zinc-200 border-zinc-700 bg-zinc-800/80',
  emerald: 'text-zinc-200 border-zinc-800 bg-zinc-900',
  cyan: 'text-zinc-200 border-zinc-800 bg-zinc-900',
  amber: 'text-zinc-200 border-zinc-800 bg-zinc-900',
  rose: 'text-zinc-200 border-zinc-800 bg-zinc-900',
  violet: 'text-zinc-200 border-zinc-800 bg-zinc-900',
  slate: 'text-zinc-400 border-zinc-800 bg-zinc-950',
};

export function Badge({
  variant = 'default',
  dot,
  className,
  children,
  ...props
}: BadgeProps) {
  const showDot =
    dot ?? (variant !== 'default' && variant !== 'slate');

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap',
        TEXT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {showDot ? (
        <span
          aria-hidden="true"
          className={clsx('h-1.5 w-1.5 shrink-0 rounded-full', DOT_CLASSES[variant])}
        />
      ) : null}
      {children}
    </span>
  );
}
