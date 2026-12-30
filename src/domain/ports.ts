import type { AgentConfig } from './agent';
import type { Job, ResumeLocale, SheetSnapshot } from './job';
import type { Profile } from './profile';

export interface JobReader {
  getAll(): Promise<Job[]>;
  getById(id: string): Promise<Job | null>;
}

export interface ProfileReader {
  get(): Promise<Profile>;
}

export interface AgentConfigReader {
  get(): Promise<AgentConfig>;
}

export interface SheetSnapshotReader {
  get(): Promise<SheetSnapshot>;
}

export interface JobFilter {
  readonly key: string;
  matches(job: Job): boolean;
}

export interface ResumeDocument {
  locale: ResumeLocale;
  objective: string;
  summary: string;
  skills: string[];
  highlights: string[];
  plainText: string;
  source: 'curated' | 'generated';
}

export interface ResumeGenerator {
  readonly locale: ResumeLocale;
  generate(profile: Profile, job: Job): ResumeDocument;
}
