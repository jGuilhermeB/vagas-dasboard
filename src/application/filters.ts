import type {
  ApplicationStatus,
  ChanceTier,
  Job,
  JobCategory,
  ResumeLocale,
} from '@/domain/job';
import type { JobFilter } from '@/domain/ports';

export type SearchParamsInput = Record<string, string | string[] | undefined>;
export type FilterFactory = (value: string) => JobFilter | null;

const VALID_CATEGORIES = new Set<JobCategory>(['BR_TI', 'BR_NAO_TI', 'GLOBAL_USD']);
const VALID_TIERS = new Set<ChanceTier>([1, 2, 3, 4]);
const VALID_STATUSES = new Set<ApplicationStatus>([
  'nao_aplicada',
  'em_andamento',
  'aplicada',
  'entrevista',
  'oferta',
  'encerrada',
]);

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export class CategoryFilter implements JobFilter {
  readonly key = 'categoria';

  constructor(private readonly category: JobCategory) {}

  matches(job: Job): boolean {
    return job.category === this.category;
  }
}

export class TierFilter implements JobFilter {
  readonly key = 'nivel';

  constructor(private readonly tier: ChanceTier) {}

  matches(job: Job): boolean {
    return job.tier === this.tier;
  }
}

export class LocaleFilter implements JobFilter {
  readonly key = 'idioma';

  constructor(private readonly locale: ResumeLocale) {}

  matches(job: Job): boolean {
    return job.locale === this.locale;
  }
}

export class StatusFilter implements JobFilter {
  readonly key = 'status';

  constructor(private readonly status: ApplicationStatus) {}

  matches(job: Job): boolean {
    return job.status === this.status;
  }
}

export class TextSearchFilter implements JobFilter {
  readonly key = 'q';
  private readonly term: string;

  constructor(query: string) {
    this.term = normalizeText(query);
  }

  matches(job: Job): boolean {
    if (!this.term) return true;
    const haystack = normalizeText(
      [
        job.title,
        job.company,
        job.fit,
        job.regime,
        job.compensation,
        job.experience,
        job.notes ?? '',
        job.chanceLabel ?? '',
        job.atsKeywords.join(' '),
      ].join(' '),
    );
    return haystack.includes(this.term);
  }
}

export class FilterRegistry {
  private readonly factories = new Map<string, FilterFactory>();

  register(key: string, factory: FilterFactory): this {
    this.factories.set(key, factory);
    return this;
  }

  has(key: string): boolean {
    return this.factories.has(key);
  }

  create(key: string, value: string): JobFilter | null {
    const factory = this.factories.get(key);
    if (!factory) return null;
    const trimmed = value.trim();
    if (!trimmed) return null;
    return factory(trimmed);
  }

  keys(): string[] {
    return [...this.factories.keys()];
  }
}

export function createDefaultFilterRegistry(): FilterRegistry {
  return new FilterRegistry()
    .register('categoria', (value) => {
      const upper = value.toUpperCase() as JobCategory;
      return VALID_CATEGORIES.has(upper) ? new CategoryFilter(upper) : null;
    })
    .register('nivel', (value) => {
      const parsed = Number(value) as ChanceTier;
      return Number.isInteger(parsed) && VALID_TIERS.has(parsed)
        ? new TierFilter(parsed)
        : null;
    })
    .register('idioma', (value) => {
      const normalized = value.toLowerCase();
      if (normalized === 'pt-br' || normalized === 'pt') {
        return new LocaleFilter('pt-BR');
      }
      if (normalized === 'en') {
        return new LocaleFilter('en');
      }
      return null;
    })
    .register('status', (value) => {
      const lower = value.toLowerCase() as ApplicationStatus;
      return VALID_STATUSES.has(lower) ? new StatusFilter(lower) : null;
    })
    .register('q', (value) => {
      return value.trim() ? new TextSearchFilter(value) : null;
    });
}

export function createFiltersFromSearchParams(
  params: SearchParamsInput,
  registry: FilterRegistry = createDefaultFilterRegistry(),
): JobFilter[] {
  const filters: JobFilter[] = [];

  for (const [key, rawValue] of Object.entries(params)) {
    const value = Array.isArray(rawValue) ? rawValue[0] : rawValue;
    if (typeof value !== 'string') continue;
    const filter = registry.create(key, value);
    if (filter) filters.push(filter);
  }

  return filters;
}
