import Link from 'next/link';
import type { Job } from '@/domain/job';
import { formatBrDate } from '@/lib/date';
import { Badge } from '@/components/ui/Badge';
import { CategoryBadge } from './CategoryBadge';
import { StatusBadge } from './StatusBadge';
import { TierBadge } from './TierBadge';

export interface JobCardProps {
  job: Job;
}

export function JobCard({ job }: JobCardProps) {
  return (
    <Link
      href={`/vagas/${job.id}`}
      className="group flex h-full flex-col justify-between gap-4 rounded-lg border border-zinc-800 bg-zinc-900/60 p-4 transition-colors hover:border-zinc-600 hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-medium tabular-nums text-zinc-500">
                #{String(job.rank).padStart(2, '0')}
              </span>
              <span className="truncate text-xs font-medium text-zinc-400">
                {job.company}
              </span>
            </div>
            <h3 className="text-sm font-semibold leading-snug text-zinc-100 group-hover:text-white">
              {job.title}
            </h3>
          </div>
          <Badge variant="slate" className="shrink-0 font-mono uppercase">
            {job.locale === 'en' ? 'EN' : 'PT'}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <TierBadge tier={job.tier} estimated={job.tierEstimated} />
          <CategoryBadge category={job.category} />
          {job.status !== 'nao_aplicada' ? <StatusBadge status={job.status} /> : null}
        </div>

        <p className="line-clamp-2 text-xs leading-relaxed text-zinc-400">
          {job.fit}
        </p>
      </div>

      <dl className="grid grid-cols-1 gap-2 border-t border-zinc-800/80 pt-3 text-xs sm:grid-cols-2">
        <div>
          <dt className="text-[11px] text-zinc-500">Regime</dt>
          <dd className="mt-0.5 truncate text-zinc-200">{job.regime}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-zinc-500">Remuneração</dt>
          <dd className="mt-0.5 font-mono text-[11px] text-zinc-200">
            {job.compensation}
          </dd>
        </div>
        {job.deadline ? (
          <div className="sm:col-span-2">
            <dt className="text-[11px] text-zinc-500">Prazo</dt>
            <dd className="mt-0.5 font-mono text-[11px] font-medium text-amber-400">
              {formatBrDate(job.deadline)}
            </dd>
          </div>
        ) : null}
      </dl>
    </Link>
  );
}
