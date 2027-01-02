export type JobCategory = 'BR_TI' | 'BR_NAO_TI' | 'GLOBAL_USD';

export type ChanceTier = 1 | 2 | 3 | 4;

export type ResumeLocale = 'pt-BR' | 'en';

export type ApplicationStatus =
  | 'nao_aplicada'
  | 'em_andamento'
  | 'aplicada'
  | 'entrevista'
  | 'oferta'
  | 'encerrada';

export interface CuratedResume {
  objective: string;
  summary: string;
  highlight?: string;
}

export interface Job {
  id: string;
  rank: number;
  title: string;
  company: string;
  category: JobCategory;
  tier: ChanceTier;
  tierEstimated?: boolean;
  chanceLabel?: string;
  regime: string;
  compensation: string;
  experience: string;
  fit: string;
  url?: string;
  resumeDocxUrl?: string;
  source?: string;
  deadline?: string;
  notes?: string;
  atsKeywords: string[];
  locale: ResumeLocale;
  status: ApplicationStatus;
  batchDate: string;
  curatedResume?: CuratedResume;
}

export interface JobStats {
  total: number;
  byTier: Record<ChanceTier, number>;
  byCategory: Record<JobCategory, number>;
  byStatus: Record<ApplicationStatus, number>;
}

export interface SheetSnapshot {
  asOf: string;
  lastSyncedAt?: string;
  total: number;
  byTier: Record<ChanceTier, number>;
  byCategory: Record<JobCategory, number>;
  byStatus: Record<ApplicationStatus, number>;
  sheetUrl: string;
  resumesFolderUrl: string;
}
