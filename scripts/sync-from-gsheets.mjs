import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const DEFAULT_SHEET_ID = '1eOTTEPjVJvbC0fszVqRzRPWdUSMsUqeTby3_xrR3Ozw';
const DEFAULT_SHEET_URL = `https://docs.google.com/spreadsheets/d/${DEFAULT_SHEET_ID}/edit`;
const DEFAULT_RESUMES_FOLDER_URL =
  'https://drive.google.com/drive/folders/1FlBBCcDOTiI4HtRohtC-At-Hd3g-l8vY';
const JOBS_TAB_NAME = '40 Vagas e Currículos ATS';

const SYNCED_JOBS_PATH = path.join(ROOT_DIR, 'src/data/jobs/synced-sheet-jobs.json');
const SNAPSHOT_JSON_PATH = path.join(ROOT_DIR, 'src/data/sheet-snapshot.json');
const LEGACY_JOB_FILES = [
  path.join(ROOT_DIR, 'src/data/jobs/base-40.ts'),
  path.join(ROOT_DIR, 'src/data/jobs/batch-2026-12-23-25.ts'),
  path.join(ROOT_DIR, 'src/data/jobs/batch-2026-12-26-28.ts'),
];

const DAILY_QUOTA = {
  BR_TI: 10,
  BR_NAO_TI: 10,
  GLOBAL_USD: 20,
};

const RETRY_DELAYS_MS = [5000, 12000, 25000, 45000];

const HISTORICAL_BATCH_RANGES = [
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

const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_PATTERN = /(?:\+?\d{1,3}[\s-]*)?\(?\d{2}\)?[\s-]*9?\s*\d{4}[-\s]*\d{4}/g;
const FORBIDDEN_META_PATTERNS = [
  /Conversa\s+Gemini/gi,
  /\bTurno\s+\d+\b/gi,
  /transcri[çc][ãa]o\s+(?:da\s+conversa|do\s+chat|completa|integral|gemini)/gi,
  /(?:palavras[- ]?chave\s+ats|job\s+ats\s+keywords|ats\s+keywords)\s*:?/gi,
];
const FORBIDDEN_ATS_LABEL_PATTERN =
  /^(?:palavras[- ]?chave\s+ats|ats\s+keywords|job\s+ats\s+keywords)(?:\s*:.*)?$/i;
const TRAILING_FOCUS_PATTERN =
  /(?:^|(?<=[.!?;\n])\s*|[\s—–-]+)(?:foco\s+em|focus\s+on)\b[^.!?\n]*[.!?]?\s*$/i;
const SECTION_STOP_HEADING_REGEX =
  /^(?:EXPERI[ÊE]NCIAS?(?:\s+PROFISSIONA(?:L|IS)|\s+RELEVANTES?)?|RELEVANT\s+EXPERIENCE|WORK\s+EXPERIENCE|PROFESSIONAL\s+EXPERIENCE|EXPERIENCE|COMPET[ÊE]NCIAS(?:\s+E\s+FERRAMENTAS|\s+T[ÉE]CNICAS)?|HABILIDADES(?:\s+E\s+IDIOMAS|\s+T[ÉE]CNICAS)?|CORE\s+SKILLS|SKILLS(?:\s*&\s*TOOLS|\s+AND\s+TOOLS)?|TECHNICAL\s+SKILLS|FORMA[ÇC][ÃA]O(?:\s+E\s+CERTIFICA[ÇC][ÕO]ES|\s+ACAD[ÊE]MICA)?|EDUCATION(?:\s*&\s*CERTIFICATIONS|\s+AND\s+CERTIFICATIONS)?|IDIOMAS|LANGUAGES|PALAVRAS[- ]?CHAVE\s+ATS|JOB\s+ATS\s+KEYWORDS|ATS\s+KEYWORDS)\s*:?/i;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeWhitespace(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function normalizeAscii(value) {
  return normalizeWhitespace(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function tokenizeSkill(value) {
  return normalizeAscii(value)
    .split(/[\s,;:()[\]{}/\\|—–-]+/)
    .map((token) => token.replace(/^\.+|\.+$/g, ''))
    .filter(Boolean);
}

function canonicalTokenKey(token) {
  return token === 'apis' ? 'api' : token;
}

function containsTokenSequence(haystack, needle) {
  if (needle.length === 0 || needle.length >= haystack.length) return false;
  for (let start = 0; start <= haystack.length - needle.length; start += 1) {
    let matchesAll = true;
    for (let offset = 0; offset < needle.length; offset += 1) {
      if (canonicalTokenKey(haystack[start + offset]) !== canonicalTokenKey(needle[offset])) {
        matchesAll = false;
        break;
      }
    }
    if (matchesAll) return true;
  }
  return false;
}

function isSkillCoveredBy(candidateTokens, otherTokens) {
  if (candidateTokens.length === 0) return true;
  if (containsTokenSequence(otherTokens, candidateTokens)) return true;
  if (candidateTokens.length === 1 && canonicalTokenKey(candidateTokens[0]) === 'sql') {
    return otherTokens.some((token) => token === 'postgresql' || token === 'mysql' || token === 'sqlite');
  }
  return false;
}

function isForbiddenAtsLabel(value) {
  return FORBIDDEN_ATS_LABEL_PATTERN.test(normalizeWhitespace(value));
}

function deduplicateSkills(skills) {
  const uniqueByExact = [];
  const seenExact = new Set();

  for (const rawSkill of skills) {
    const label = normalizeWhitespace(rawSkill);
    if (!label || isForbiddenAtsLabel(label)) continue;
    const tokens = tokenizeSkill(label);
    if (tokens.length === 0) continue;
    const exactKey = tokens.map(canonicalTokenKey).join(' ');
    if (seenExact.has(exactKey)) continue;
    seenExact.add(exactKey);
    uniqueByExact.push({ label, exactKey, tokens });
  }

  return uniqueByExact
    .filter(
      (entry, index) =>
        !uniqueByExact.some(
          (other, otherIndex) => otherIndex !== index && isSkillCoveredBy(entry.tokens, other.tokens),
        ),
    )
    .map((entry) => entry.label);
}

function sanitizeSummaryEnding(summary) {
  let cleaned = normalizeWhitespace(summary);
  if (!cleaned) return '';
  let previous = '';
  while (cleaned !== previous) {
    previous = cleaned;
    cleaned = cleaned.replace(TRAILING_FOCUS_PATTERN, '').trim();
  }
  cleaned = cleaned.replace(/[,;:—–-]+\s*$/, '').trim();
  if (!cleaned) return '';
  return /[.!?]$/.test(cleaned) ? cleaned : `${cleaned}.`;
}

function scrubPublicText(text) {
  let cleaned = String(text ?? '')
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

function extractMarkdownLinkUrl(cell) {
  const trimmed = String(cell ?? '').trim();
  if (!trimmed) return undefined;
  const mdMatch = /\[[^\]]*\]\((https?:\/\/[^\s)]+)\)/i.exec(trimmed);
  if (mdMatch?.[1]) return mdMatch[1].trim();
  const rawMatch = /(https?:\/\/\S+)/i.exec(trimmed);
  if (rawMatch?.[1]) return rawMatch[1].replace(/[),.;]+$/, '').trim();
  return undefined;
}

function mapSheetCategory(raw) {
  const normalized = normalizeAscii(raw);
  if (normalized.includes('global') || normalized.includes('usd')) return 'GLOBAL_USD';
  if (normalized.includes('nao-ti') || normalized.includes('nao ti')) return 'BR_NAO_TI';
  return 'BR_TI';
}

function mapSheetTier(raw) {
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

function mapSheetStatus(raw) {
  const normalized = normalizeAscii(raw);
  if (normalized === 'aplicada') return 'aplicada';
  if (normalized.includes('andamento')) return 'em_andamento';
  if (normalized.includes('entrevista')) return 'entrevista';
  if (normalized.includes('oferta')) return 'oferta';
  if (normalized.includes('encerrada')) return 'encerrada';
  return 'nao_aplicada';
}

function getFortalezaIsoDate(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Fortaleza',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

function formatBrDateFromIso(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function resolveBatchDate(rank, notes, existingBatchDate, fallbackIsoDate) {
  for (const range of HISTORICAL_BATCH_RANGES) {
    if (rank >= range.minRank && rank <= range.maxRank) return range.batchDate;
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

function extractDeadlineFromNotes(notes, existingDeadline) {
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

function slugifySegment(value) {
  return normalizeAscii(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildJobSlugId(rank, company, title, existingId) {
  if (existingId && existingId.trim()) return existingId.trim();
  const slug = [slugifySegment(company), slugifySegment(title)]
    .filter(Boolean)
    .join('-')
    .slice(0, 72)
    .replace(/-+$/g, '');
  return `${rank}-${slug || 'vaga'}`;
}

function parseAtsKeywordsCell(raw) {
  const items = String(raw ?? '')
    .split(/[,;\n·]+/)
    .map((item) => scrubPublicText(item))
    .filter((item) => item.length > 0 && !isForbiddenAtsLabel(item));
  return deduplicateSkills(items);
}

function parseCuratedResumeFromColL(colL, title, company, locale, existingHighlight) {
  const raw = String(colL ?? '').trim();
  if (!raw) return undefined;

  const lines = raw.split(/\r?\n/).map((line) => line.trim());
  const defaultObjective = `${title} — ${company} (${locale === 'en' ? '100% Remote' : '100% Remoto'})`;

  let objective = '';
  let summaryLines = [];
  let inSummaryBlock = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line) {
      if (inSummaryBlock && summaryLines.length > 0) break;
      continue;
    }

    const inlineObjective =
      /^(?:OBJETIVO(?:\s+PROFISSIONAL)?|OBJECTIVE|TARGET\s+ROLE)\s*:\s*(.+)$/i.exec(line);
    if (inlineObjective?.[1] && !objective) {
      objective = inlineObjective[1].trim();
      continue;
    }

    if (/^(?:OBJETIVO(?:\s+PROFISSIONAL)?|OBJECTIVE|TARGET\s+ROLE)$/i.test(line) && !objective) {
      const nextNonEmpty = lines.slice(i + 1).find((candidate) => candidate.length > 0);
      if (nextNonEmpty && !SECTION_STOP_HEADING_REGEX.test(nextNonEmpty)) {
        objective = nextNonEmpty;
      }
      continue;
    }

    const inlineSummary =
      /^(?:RESUMO(?:\s+PROFISSIONAL)?|PROFESSIONAL\s+SUMMARY|SUMMARY)\s*:\s*(.+)$/i.exec(line);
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
      if (SECTION_STOP_HEADING_REGEX.test(line) || /^[•*-]\s+/.test(line)) break;
      summaryLines.push(line);
    }
  }

  const scrubbedObjective = scrubPublicText(objective) || scrubPublicText(defaultObjective);
  const scrubbedSummary = sanitizeSummaryEnding(scrubPublicText(summaryLines.join(' ')));
  if (!scrubbedSummary) return undefined;

  const curated = {
    objective: scrubbedObjective,
    summary: scrubbedSummary,
  };

  if (existingHighlight) {
    const cleanHighlight = sanitizeSummaryEnding(scrubPublicText(existingHighlight));
    if (cleanHighlight) curated.highlight = cleanHighlight;
  }

  return curated;
}

function parseGsheetsReadAllOutput(rawOutput) {
  const result = {};
  const parts = rawOutput.split(/^--- (.+?) ---\r?\n/m);
  for (let i = 1; i < parts.length; i += 2) {
    const sheetTitle = parts[i]?.trim();
    const jsonBlock = parts[i + 1]?.trim();
    if (!sheetTitle || !jsonBlock) continue;
    result[sheetTitle] = JSON.parse(jsonBlock);
  }
  return result;
}

function extractTsStringField(block, fieldName) {
  const regex = new RegExp(`\\b${fieldName}\\s*:\\s*(?:'((?:\\\\'|[^'])*)'|"((?:\\\\"|[^"])*)")`);
  const match = regex.exec(block);
  if (!match) return undefined;
  const raw = match[1] ?? match[2] ?? '';
  return raw.replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\\\/g, '\\');
}

function loadLegacySeeds() {
  const seeds = new Map();

  for (const filePath of LEGACY_JOB_FILES) {
    if (!existsSync(filePath)) continue;
    const content = readFileSync(filePath, 'utf8');
    const idStarts = [...content.matchAll(/\n  \{\s*\n\s*id:\s*'/g)];

    for (let i = 0; i < idStarts.length; i += 1) {
      const start = idStarts[i].index;
      const end = i + 1 < idStarts.length ? idStarts[i + 1].index : content.length;
      const block = content.slice(start, end);

      const rankMatch = /\brank\s*:\s*(\d+)/.exec(block);
      if (!rankMatch) continue;
      const rank = Number.parseInt(rankMatch[1], 10);
      if (!Number.isInteger(rank) || rank <= 0) continue;

      const id = extractTsStringField(block, 'id');
      const batchDate = extractTsStringField(block, 'batchDate');
      const deadline = extractTsStringField(block, 'deadline');
      const source = extractTsStringField(block, 'source');
      const highlight = extractTsStringField(block, 'highlight');

      seeds.set(rank, {
        ...(id ? { id } : {}),
        ...(batchDate ? { batchDate } : {}),
        ...(deadline ? { deadline } : {}),
        ...(source ? { source } : {}),
        ...(highlight ? { highlight } : {}),
      });
    }
  }

  return seeds;
}

function loadExistingSeeds() {
  const seeds = loadLegacySeeds();

  if (existsSync(SYNCED_JOBS_PATH)) {
    const existingJobs = JSON.parse(readFileSync(SYNCED_JOBS_PATH, 'utf8'));
    for (const job of existingJobs) {
      if (!job || !Number.isInteger(job.rank)) continue;
      const prev = seeds.get(job.rank) ?? {};
      seeds.set(job.rank, {
        ...prev,
        id: prev.id ?? job.id,
        batchDate: job.batchDate ?? prev.batchDate,
        deadline: job.deadline ?? prev.deadline,
        source: job.source ?? prev.source,
        highlight: job.curatedResume?.highlight ?? prev.highlight,
      });
    }
  }

  return seeds;
}

function isRateLimitError(text) {
  return /(?:Error|HTTP)\s+429\b|RATE_LIMIT_EXCEEDED|Quota exceeded|rateLimitExceeded/i.test(text);
}

async function fetchRawFromGsheets(sheetId) {
  const maxAttempts = RETRY_DELAYS_MS.length + 1;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const res = spawnSync(
      'gsheets',
      ['readonly', 'read-all', sheetId, '--markdown-links', '--json'],
      { encoding: 'utf8', maxBuffer: 25 * 1024 * 1024 },
    );

    const combinedOutput = `${res.stdout ?? ''}\n${res.stderr ?? ''}`;
    const trimmedStdout = (res.stdout ?? '').trimStart();
    if (res.status === 0 && trimmedStdout.startsWith('--- ')) {
      return res.stdout;
    }

    if (isRateLimitError(combinedOutput) && attempt < maxAttempts) {
      const delayMs = RETRY_DELAYS_MS[attempt - 1];
      console.error(
        `[sync:sheet] HTTP 429 rate limit (attempt ${attempt}/${maxAttempts}). Retrying in ${delayMs / 1000}s...`,
      );
      await sleep(delayMs);
      continue;
    }

    throw new Error(
      `gsheets readonly read-all failed (status=${res.status}): ${combinedOutput.slice(0, 800)}`,
    );
  }

  throw new Error('Exhausted retry attempts fetching Google Sheet.');
}

function mapRowsToJobs(rows, seedsByRank, fallbackIsoDate) {
  const jobs = [];
  const usedIds = new Set();
  const dataRows =
    rows.length > 0 && normalizeAscii(rows[0]?.[0] ?? '') === 'rank' ? rows.slice(1) : rows;

  for (const row of dataRows) {
    const rawRank = String(row?.[0] ?? '').trim();
    if (!rawRank) continue;
    const rank = Number.parseInt(rawRank, 10);
    if (!Number.isInteger(rank) || rank <= 0) continue;

    const seed = seedsByRank.get(rank);
    const { tier, chanceLabel } = mapSheetTier(row[1] ?? '');
    const category = mapSheetCategory(row[2] ?? '');
    const locale = category === 'GLOBAL_USD' ? 'en' : 'pt-BR';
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

    const batchDate = resolveBatchDate(rank, notesRaw, seed?.batchDate, fallbackIsoDate);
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

    jobs.push({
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
    });
  }

  return jobs.sort((a, b) => a.rank - b.rank);
}

function computeSnapshot(jobs, sheetUrl, resumesFolderUrl, syncedAtIso) {
  const byTier = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const byCategory = { BR_TI: 0, BR_NAO_TI: 0, GLOBAL_USD: 0 };
  const byStatus = {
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
    if (job.batchDate > latestBatchDate) latestBatchDate = job.batchDate;
  }

  return {
    asOf: latestBatchDate || getFortalezaIsoDate(),
    lastSyncedAt: syncedAtIso,
    total: jobs.length,
    byTier,
    byCategory,
    byStatus,
    sheetUrl,
    resumesFolderUrl,
  };
}

function parseArgs(argv) {
  const args = {
    sheetId: process.env.GSHEETS_SPREADSHEET_ID || DEFAULT_SHEET_ID,
    sheetUrl: DEFAULT_SHEET_URL,
    resumesFolderUrl: DEFAULT_RESUMES_FOLDER_URL,
    fromRaw: null,
    dryRun: false,
    checkTodayQuota: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--dry-run') args.dryRun = true;
    else if (token === '--check-today-quota') args.checkTodayQuota = true;
    else if (token === '--from-raw' && argv[i + 1]) args.fromRaw = argv[++i];
    else if (token === '--sheet-id' && argv[i + 1]) {
      args.sheetId = argv[++i];
      args.sheetUrl = `https://docs.google.com/spreadsheets/d/${args.sheetId}/edit`;
    }
  }

  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const today = getFortalezaIsoDate();
  const syncedAtIso = new Date().toISOString();

  if (args.checkTodayQuota && !args.fromRaw) {
    const sourceJobs = existsSync(SYNCED_JOBS_PATH)
      ? JSON.parse(readFileSync(SYNCED_JOBS_PATH, 'utf8'))
      : [];
    const todayJobs = sourceJobs.filter((job) => job.batchDate === today);
    const counts = { BR_TI: 0, BR_NAO_TI: 0, GLOBAL_USD: 0 };
    for (const job of todayJobs) {
      if (job.category in counts) counts[job.category] += 1;
    }
    const remaining = {
      BR_TI: Math.max(0, DAILY_QUOTA.BR_TI - counts.BR_TI),
      BR_NAO_TI: Math.max(0, DAILY_QUOTA.BR_NAO_TI - counts.BR_NAO_TI),
      GLOBAL_USD: Math.max(0, DAILY_QUOTA.GLOBAL_USD - counts.GLOBAL_USD),
    };
    const report = {
      date: today,
      timeZone: 'America/Fortaleza',
      totalCatalog: sourceJobs.length,
      todayTotal: todayJobs.length,
      quotaTarget: DAILY_QUOTA,
      todayCounts: counts,
      remainingDeficit: remaining,
      remainingTotal: remaining.BR_TI + remaining.BR_NAO_TI + remaining.GLOBAL_USD,
    };
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  const rawOutput = args.fromRaw
    ? readFileSync(path.resolve(args.fromRaw), 'utf8')
    : await fetchRawFromGsheets(args.sheetId);

  const sheets = parseGsheetsReadAllOutput(rawOutput);
  const jobRows = sheets[JOBS_TAB_NAME];
  if (!Array.isArray(jobRows) || jobRows.length < 2) {
    throw new Error(`Sheet tab "${JOBS_TAB_NAME}" not found or empty.`);
  }

  const seeds = loadExistingSeeds();
  const jobs = mapRowsToJobs(jobRows, seeds, today);
  const snapshot = computeSnapshot(jobs, args.sheetUrl, args.resumesFolderUrl, syncedAtIso);

  if (!args.dryRun) {
    writeFileSync(SYNCED_JOBS_PATH, `${JSON.stringify(jobs, null, 2)}\n`, 'utf8');
    writeFileSync(SNAPSHOT_JSON_PATH, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
  }

  console.log(
    JSON.stringify(
      {
        status: args.dryRun ? 'dry-run' : 'synced',
        total: snapshot.total,
        asOf: snapshot.asOf,
        lastSyncedAt: snapshot.lastSyncedAt,
        byTier: snapshot.byTier,
        byCategory: snapshot.byCategory,
        byStatus: snapshot.byStatus,
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(`[sync:sheet] ERROR: ${error.message}`);
  process.exit(1);
});
