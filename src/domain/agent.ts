import type { JobCategory } from './job';

export interface AgentCriterion {
  label: string;
  value: string;
}

export interface AgentQuota {
  category: JobCategory;
  count: number;
  rule: string;
}

export interface AgentConfig {
  schedule: string;
  criteria: AgentCriterion[];
  quotas: AgentQuota[];
  capabilities: string[];
  limitations: string[];
  rules: string[];
}
