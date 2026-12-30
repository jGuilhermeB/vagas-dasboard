import { agentConfig } from '@/data/agent-config';
import { jobs } from '@/data/jobs';
import { profile } from '@/data/profile';
import { sheetSnapshot } from '@/data/sheet-snapshot';
import {
  CategoryFilter,
  createDefaultFilterRegistry,
  createFiltersFromSearchParams as buildFiltersFromSearchParams,
  FilterRegistry,
  LocaleFilter,
  StatusFilter,
  TextSearchFilter,
  TierFilter,
  type SearchParamsInput,
} from '@/application/filters';
import { JobQueryService, type JobBatchGroup } from '@/application/job-query-service';
import { EnResumeGenerator, PtResumeGenerator } from '@/application/resume-generators';
import { ResumeService } from '@/application/resume-service';
import { deduplicateSkills, sanitizeSummaryEnding } from '@/application/resume-skills';
import {
  InMemoryAgentConfigRepository,
  InMemoryJobRepository,
  InMemoryProfileRepository,
  InMemorySheetSnapshotRepository,
} from '@/infrastructure/repositories';

const jobReader = new InMemoryJobRepository(jobs);
const profileReader = new InMemoryProfileRepository(profile);
const agentConfigReader = new InMemoryAgentConfigRepository(agentConfig);
const sheetSnapshotReader = new InMemorySheetSnapshotRepository(sheetSnapshot);

const filterRegistry = createDefaultFilterRegistry();
const jobQueryService = new JobQueryService(jobReader);
const resumeService = new ResumeService(profileReader, [
  new PtResumeGenerator(),
  new EnResumeGenerator(),
]);

function createFiltersFromSearchParams(
  params: SearchParamsInput,
  registry: FilterRegistry = filterRegistry,
) {
  return buildFiltersFromSearchParams(params, registry);
}

export const container = {
  jobQueryService,
  resumeService,
  profileReader,
  agentConfigReader,
  sheetSnapshotReader,
  filterRegistry,
  createFiltersFromSearchParams,
};

export {
  CategoryFilter,
  TierFilter,
  TextSearchFilter,
  LocaleFilter,
  StatusFilter,
  FilterRegistry,
  createDefaultFilterRegistry,
  createFiltersFromSearchParams,
  JobQueryService,
  ResumeService,
  PtResumeGenerator,
  EnResumeGenerator,
  deduplicateSkills,
  sanitizeSummaryEnding,
  type JobBatchGroup,
  type SearchParamsInput,
};
