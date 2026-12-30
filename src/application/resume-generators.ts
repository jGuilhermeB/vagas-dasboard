import type { Job, ResumeLocale } from '@/domain/job';
import type { ResumeDocument, ResumeGenerator } from '@/domain/ports';
import type { Experience, LanguageSkill, Profile } from '@/domain/profile';
import {
  deduplicateSkills,
  isForbiddenAtsLabel,
  sanitizeSummaryEnding,
} from './resume-skills';

const PT_ENGLISH_B1 = 'Inglês — B1 (Intermediário)';
const EN_ENGLISH_B1 = 'English — B1 (Intermediate)';
const DEFAULT_LOCATION = 'Fortaleza, CE — Brasil';

interface LocaleCopy {
  locale: ResumeLocale;
  englishLabel: string;
  headings: {
    objective: string;
    summary: string;
    skills: string;
    experience: string;
    education: string;
    languages: string;
  };
  defaultObjective(job: Job): string;
  defaultSummary(profile: Profile, job: Job): string;
  keywordSentence(keywords: readonly string[], job: Job): string;
  closingSentence: string;
  formatLanguage(language: LanguageSkill): string;
}

const PT_COPY: LocaleCopy = {
  locale: 'pt-BR',
  englishLabel: PT_ENGLISH_B1,
  headings: {
    objective: 'OBJETIVO',
    summary: 'RESUMO PROFISSIONAL',
    skills: 'COMPETÊNCIAS E FERRAMENTAS',
    experience: 'EXPERIÊNCIA RELEVANTE',
    education: 'FORMAÇÃO E CERTIFICAÇÕES',
    languages: 'IDIOMAS',
  },
  defaultObjective: (job) => `${job.title} — ${job.company} (100% Remoto)`,
  defaultSummary: (profile, job) =>
    `${sanitizeSummaryEnding(profile.summary)} Experiência prática adaptável aos desafios de ${job.title} na ${job.company}, com rotina organizada em ambiente remoto.`,
  keywordSentence: (keywords) =>
    `Vivência e prática aplicada em ${keywords.join(', ')}.`,
  closingSentence:
    'Atuação pautada por comunicação clara, aprendizado ágil e execução consistente em equipe.',
  formatLanguage: (lang) => `${lang.language} — ${lang.level}`,
};

const EN_COPY: LocaleCopy = {
  locale: 'en',
  englishLabel: EN_ENGLISH_B1,
  headings: {
    objective: 'OBJECTIVE',
    summary: 'PROFESSIONAL SUMMARY',
    skills: 'SKILLS & TOOLS',
    experience: 'RELEVANT EXPERIENCE',
    education: 'EDUCATION & CERTIFICATIONS',
    languages: 'LANGUAGES',
  },
  defaultObjective: (job) => `${job.title} — ${job.company} (100% Remote)`,
  defaultSummary: (profile, job) =>
    `${sanitizeSummaryEnding(profile.summary)} Background adaptable to the responsibilities of ${job.title} at ${job.company}, working reliably in remote environments.`,
  keywordSentence: (keywords) =>
    `Hands-on familiarity with ${keywords.join(', ')}.`,
  closingSentence:
    'Committed to clear written communication, fast learning, and consistent execution.',
  formatLanguage: (lang) => {
    const normalizedName = normalizeForMatch(lang.language);
    if (normalizedName === 'portugues' || normalizedName === 'portuguese') {
      return 'Portuguese — Native';
    }
    return `${lang.language} — ${lang.level}`;
  },
};

function normalizeForMatch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function cleanKeywords(keywords: readonly string[]): string[] {
  return deduplicateSkills(
    keywords.map((keyword) => keyword.trim()).filter((keyword) => keyword && !isForbiddenAtsLabel(keyword)),
  );
}

function containsKeyword(text: string, keyword: string): boolean {
  const normalizedText = normalizeForMatch(text);
  const normalizedKeyword = normalizeForMatch(keyword);
  return normalizedKeyword.length > 0 && normalizedText.includes(normalizedKeyword);
}

function isEnglishLanguage(language: string): boolean {
  const normalized = normalizeForMatch(language);
  return normalized.includes('ingles') || normalized.includes('english');
}

function buildLanguages(profile: Profile, copy: LocaleCopy): string[] {
  const lines: string[] = [];
  let hasEnglish = false;

  for (const lang of profile.languages) {
    if (isEnglishLanguage(lang.language)) {
      if (!hasEnglish) {
        lines.push(copy.englishLabel);
        hasEnglish = true;
      }
      continue;
    }

    lines.push(copy.formatLanguage(lang));
  }

  if (!hasEnglish) {
    lines.push(copy.englishLabel);
  }

  return lines;
}

function scoreExperienceRelevance(experience: Experience, job: Job): number {
  const terms = [
    ...cleanKeywords(job.atsKeywords),
    ...job.title.split(/\s+/).filter((word) => word.length >= 4),
  ].map(normalizeForMatch);

  const searchable = normalizeForMatch(
    [experience.role, experience.organization, experience.tags.join(' '), experience.bullets.join(' ')].join(' '),
  );

  let score = 0;
  for (const term of terms) {
    if (term && searchable.includes(term)) {
      score += 1;
    }
  }
  return score;
}

function orderExperiences(experiences: readonly Experience[], job: Job): Experience[] {
  return [...experiences]
    .map((experience, index) => ({
      experience,
      index,
      score: scoreExperienceRelevance(experience, job),
    }))
    .sort((a, b) => (b.score !== a.score ? b.score - a.score : a.index - b.index))
    .map((entry) => entry.experience);
}

function buildHighlights(experiences: readonly Experience[], curatedHighlight?: string): string[] {
  const highlights: string[] = [];

  if (curatedHighlight && curatedHighlight.trim()) {
    highlights.push(sanitizeSummaryEnding(curatedHighlight));
  }

  for (const experience of experiences) {
    const firstBullet = experience.bullets[0]?.trim();
    if (firstBullet && !highlights.includes(firstBullet)) {
      highlights.push(firstBullet);
    }
    if (highlights.length >= 4) {
      break;
    }
  }

  return highlights;
}

function integrateKeywordsIntoSummary(
  baseSummary: string,
  keywords: readonly string[],
  job: Job,
  copy: LocaleCopy,
): string {
  const sanitizedBase = sanitizeSummaryEnding(baseSummary);
  const missingKeywords = keywords.filter((keyword) => !containsKeyword(sanitizedBase, keyword));

  if (missingKeywords.length === 0) {
    return sanitizedBase;
  }

  const wovenKeywords = missingKeywords.slice(0, 6);
  const parts = [
    sanitizedBase,
    copy.keywordSentence(wovenKeywords, job),
    copy.closingSentence,
  ].filter(Boolean);

  return sanitizeSummaryEnding(parts.join(' '));
}

function collectSkills(profile: Profile, keywords: readonly string[]): string[] {
  const profileSkills = profile.skills.flatMap((group) => group.items);
  return deduplicateSkills([...profileSkills, ...keywords]);
}

function formatPlainText(
  profile: Profile,
  objective: string,
  summary: string,
  skills: readonly string[],
  experiences: readonly Experience[],
  languages: readonly string[],
  copy: LocaleCopy,
): string {
  const location = profile.location?.trim() || DEFAULT_LOCATION;
  const headerLines = [profile.name.trim(), location].filter(Boolean);

  const experienceBlock = experiences
    .map((experience) => {
      const meta = [experience.organization, experience.period, experience.location]
        .filter(Boolean)
        .join(' | ');
      const bullets = experience.bullets.map((bullet) => `- ${bullet}`).join('\n');
      return [`${experience.role} — ${meta}`, bullets].filter(Boolean).join('\n');
    })
    .join('\n\n');

  const educationLines = profile.education.map((edu) => {
    const parts = [`${edu.course} — ${edu.institution} (${edu.period})`];
    if (edu.note) {
      parts.push(edu.note);
    }
    return `- ${parts.join(' — ')}`;
  });

  const certificationLines = profile.certifications.map((cert) => {
    const suffix = cert.expires ? `${cert.issued} – ${cert.expires}` : cert.issued;
    return `- ${cert.name} — ${cert.issuer} (${suffix})`;
  });

  const educationAndCerts = [...educationLines, ...certificationLines].join('\n');

  return [
    headerLines.join('\n'),
    `${copy.headings.objective}\n${objective}`,
    `${copy.headings.summary}\n${summary}`,
    `${copy.headings.skills}\n${skills.join(' · ')}`,
    `${copy.headings.experience}\n${experienceBlock}`,
    `${copy.headings.education}\n${educationAndCerts}`,
    `${copy.headings.languages}\n${languages.map((line) => `- ${line}`).join('\n')}`,
  ].join('\n\n');
}

export function buildResumeDocument(
  profile: Profile,
  job: Job,
  copy: LocaleCopy,
): ResumeDocument {
  const keywords = cleanKeywords(job.atsKeywords);
  const isCurated = Boolean(job.curatedResume);

  const objective = (job.curatedResume?.objective ?? copy.defaultObjective(job)).trim();
  const baseSummary = job.curatedResume?.summary ?? copy.defaultSummary(profile, job);
  const summary = integrateKeywordsIntoSummary(baseSummary, keywords, job, copy);
  const skills = collectSkills(profile, keywords);
  const orderedExperiences = orderExperiences(profile.experiences, job);
  const highlights = buildHighlights(orderedExperiences, job.curatedResume?.highlight);
  const languages = buildLanguages(profile, copy);
  const plainText = formatPlainText(
    profile,
    objective,
    summary,
    skills,
    orderedExperiences,
    languages,
    copy,
  );

  return {
    locale: copy.locale,
    objective,
    summary,
    skills,
    highlights,
    plainText,
    source: isCurated ? 'curated' : 'generated',
  };
}

export class PtResumeGenerator implements ResumeGenerator {
  readonly locale: ResumeLocale = 'pt-BR';

  generate(profile: Profile, job: Job): ResumeDocument {
    return buildResumeDocument(profile, job, PT_COPY);
  }
}

export class EnResumeGenerator implements ResumeGenerator {
  readonly locale: ResumeLocale = 'en';

  generate(profile: Profile, job: Job): ResumeDocument {
    return buildResumeDocument(profile, job, EN_COPY);
  }
}
