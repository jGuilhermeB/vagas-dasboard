import type { Job } from '@/domain/job';
import { base40 } from './base-40';
import { batch2325 } from './batch-2026-12-23-25';
import { batch2628 } from './batch-2026-12-26-28';

export const jobs: Job[] = [...base40, ...batch2325, ...batch2628].sort(
  (a, b) => a.rank - b.rank,
);
