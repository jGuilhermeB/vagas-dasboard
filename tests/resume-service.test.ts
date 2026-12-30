import { describe, expect, it } from 'vitest';
import { EnResumeGenerator, PtResumeGenerator } from '@/application/resume-generators';
import { ResumeService } from '@/application/resume-service';
import { deduplicateSkills, sanitizeSummaryEnding } from '@/application/resume-skills';
import type { Job } from '@/domain/job';
import type { Profile } from '@/domain/profile';
import { InMemoryProfileRepository } from '@/infrastructure/repositories';

const FORBIDDEN_ATS_REGEX = /palavras[- ]?chave\s+ats|ats\s+keywords|job\s+ats\s+keywords/i;
const FORBIDDEN_TRAILING_FOCUS_REGEX = /(?:foco\s+em|focus\s+on)\b[^.!?\n]*[.!?]?\s*$/i;

const sampleProfile: Profile = {
  name: 'Guilherme Andrade',
  headline: 'Estudante de TI e Suporte Técnico',
  location: 'Fortaleza, CE — Brasil',
  summary:
    'Profissional de tecnologia em formação com experiência em suporte, infraestrutura Linux e automação de rotinas. Foco em vagas remotas.',
  experiences: [
    {
      id: 'exp-1',
      role: 'Estagiário de Infraestrutura e Suporte',
      organization: 'Lab TI',
      period: '2025 – Atual',
      bullets: [
        'Administração básica de Linux (Ubuntu Server, SSH) e documentação de incidentes.',
        'Integração de planilhas Excel (VBA) com APIs REST.',
      ],
      tags: ['Linux', 'SSH', 'Excel', 'APIs'],
    },
  ],
  education: [
    {
      institution: 'UFC',
      course: 'Sistemas e Mídias Digitais',
      period: '2023 – 2027',
    },
  ],
  certifications: [
    {
      name: 'Google IT Support',
      issuer: 'Coursera',
      issued: '2025',
    },
  ],
  skills: [
    {
      category: 'Sistemas e Redes',
      items: ['Linux', 'TCP/IP', 'Excel', 'APIs', 'UI'],
    },
  ],
  languages: [
    { language: 'Português', level: 'Nativo' },
    { language: 'Inglês', level: 'B1' },
  ],
  documents: [],
};

const ptCuratedJob: Job = {
  id: 'pt-curated',
  rank: 1,
  title: 'Analista de Suporte Linux Jr',
  company: 'Nuvem BR',
  category: 'BR_TI',
  tier: 1,
  regime: 'Part-time',
  compensation: 'R$ 2.200',
  experience: 'Júnior',
  fit: 'Infraestrutura Linux e redes.',
  atsKeywords: ['Linux (Ubuntu Server, SSH)', 'TCP/IP / OSI', 'Excel (VBA)', 'REST APIs'],
  locale: 'pt-BR',
  status: 'aplicada',
  batchDate: '2026-12-28',
  curatedResume: {
    objective: 'Analista de Suporte Linux Jr — Nuvem BR',
    summary:
      'Experiência prática em atendimento técnico, servidores Linux e automação de rotinas administrativas. Foco em crescimento rápido em cloud.',
    highlight: 'Redução de chamados repetitivos com documentação e scripts.',
  },
};

const enGeneratedJob: Job = {
  id: 'en-generated',
  rank: 2,
  title: 'Junior Remote Tech Support',
  company: 'GlobalOps',
  category: 'GLOBAL_USD',
  tier: 2,
  regime: 'Part-time (20h/wk)',
  compensation: 'US$ 12/h',
  experience: 'Entry level',
  fit: 'English B1 support role.',
  atsKeywords: ['Linux (Ubuntu Server, SSH)', 'REST APIs', 'Build', 'SQL', 'SQL Server'],
  locale: 'en',
  status: 'nao_aplicada',
  batchDate: '2026-12-28',
};

describe('resume-skills helpers', () => {
  it('deduplicates overlapping skills while keeping more specific items', () => {
    const result = deduplicateSkills([
      'Linux',
      'Linux (Ubuntu Server, SSH)',
      'Excel',
      'Excel (VBA)',
      'APIs',
      'REST APIs',
      'TCP/IP',
      'TCP/IP / OSI',
      'SQL',
      'SQL Server',
      'UI',
      'Build',
      'Java',
      'JavaScript',
      'linux',
      'ATS Keywords',
    ]);

    expect(result).toContain('Linux (Ubuntu Server, SSH)');
    expect(result).not.toContain('Linux');
    expect(result).toContain('Excel (VBA)');
    expect(result).not.toContain('Excel');
    expect(result).toContain('REST APIs');
    expect(result).not.toContain('APIs');
    expect(result).toContain('TCP/IP / OSI');
    expect(result).not.toContain('TCP/IP');
    expect(result).toContain('SQL Server');
    expect(result).not.toContain('SQL');
    expect(result).toContain('UI');
    expect(result).toContain('Build');
    expect(result).toContain('Java');
    expect(result).toContain('JavaScript');
    expect(result).not.toContain('ATS Keywords');
  });

  it('strips trailing "Foco em..." and "Focus on..." clauses', () => {
    expect(
      sanitizeSummaryEnding('Atuação em suporte remoto. Foco em vagas júnior.'),
    ).toBe('Atuação em suporte remoto.');
    expect(
      sanitizeSummaryEnding('Remote IT support background. Focus on Linux systems.'),
    ).toBe('Remote IT support background.');
  });
});

describe('ResumeService', () => {
  const service = new ResumeService(new InMemoryProfileRepository(sampleProfile), [
    new PtResumeGenerator(),
    new EnResumeGenerator(),
  ]);

  it('produces a curated PT-BR resume obeying all Turnos 35-38 rules', async () => {
    const doc = await service.forJob(ptCuratedJob);

    expect(doc.source).toBe('curated');
    expect(doc.locale).toBe('pt-BR');
    expect(doc.objective).toBe('Analista de Suporte Linux Jr — Nuvem BR');
    expect(doc.highlights[0]).toBe('Redução de chamados repetitivos com documentação e scripts.');

    expect(doc.plainText).not.toMatch(FORBIDDEN_ATS_REGEX);
    expect(doc.summary).not.toMatch(FORBIDDEN_ATS_REGEX);
    expect(doc.objective).not.toMatch(FORBIDDEN_ATS_REGEX);
    expect(doc.skills.join(' ')).not.toMatch(FORBIDDEN_ATS_REGEX);

    expect(doc.summary).not.toMatch(FORBIDDEN_TRAILING_FOCUS_REGEX);

    expect(doc.skills).toContain('Linux (Ubuntu Server, SSH)');
    expect(doc.skills).not.toContain('Linux');
    expect(doc.skills).toContain('Excel (VBA)');
    expect(doc.skills).not.toContain('Excel');
    expect(doc.skills).toContain('REST APIs');
    expect(doc.skills).not.toContain('APIs');
    expect(doc.skills).toContain('TCP/IP / OSI');
    expect(doc.skills).not.toContain('TCP/IP');

    expect(doc.plainText).toContain('Inglês — B1 (Intermediário)');
    expect(doc.plainText).toContain('Fortaleza, CE — Brasil');
    expect(doc.plainText).not.toMatch(/@|\+\d{2}\s?\(/);
  });

  it('produces a generated EN resume obeying all Turnos 35-38 rules', async () => {
    const doc = await service.forJob(enGeneratedJob);

    expect(doc.source).toBe('generated');
    expect(doc.locale).toBe('en');

    expect(doc.plainText).not.toMatch(FORBIDDEN_ATS_REGEX);
    expect(doc.summary).not.toMatch(FORBIDDEN_ATS_REGEX);
    expect(doc.objective).not.toMatch(FORBIDDEN_ATS_REGEX);
    expect(doc.skills.join(' ')).not.toMatch(FORBIDDEN_ATS_REGEX);

    expect(doc.summary).not.toMatch(FORBIDDEN_TRAILING_FOCUS_REGEX);

    expect(doc.skills).toContain('Linux (Ubuntu Server, SSH)');
    expect(doc.skills).not.toContain('Linux');
    expect(doc.skills).toContain('REST APIs');
    expect(doc.skills).not.toContain('APIs');
    expect(doc.skills).toContain('UI');
    expect(doc.skills).toContain('Build');

    expect(doc.plainText).toContain('English — B1 (Intermediate)');
    expect(doc.plainText).toContain('Fortaleza, CE — Brasil');
    expect(doc.plainText).toContain('OBJECTIVE');
    expect(doc.plainText).toContain('PROFESSIONAL SUMMARY');
    expect(doc.plainText).toContain('SKILLS & TOOLS');
    expect(doc.plainText).toContain('RELEVANT EXPERIENCE');
    expect(doc.plainText).toContain('EDUCATION & CERTIFICATIONS');
    expect(doc.plainText).toContain('LANGUAGES');
  });
});
