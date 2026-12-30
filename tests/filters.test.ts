import { describe, expect, it } from 'vitest';
import {
  CategoryFilter,
  createDefaultFilterRegistry,
  createFiltersFromSearchParams,
  LocaleFilter,
  StatusFilter,
  TextSearchFilter,
  TierFilter,
} from '@/application/filters';
import type { Job } from '@/domain/job';
import type { JobFilter } from '@/domain/ports';

const baseJob: Job = {
  id: 'job-1',
  rank: 1,
  title: 'Analista de Suporte Técnico N1',
  company: 'Acme Cloud',
  category: 'BR_TI',
  tier: 1,
  regime: 'Estágio remoto (30h/sem)',
  compensation: 'R$ 1.800/mês',
  experience: 'Júnior / entrada',
  fit: 'Aderência com Linux, redes TCP/IP e atendimento.',
  source: 'LinkedIn',
  notes: 'Prioridade máxima',
  atsKeywords: ['Linux', 'SSH', 'TCP/IP'],
  locale: 'pt-BR',
  status: 'aplicada',
  batchDate: '2026-12-28',
};

const globalJob: Job = {
  id: 'job-2',
  rank: 2,
  title: 'Junior Tech Sourcer',
  company: 'NorthStar Remote',
  category: 'GLOBAL_USD',
  tier: 2,
  regime: 'Part-time (20h/sem)',
  compensation: 'US$ 12/hora',
  experience: 'Entry level',
  fit: 'Strong match with sourcing and spreadsheet automation.',
  atsKeywords: ['LinkedIn Recruiter', 'Boolean Search', 'Excel'],
  locale: 'en',
  status: 'nao_aplicada',
  batchDate: '2026-12-28',
};

describe('Job filters', () => {
  it('filters by category', () => {
    const filter = new CategoryFilter('BR_TI');
    expect(filter.matches(baseJob)).toBe(true);
    expect(filter.matches(globalJob)).toBe(false);
  });

  it('filters by tier', () => {
    const filter = new TierFilter(2);
    expect(filter.matches(baseJob)).toBe(false);
    expect(filter.matches(globalJob)).toBe(true);
  });

  it('filters by text query case-insensitively and ignoring accents', () => {
    expect(new TextSearchFilter('tecnico').matches(baseJob)).toBe(true);
    expect(new TextSearchFilter('BOOLEAN SEARCH').matches(globalJob)).toBe(true);
    expect(new TextSearchFilter('kubernetes').matches(baseJob)).toBe(false);
  });

  it('filters by locale', () => {
    expect(new LocaleFilter('pt-BR').matches(baseJob)).toBe(true);
    expect(new LocaleFilter('pt-BR').matches(globalJob)).toBe(false);
    expect(new LocaleFilter('en').matches(globalJob)).toBe(true);
  });

  it('filters by status', () => {
    expect(new StatusFilter('aplicada').matches(baseJob)).toBe(true);
    expect(new StatusFilter('aplicada').matches(globalJob)).toBe(false);
  });
});

describe('FilterRegistry (OCP)', () => {
  it('registers the 5 default query keys', () => {
    const registry = createDefaultFilterRegistry();
    expect(registry.keys().sort()).toEqual(['categoria', 'idioma', 'nivel', 'q', 'status']);
  });

  it('supports registering custom filters without modifying factory logic', () => {
    const registry = createDefaultFilterRegistry();

    class BatchDateFilter implements JobFilter {
      readonly key = 'lote';
      constructor(private readonly batchDate: string) {}
      matches(job: Job): boolean {
        return job.batchDate === this.batchDate;
      }
    }

    registry.register('lote', (value) =>
      /^\d{4}-\d{2}-\d{2}$/.test(value) ? new BatchDateFilter(value) : null,
    );

    const filters = createFiltersFromSearchParams(
      { lote: '2026-12-28', categoria: 'BR_TI' },
      registry,
    );

    expect(filters).toHaveLength(2);
    expect(filters.every((filter) => filter.matches(baseJob))).toBe(true);
    expect(filters.every((filter) => filter.matches(globalJob))).toBe(false);
  });
});

describe('createFiltersFromSearchParams', () => {
  it('creates valid filters and ignores invalid or empty values', () => {
    const filters = createFiltersFromSearchParams({
      categoria: 'GLOBAL_USD',
      nivel: '2',
      q: 'sourcer',
      idioma: 'en',
      status: 'nao_aplicada',
      unknown: 'value',
    });

    expect(filters).toHaveLength(5);
    expect(filters.every((filter) => filter.matches(globalJob))).toBe(true);
    expect(filters.every((filter) => filter.matches(baseJob))).toBe(false);
  });

  it('ignores malformed values and handles array params', () => {
    const filters = createFiltersFromSearchParams({
      categoria: 'INVALIDA',
      nivel: '9',
      idioma: ['pt-br', 'en'],
      status: '',
      q: '   ',
    });

    expect(filters).toHaveLength(1);
    expect(filters[0]).toBeInstanceOf(LocaleFilter);
    expect(filters[0].matches(baseJob)).toBe(true);
    expect(filters[0].matches(globalJob)).toBe(false);
  });
});
