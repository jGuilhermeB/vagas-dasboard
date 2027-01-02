import { describe, expect, it } from 'vitest';
import { container } from '@/container';
import { agentConfig } from '@/data/agent-config';
import { jobs } from '@/data/jobs';
import { profile } from '@/data/profile';
import { sheetSnapshot } from '@/data/sheet-snapshot';
import type { ApplicationStatus, ChanceTier, JobCategory } from '@/domain/job';

const FORBIDDEN_ATS_REGEX = /palavras[- ]?chave\s+ats|ats\s+keywords|job\s+ats\s+keywords/i;
const FORBIDDEN_TRAILING_FOCUS_REGEX = /(?:foco\s+em|focus\s+on)\b[^.!?\n]*[.!?]?\s*$/i;
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_REGEX = /\+55\s*85|\(85\)\s*9/;

describe('Repository datasets integrity', () => {
  it('contains at least 240 jobs matching sheetSnapshot total with unique IDs and contiguous ranks', () => {
    expect(jobs.length).toBeGreaterThanOrEqual(240);
    expect(jobs).toHaveLength(sheetSnapshot.total);

    const uniqueIds = new Set(jobs.map((job) => job.id));
    expect(uniqueIds.size).toBe(jobs.length);

    const ranks = jobs.map((job) => job.rank);
    expect(ranks).toEqual(Array.from({ length: jobs.length }, (_, idx) => idx + 1));
  });

  it('has 1:1 parity across byTier, byCategory, and byStatus with sheetSnapshot', () => {
    const byTier: Record<ChanceTier, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
    const byCategory: Record<JobCategory, number> = {
      BR_TI: 0,
      BR_NAO_TI: 0,
      GLOBAL_USD: 0,
    };
    const byStatus: Record<ApplicationStatus, number> = {
      nao_aplicada: 0,
      em_andamento: 0,
      aplicada: 0,
      entrevista: 0,
      oferta: 0,
      encerrada: 0,
    };

    for (const job of jobs) {
      byTier[job.tier] += 1;
      byCategory[job.category] += 1;
      byStatus[job.status] += 1;
    }

    expect(byTier).toEqual(sheetSnapshot.byTier);
    expect(byCategory).toEqual(sheetSnapshot.byCategory);
    expect(byStatus).toEqual(sheetSnapshot.byStatus);
  });

  it('marks rank 1 job as aplicada', () => {
    const rank1 = jobs.find((job) => job.rank === 1);
    expect(rank1).toBeDefined();
    expect(rank1?.status).toBe('aplicada');
  });

  it('does not leak chat meta references or personal email/phone PII in product data', () => {
    const serialized = JSON.stringify({ jobs, profile, agentConfig });
    expect(serialized).not.toMatch(/Conversa Gemini/i);
    expect(serialized).not.toMatch(
      /transcri[çc][ãa]o\s+(?:da\s+conversa|do\s+chat|completa|integral|gemini)/i,
    );
    expect(serialized).not.toMatch(/\bTurno\s+\d+/i);
    expect(serialized).not.toMatch(EMAIL_REGEX);
    expect(serialized).not.toMatch(PHONE_REGEX);
  });

  it('generates valid ATS-compliant resumes with English B1 and no PII for every job', async () => {
    for (const job of jobs) {
      const doc = await container.resumeService.forJob(job);
      expect(doc.plainText).not.toMatch(FORBIDDEN_ATS_REGEX);
      expect(doc.summary).not.toMatch(FORBIDDEN_ATS_REGEX);
      expect(doc.objective).not.toMatch(FORBIDDEN_ATS_REGEX);
      expect(doc.skills.join(' ')).not.toMatch(FORBIDDEN_ATS_REGEX);
      expect(doc.summary).not.toMatch(FORBIDDEN_TRAILING_FOCUS_REGEX);
      expect(doc.plainText).toMatch(/\bB1\b/i);
      expect(doc.plainText).not.toContain('@');
      expect(doc.plainText).not.toMatch(PHONE_REGEX);
    }
  });
});
