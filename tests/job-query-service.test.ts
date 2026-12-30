import { describe, expect, it } from 'vitest';
import { CategoryFilter, TierFilter } from '@/application/filters';
import { JobQueryService } from '@/application/job-query-service';
import type { Job } from '@/domain/job';
import { InMemoryJobRepository } from '@/infrastructure/repositories';

const fixtures: Job[] = [
  {
    id: 'vaga-3',
    rank: 3,
    title: 'Global Support Specialist',
    company: 'Beta Inc',
    category: 'GLOBAL_USD',
    tier: 2,
    regime: 'Part-time',
    compensation: 'US$ 14/h',
    experience: 'Entry',
    fit: 'Remote customer & tech support.',
    atsKeywords: ['Zendesk', 'SLA'],
    locale: 'en',
    status: 'em_andamento',
    batchDate: '2026-12-27',
  },
  {
    id: 'vaga-1',
    rank: 1,
    title: 'Estágio em Suporte de TI',
    company: 'Alpha Tech',
    category: 'BR_TI',
    tier: 1,
    regime: 'Estágio',
    compensation: 'R$ 1.600',
    experience: 'Estágio',
    fit: 'Linux e redes.',
    atsKeywords: ['Linux', 'SSH'],
    locale: 'pt-BR',
    status: 'aplicada',
    batchDate: '2026-12-28',
  },
  {
    id: 'vaga-2',
    rank: 2,
    title: 'Assistente Administrativo Remoto',
    company: 'Gamma Ltda',
    category: 'BR_NAO_TI',
    tier: 1,
    regime: 'Meio período',
    compensation: 'R$ 1.500',
    experience: 'Entrada',
    fit: 'Planilhas e rotina administrativa.',
    atsKeywords: ['Excel'],
    locale: 'pt-BR',
    status: 'nao_aplicada',
    batchDate: '2026-12-28',
  },
  {
    id: 'vaga-4',
    rank: 4,
    title: 'QA Junior Remote',
    company: 'Delta Labs',
    category: 'BR_TI',
    tier: 3,
    regime: 'Part-time',
    compensation: 'R$ 2.000',
    experience: 'Júnior',
    fit: 'Testes manuais e APIs.',
    atsKeywords: ['REST APIs'],
    locale: 'pt-BR',
    status: 'nao_aplicada',
    batchDate: '2026-12-26',
  },
];

describe('JobQueryService', () => {
  const service = new JobQueryService(new InMemoryJobRepository(fixtures));

  it('lists all jobs sorted ascending by rank', async () => {
    const result = await service.list();
    expect(result.map((job) => job.rank)).toEqual([1, 2, 3, 4]);
  });

  it('applies multiple filters and keeps rank order', async () => {
    const result = await service.list([new CategoryFilter('BR_TI'), new TierFilter(1)]);
    expect(result.map((job) => job.id)).toEqual(['vaga-1']);
  });

  it('finds job by id or returns null', async () => {
    expect((await service.getById('vaga-2'))?.company).toBe('Gamma Ltda');
    expect(await service.getById('inexistente')).toBeNull();
  });

  it('computes stats by tier, category, and status', async () => {
    const stats = await service.stats();
    expect(stats).toEqual({
      total: 4,
      byTier: { 1: 2, 2: 1, 3: 1, 4: 0 },
      byCategory: { BR_TI: 2, BR_NAO_TI: 1, GLOBAL_USD: 1 },
      byStatus: {
        nao_aplicada: 2,
        em_andamento: 1,
        aplicada: 1,
        entrevista: 0,
        oferta: 0,
        encerrada: 0,
      },
    });
  });

  it('groups jobs by batchDate descending with jobs sorted by rank', async () => {
    const groups = await service.groupByBatch();
    expect(groups.map((group) => group.batchDate)).toEqual([
      '2026-12-28',
      '2026-12-27',
      '2026-12-26',
    ]);
    expect(groups[0].jobs.map((job) => job.rank)).toEqual([1, 2]);
    expect(groups[0].countsByCategory).toEqual({
      BR_TI: 1,
      BR_NAO_TI: 1,
      GLOBAL_USD: 0,
    });
    expect(groups[1].countsByCategory).toEqual({
      BR_TI: 0,
      BR_NAO_TI: 0,
      GLOBAL_USD: 1,
    });
  });
});
