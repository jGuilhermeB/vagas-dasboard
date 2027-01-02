import type {
  ApplicationStatus,
  ChanceTier,
  CuratedResume,
  Job,
  JobCategory,
  ResumeLocale,
  SheetSnapshot,
} from '@/domain/job';
import {
  deduplicateSkills,
  isForbiddenAtsLabel,
  sanitizeSummaryEnding,
} from './resume-skills';

export interface ExistingJobSeed {
  id?: string;
  batchDate?: string;
  deadline?: string;
  source?: string;
  highlight?: string;
  tierEstimated?: boolean;
}

const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_PATTERN = /(?:\+?\d{1,3}[\s-]*)?\(?\d{2}\)?[\s-]*9?\s*\d{4}[-\s]*\d{4}/g;
const FORBIDDEN_META_PATTERNS: readonly RegExp[] = [
  /Conversa\s+Gemini/gi,
  /\bTurno\s+\d+\b/gi,
  /transcri[çc][ãa]o\s+(?:da\s+conversa|do\s+chat|completa|integral|gemini)/gi,
  /(?:palavras[- ]?chave\s+ats|job\s+ats\s+keywords|ats\s+keywords)\s*:?/gi,
];

export const HISTORICAL_BATCH_RANGES: ReadonlyArray<{
  minRank: number;
  maxRank: number;
  batchDate: string;
}> = [
  { minRank: 1, maxRank: 57, batchDate: '2026-12-23' },
  { minRank: 58, maxRank: 68, batchDate: '2026-12-24' },
  { minRank: 69, maxRank: 80, batchDate: '2026-12-25' },
  { minRank: 81, maxRank: 94, batchDate: '2026-12-26' },
  { minRank: 95, maxRank: 106, batchDate: '2026-12-27' },
  { minRank: 107, maxRank: 146, batchDate: '2026-12-28' },
  { minRank: 147, maxRank: 186, batchDate: '2026-12-29' },
  { minRank: 187, maxRank: 203, batchDate: '2026-12-30' },
  { minRank: 204, maxRank: 221, batchDate: '2026-12-31' },
  { minRank: 222, maxRank: 240, batchDate: '2027-01-01' },
];

export function parseGsheetsReadAllOutput(
  rawOutput: string,
): Record<string, string[][]> {
  const result: Record<string, string[][]> = {};
  const parts = rawOutput.split(/^--- (.+?) ---\r?\n/m);

  for (let i = 1; i < parts.length; i += 2) {
    const sheetTitle = parts[i]?.trim();
    const jsonBlock = parts[i + 1]?.trim();
    if (!sheetTitle || !jsonBlock) continue;
    result[sheetTitle] = JSON.parse(jsonBlock) as string[][];
  }

  return result;
}

export function extractMarkdownLinkUrl(cell: string): string | undefined {
  const trimmed = (cell ?? '').trim();
  if (!trimmed) return undefined;

  const mdMatch = /\[[^\]]*\]\((https?:\/\/[^\s)]+)\)/i.exec(trimmed);
  if (mdMatch?.[1]) {
    return mdMatch[1].trim();
  }

  const rawMatch = /(https?:\/\/\S+)/i.exec(trimmed);
  if (rawMatch?.[1]) {
    return rawMatch[1].replace(/[),.;]+$/, '').trim();
  }

  return undefined;
}

function normalizeAscii(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function mapSheetCategory(raw: string): JobCategory {
  const normalized = normalizeAscii(raw);
  if (normalized.includes('global') || normalized.includes('usd')) {
    return 'GLOBAL_USD';
  }
  if (normalized.includes('nao-ti') || normalized.includes('nao ti')) {
    return 'BR_NAO_TI';
  }
  return 'BR_TI';
}

export function mapSheetTier(raw: string): {
  tier: ChanceTier;
  chanceLabel: string;
} {
  const normalized = normalizeAscii(raw);
  if (normalized.includes('nivel 1') || normalized.includes('altissima')) {
    return { tier: 1, chanceLabel: 'Altíssima' };
  }
  if (normalized.includes('nivel 2') || /\balta\b/.test(normalized)) {
    return { tier: 2, chanceLabel: 'Alta' };
  }
  if (normalized.includes('nivel 4') || normalized.includes('baixa')) {
    return { tier: 4, chanceLabel: 'Baixa / Desafio' };
  }
  return { tier: 3, chanceLabel: 'Média' };
}

export function mapSheetStatus(raw: string): ApplicationStatus {
  const normalized = normalizeAscii(raw);
  if (normalized === 'aplicada') return 'aplicada';
  if (normalized.includes('andamento')) return 'em_andamento';
  if (normalized.includes('entrevista')) return 'entrevista';
  if (normalized.includes('oferta')) return 'oferta';
  if (normalized.includes('encerrada')) return 'encerrada';
  return 'nao_aplicada';
}

export function scrubPublicText(text: string): string {
  let cleaned = (text ?? '')
    .replace(EMAIL_PATTERN, '')
    .replace(PHONE_PATTERN, '');

  for (const pattern of FORBIDDEN_META_PATTERNS) {
    cleaned = cleaned.replace(pattern, '');
  }

  return cleaned
    .replace(/\|\s*\|/g, '|')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s|·,;:-]+|[\s|·,;-]+$/g, '')
    .trim();
}

const SECTION_STOP_HEADING_REGEX =
  /^(?:EXPERI[ÊE]NCIAS?(?:\s+PROFISSIONA(?:L|IS)|\s+RELEVANTES?)?|RELEVANT\s+EXPERIENCE|WORK\s+EXPERIENCE|PROFESSIONAL\s+EXPERIENCE|EXPERIENCE|COMPET[ÊE]NCIAS(?:\s+E\s+FERRAMENTAS|\s+T[ÉE]CNICAS)?|HABILIDADES(?:\s+E\s+IDIOMAS|\s+T[ÉE]CNICAS)?|CORE\s+SKILLS|SKILLS(?:\s*&\s*TOOLS|\s+AND\s+TOOLS)?|TECHNICAL\s+SKILLS|FORMA[ÇC][ÃA]O(?:\s+E\s+CERTIFICA[ÇC][ÕO]ES|\s+ACAD[ÊE]MICA)?|EDUCATION(?:\s*&\s*CERTIFICATIONS|\s+AND\s+CERTIFICATIONS)?|IDIOMAS|LANGUAGES|PALAVRAS[- ]?CHAVE\s+ATS|JOB\s+ATS\s+KEYWORDS|ATS\s+KEYWORDS)\s*:?/i;

export function parseCuratedResumeFromColL(
  colL: string,
  title: string,
  company: string,
  locale: ResumeLocale,
  existingHighlight?: string,
): CuratedResume | undefined {
  const raw = (colL ?? '').trim();
  if (!raw) return undefined;

  const lines = raw.split(/\r?\n/).map((line) => line.trim());
  const defaultObjective = `${title} — ${company} (${locale === 'en' ? '100% Remote' : '100% Remoto'})`;

  let objective = '';
  let summaryLines: string[] = [];
  let inSummaryBlock = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line) {
      if (inSummaryBlock && summaryLines.length > 0) {
        break;
      }
      continue;
    }

    const inlineObjective =
      /^(?:OBJETIVO(?:\s+PROFISSIONAL)?|OBJECTIVE|TARGET\s+ROLE)\s*:\s*(.+)$/i.exec(
        line,
      );
    if (inlineObjective?.[1] && !objective) {
      objective = inlineObjective[1].trim();
      continue;
    }

    if (
      /^(?:OBJETIVO(?:\s+PROFISSIONAL)?|OBJECTIVE|TARGET\s+ROLE)$/i.test(line) &&
      !objective
    ) {
      const nextNonEmpty = lines.slice(i + 1).find((candidate) => candidate.length > 0);
      if (nextNonEmpty && !SECTION_STOP_HEADING_REGEX.test(nextNonEmpty)) {
        objective = nextNonEmpty;
      }
      continue;
    }

    const inlineSummary =
      /^(?:RESUMO(?:\s+PROFISSIONAL)?|PROFESSIONAL\s+SUMMARY|SUMMARY)\s*:\s*(.+)$/i.exec(
        line,
      );
    if (inlineSummary?.[1]) {
      summaryLines = [inlineSummary[1].trim()];
      inSummaryBlock = true;
      continue;
    }

    if (/^(?:RESUMO(?:\s+PROFISSIONAL)?|PROFESSIONAL\s+SUMMARY|SUMMARY)$/i.test(line)) {
      inSummaryBlock = true;
      continue;
    }

    if (inSummaryBlock) {
      if (SECTION_STOP_HEADING_REGEX.test(line) || /^[•*-]\s+/.test(line)) {
        break;
      }
      summaryLines.push(line);
    }
  }

  const scrubbedObjective =
    scrubPublicText(objective) || scrubPublicText(defaultObjective);
  const scrubbedSummary = sanitizeSummaryEnding(
    scrubPublicText(summaryLines.join(' ')),
  );

  if (!scrubbedSummary) {
    return undefined;
  }

  const curated: CuratedResume = {
    objective: scrubbedObjective,
    summary: scrubbedSummary,
  };

  if (existingHighlight) {
    const cleanHighlight = sanitizeSummaryEnding(scrubPublicText(existingHighlight));
    if (cleanHighlight) {
      curated.highlight = cleanHighlight;
    }
  }

  return curated;
}

export function getFortalezaIsoDate(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Fortaleza',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function resolveBatchDate(
  rank: number,
  notes: string,
  existingBatchDate?: string,
  fallbackIsoDate: string = getFortalezaIsoDate(),
): string {
  for (const range of HISTORICAL_BATCH_RANGES) {
    if (rank >= range.minRank && rank <= range.maxRank) {
      return range.batchDate;
    }
  }

  if (existingBatchDate && /^\d{4}-\d{2}-\d{2}$/.test(existingBatchDate)) {
    return existingBatchDate;
  }

  const activeDateMatch =
    /(?:Coletada|Verificada\s+ativa|Ativa(?:\s+e\s+verificada|\s+na\s+\S+|\s+no\s+\S+)?|Publicada\s+HOJE)[^0-9]{0,25}(\d{2})\/(\d{2})\/(\d{4})/i.exec(
      notes ?? '',
    );
  if (activeDateMatch) {
    const [, dd, mm, yyyy] = activeDateMatch;
    return `${yyyy}-${mm}-${dd}`;
  }

  return fallbackIsoDate;
}

export function extractDeadlineFromNotes(
  notes: string,
  existingDeadline?: string,
): string | undefined {
  const match =
    /(?:inscri[çc][õo]es(?:\s+abertas)?\s+at[ée]|encerram?\s+em|prazo(?:\s+\w+)*\s+at[ée]|aberta\s+at[ée]|;\s*at[ée])\s*(\d{2})\/(\d{2})\/(\d{4})/i.exec(
      notes ?? '',
    );
  if (match) {
    const [, dd, mm, yyyy] = match;
    return `${yyyy}-${mm}-${dd}`;
  }
  if (existingDeadline && /^\d{4}-\d{2}-\d{2}$/.test(existingDeadline)) {
    return existingDeadline;
  }
  return undefined;
}

function slugifySegment(value: string): string {
  return normalizeAscii(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildJobSlugId(
  rank: number,
  company: string,
  title: string,
  existingId?: string,
): string {
  if (existingId && existingId.trim()) {
    return existingId.trim();
  }
  const slug = [slugifySegment(company), slugifySegment(title)]
    .filter(Boolean)
    .join('-')
    .slice(0, 72)
    .replace(/-+$/g, '');
  return `${rank}-${slug || 'vaga'}`;
}

export function parseAtsKeywordsCell(raw: string): string[] {
  const items = (raw ?? '')
    .split(/[,;\n·]+/)
    .map((item) => scrubPublicText(item))
    .filter((item) => item.length > 0 && !isForbiddenAtsLabel(item));
  return deduplicateSkills(items);
}

function formatBrDateFromIso(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function mapSheetRowsToJobs(
  rows: readonly string[][],
  seedsByRank: ReadonlyMap<number, ExistingJobSeed> = new Map(),
  fallbackIsoDate: string = getFortalezaIsoDate(),
): Job[] {
  const jobs: Job[] = [];
  const usedIds = new Set<string>();

  const dataRows =
    rows.length > 0 && normalizeAscii(rows[0]?.[0] ?? '') === 'rank'
      ? rows.slice(1)
      : rows;

  for (const row of dataRows) {
    const rawRank = (row?.[0] ?? '').trim();
    if (!rawRank) continue;
    const rank = Number.parseInt(rawRank, 10);
    if (!Number.isInteger(rank) || rank <= 0) continue;

    const seed = seedsByRank.get(rank);
    const { tier, chanceLabel } = mapSheetTier(row[1] ?? '');
    const category = mapSheetCategory(row[2] ?? '');
    const locale: ResumeLocale = category === 'GLOBAL_USD' ? 'en' : 'pt-BR';
    const title = scrubPublicText(row[3] ?? '') || `Vaga #${rank}`;
    const company = scrubPublicText(row[4] ?? '') || 'Empresa não informada';
    const url = extractMarkdownLinkUrl(row[5] ?? '');
    const regime = scrubPublicText(row[6] ?? '') || '100% remoto';
    const compensation = scrubPublicText(row[7] ?? '') || 'Não informada';
    const experience = scrubPublicText(row[8] ?? '') || 'Entrada / Júnior';
    const fit = scrubPublicText(row[9] ?? '') || 'Compatível com perfil ATS.';
    const atsKeywords = parseAtsKeywordsCell(row[10] ?? '');
    const status = mapSheetStatus(row[12] ?? '');
    const notesRaw = scrubPublicText(row[13] ?? '');
    const resumeDocxUrl = extractMarkdownLinkUrl(row[14] ?? '');

    const batchDate = resolveBatchDate(
      rank,
      notesRaw,
      seed?.batchDate,
      fallbackIsoDate,
    );
    const deadline = extractDeadlineFromNotes(notesRaw, seed?.deadline);
    const curatedResume = parseCuratedResumeFromColL(
      row[11] ?? '',
      title,
      company,
      locale,
      seed?.highlight,
    );

    let id = buildJobSlugId(rank, company, title, seed?.id);
    if (usedIds.has(id)) {
      id = `${rank}-${slugifySegment(company)}-${slugifySegment(title)}`.slice(0, 80);
    }
    usedIds.add(id);

    const source =
      seed?.source && !/\bTurno\s+\d+/i.test(seed.source)
        ? scrubPublicText(seed.source)
        : rank <= 40
          ? `Lote base · ${formatBrDateFromIso(batchDate)}`
          : `Planilha Mestre · ${formatBrDateFromIso(batchDate)}`;

    const job: Job = {
      id,
      rank,
      title,
      company,
      category,
      tier,
      chanceLabel,
      regime,
      compensation,
      experience,
      fit,
      ...(url ? { url } : {}),
      ...(resumeDocxUrl ? { resumeDocxUrl } : {}),
      source,
      ...(deadline ? { deadline } : {}),
      ...(notesRaw ? { notes: notesRaw } : {}),
      atsKeywords,
      locale,
      status,
      batchDate,
      ...(curatedResume ? { curatedResume } : {}),
    };

    jobs.push(job);
  }

  return jobs.sort((a, b) => a.rank - b.rank);
}

export function computeSheetSnapshot(
  jobs: readonly Job[],
  options: {
    asOf?: string;
    lastSyncedAt?: string;
    sheetUrl: string;
    resumesFolderUrl: string;
  },
): SheetSnapshot {
  const byTier: Record<ChanceTier, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const byCategory: Record<JobCategory, number> = {
    BR_TI: 0,
    BR_NAO_TI: 0,
    GLOBAL_USD: 0,
  };
  const byStatus: Record<ApplicationStatus, number> = {
    nao_aplicada: 0,
    em_andamento: 0,
    aplicada: 0,
    entrevista: 0,
    oferta: 0,
    encerrada: 0,
  };

  let latestBatchDate = '';
  for (const job of jobs) {
    byTier[job.tier] += 1;
    byCategory[job.category] += 1;
    byStatus[job.status] += 1;
    if (job.batchDate > latestBatchDate) {
      latestBatchDate = job.batchDate;
    }
  }

  const asOf = options.asOf || latestBatchDate || getFortalezaIsoDate();

  return {
    asOf,
    ...(options.lastSyncedAt ? { lastSyncedAt: options.lastSyncedAt } : {}),
    total: jobs.length,
    byTier,
    byCategory,
    byStatus,
    sheetUrl: options.sheetUrl,
    resumesFolderUrl: options.resumesFolderUrl,
  };
}
