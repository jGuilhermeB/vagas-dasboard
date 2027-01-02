import type { Job } from '@/domain/job';
import syncedJobsJson from './synced-sheet-jobs.json';

export const jobs: Job[] = [...(syncedJobsJson as Job[])].sort(
  (a, b) => a.rank - b.rank,
);
