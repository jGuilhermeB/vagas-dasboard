import Link from 'next/link';
import type { Job } from '@/domain/job';
import { formatBrDate } from '@/lib/date';
import { CategoryBadge } from './CategoryBadge';
import { StatusBadge } from './StatusBadge';
import { TierBadge } from './TierBadge';

export interface JobTableProps {
  jobs: Job[];
  emptyMessage?: string;
}

export function JobTable({
  jobs,
  emptyMessage = 'Nenhuma vaga encontrada com os filtros atuais.',
}: JobTableProps) {
  if (jobs.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-zinc-800 bg-zinc-900/40 px-6 py-10 text-center">
        <p className="text-sm text-zinc-400">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-900/40">
      <table className="min-w-full border-collapse text-left text-sm">
        <thead className="border-b border-zinc-800 bg-zinc-900/90 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          <tr>
            <th scope="col" className="w-14 px-3.5 py-2.5 text-right">
              #
            </th>
            <th scope="col" className="min-w-[240px] px-3.5 py-2.5">
              Vaga / Empresa
            </th>
            <th scope="col" className="whitespace-nowrap px-3.5 py-2.5">
              Categoria
            </th>
            <th scope="col" className="whitespace-nowrap px-3.5 py-2.5">
              Prioridade
            </th>
            <th scope="col" className="min-w-[140px] px-3.5 py-2.5">
              Remuneração
            </th>
            <th scope="col" className="whitespace-nowrap px-3.5 py-2.5">
              Status
            </th>
            <th scope="col" className="whitespace-nowrap px-3.5 py-2.5">
              Prazo
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/80">
          {jobs.map((job) => (
            <tr
              key={job.id}
              className="transition-colors hover:bg-zinc-900"
            >
              <td className="whitespace-nowrap px-3.5 py-3 text-right font-mono text-xs tabular-nums text-zinc-500">
                #{String(job.rank).padStart(2, '0')}
              </td>
              <td className="px-3.5 py-3">
                <Link
                  href={`/vagas/${job.id}`}
                  className="group block rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400"
                >
                  <span className="block text-sm font-medium text-zinc-100 group-hover:underline">
                    {job.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-zinc-400">
                    {job.company} · {job.regime}
                  </span>
                </Link>
              </td>
              <td className="whitespace-nowrap px-3.5 py-3">
                <CategoryBadge category={job.category} />
              </td>
              <td className="whitespace-nowrap px-3.5 py-3">
                <TierBadge tier={job.tier} estimated={job.tierEstimated} />
              </td>
              <td className="px-3.5 py-3 font-mono text-xs tabular-nums text-zinc-300">
                {job.compensation}
              </td>
              <td className="whitespace-nowrap px-3.5 py-3">
                <StatusBadge status={job.status} />
              </td>
              <td className="whitespace-nowrap px-3.5 py-3 font-mono text-xs tabular-nums">
                {job.deadline ? (
                  <span className="text-amber-400">
                    {formatBrDate(job.deadline)}
                  </span>
                ) : (
                  <span className="text-zinc-600">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
