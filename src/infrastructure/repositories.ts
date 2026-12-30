import type { AgentConfig } from '@/domain/agent';
import type { Job, SheetSnapshot } from '@/domain/job';
import type {
  AgentConfigReader,
  JobReader,
  ProfileReader,
  SheetSnapshotReader,
} from '@/domain/ports';
import type { Profile } from '@/domain/profile';

export class InMemoryJobRepository implements JobReader {
  private readonly items: readonly Job[];

  constructor(jobs: readonly Job[]) {
    this.items = [...jobs];
  }

  async getAll(): Promise<Job[]> {
    return [...this.items];
  }

  async getById(id: string): Promise<Job | null> {
    return this.items.find((job) => job.id === id) ?? null;
  }
}

export class InMemoryProfileRepository implements ProfileReader {
  private readonly profile: Profile;

  constructor(profile: Profile) {
    this.profile = profile;
  }

  async get(): Promise<Profile> {
    return this.profile;
  }
}

export class InMemoryAgentConfigRepository implements AgentConfigReader {
  private readonly config: AgentConfig;

  constructor(config: AgentConfig) {
    this.config = config;
  }

  async get(): Promise<AgentConfig> {
    return this.config;
  }
}

export class InMemorySheetSnapshotRepository implements SheetSnapshotReader {
  private readonly snapshot: SheetSnapshot;

  constructor(snapshot: SheetSnapshot) {
    this.snapshot = snapshot;
  }

  async get(): Promise<SheetSnapshot> {
    return this.snapshot;
  }
}
