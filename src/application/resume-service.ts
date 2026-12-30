import type { Job, ResumeLocale } from '@/domain/job';
import type { ProfileReader, ResumeDocument, ResumeGenerator } from '@/domain/ports';
import { deduplicateSkills, sanitizeSummaryEnding } from './resume-skills';

export class ResumeService {
  private readonly generators = new Map<ResumeLocale, ResumeGenerator>();

  constructor(
    private readonly profileReader: ProfileReader,
    generators: readonly ResumeGenerator[],
  ) {
    for (const generator of generators) {
      this.generators.set(generator.locale, generator);
    }
  }

  async forJob(job: Job): Promise<ResumeDocument> {
    const generator = this.generators.get(job.locale);
    if (!generator) {
      throw new Error(`No ResumeGenerator registered for locale "${job.locale}".`);
    }

    const profile = await this.profileReader.get();
    const generated = generator.generate(profile, job);

    const curated = job.curatedResume;
    const alreadyAppliedCurated = Boolean(curated && generated.source === 'curated');
    const summary = sanitizeSummaryEnding(
      curated && !alreadyAppliedCurated ? curated.summary : generated.summary,
    );
    const objective = (
      curated && !alreadyAppliedCurated ? curated.objective : generated.objective
    ).trim();
    const sanitizedHighlight = curated?.highlight
      ? sanitizeSummaryEnding(curated.highlight)
      : null;
    const mergedHighlights = sanitizedHighlight
      ? [
          sanitizedHighlight,
          ...generated.highlights.filter((item) => item !== sanitizedHighlight),
        ]
      : generated.highlights;

    return {
      ...generated,
      locale: job.locale,
      objective,
      summary,
      skills: deduplicateSkills([...generated.skills, ...job.atsKeywords]),
      highlights: mergedHighlights,
      source: curated ? 'curated' : 'generated',
    };
  }
}
