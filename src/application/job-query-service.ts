import type {
  Job,
  JobCategory,
  JobStats,
} from '@/domain/job';
import type { JobFilter, JobReader } from '@/domain/ports';

export interface JobBatchGroup {
  batchDate: string;
  jobs: Job[];
  countsByCategory: Record<JobCategory, number>;
}

function emptyStats(): JobStats {
  return {
    total: 0,
    byTier: { 1: 0, 2: 0, 3: 0, 4: 0 },
    byCategory: { BR_TI: 0, BR_NAO_TI: 0, GLOBAL_USD: 0 },
    byStatus: {
      nao_aplicada: 0,
      em_andamento: 0,
      aplicada: 0,
      entrevista: 0,
      oferta: 0,
      encerrada: 0,
    },
  };
}

export class JobQueryService {
  constructor(private readonly reader: JobReader) {}

  async list(filters: readonly JobFilter[] = []): Promise<Job[]> {
    const all = await this.reader.getAll();
    return all
      .filter((job) => filters.every((filter) => filter.matches(job)))
      .sort((a, b) => a.rank - b.rank);
  }

  async getById(id: string): Promise<Job | null> {
    return this.reader.getById(id);
  }

  async stats(): Promise<JobStats> {
    const all = await this.reader.getAll();
    const result = emptyStats();
    result.total = all.length;

    for (const job of all) {
      result.byTier[job.tier] += 1;
      result.byCategory[job.category] += 1;
      result.byStatus[job.status] += 1;
    }

    return result;
  }

  async groupByBatch(): Promise<JobBatchGroup[]> {
    const all = await this.reader.getAll();
    const map = new Map<string, Job[]>();

    for (const job of all) {
      const list = map.get(job.batchDate) ?? [];
      list.push(job);
      map.set(job.batchDate, list);
    }

    return [...map.entries()]
      .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
      .map(([batchDate, batchJobs]) => {
        const sorted = [...batchJobs].sort((a, b) => a.rank - b.rank);
        const countsByCategory: Record<JobCategory, number> = {
          BR_TI: 0,
          BR_NAO_TI: 0,
          GLOBAL_USD: 0,
        };
        for (const job of sorted) {
          countsByCategory[job.category] += 1;
        }
        return { batchDate, jobs: sorted, countsByCategory };
      });
  }
}
