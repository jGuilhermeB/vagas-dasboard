import { describe, expect, it } from 'vitest';
import { agentConfig } from '@/data/agent-config';
import { jobs } from '@/data/jobs';
import { profile } from '@/data/profile';
import { sheetSnapshot } from '@/data/sheet-snapshot';

describe('Repository datasets integrity', () => {
  it('contains exactly 113 jobs with unique IDs and unique ranks', () => {
    expect(jobs).toHaveLength(113);

    const uniqueIds = new Set(jobs.map((job) => job.id));
    expect(uniqueIds.size).toBe(jobs.length);

    const uniqueRanks = new Set(jobs.map((job) => job.rank));
    expect(uniqueRanks.size).toBe(jobs.length);
  });

  it('marks rank 1 job as aplicada', () => {
    const rank1 = jobs.find((job) => job.rank === 1);
    expect(rank1).toBeDefined();
    expect(rank1?.status).toBe('aplicada');
  });

  it('matches the sheet snapshot total of 146', () => {
    expect(sheetSnapshot.total).toBe(146);
  });

  it('does not leak conversation/transcript meta references in product data', () => {
    const serialized = JSON.stringify({ jobs, profile, agentConfig });
    expect(serialized).not.toMatch(/Conversa Gemini/i);
    expect(serialized).not.toMatch(/transcri[çc][ãa]o/i);
    expect(serialized).not.toMatch(/\bTurno\s+\d+/i);
  });
});
