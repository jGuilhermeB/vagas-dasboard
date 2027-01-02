import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const DEFAULT_SHEET_ID = '1eOTTEPjVJvbC0fszVqRzRPWdUSMsUqeTby3_xrR3Ozw';
const JOBS_TAB_NAME = '40 Vagas e Currículos ATS';
const SYNCED_JOBS_PATH = path.join(ROOT_DIR, 'src/data/jobs/synced-sheet-jobs.json');

const BASE_PT_DOCX_URL =
  'https://drive.google.com/file/d/1zCnwENVd3Ir-phyHyH63wv0-RtPZ8RQt/view?usp=drivesdk';
const BASE_EN_DOCX_URL =
  'https://drive.google.com/file/d/1lrBOpQumHLaNZjW7RLJzniJVAy8PpSg_/view?usp=drivesdk';

const RETRY_DELAYS_MS = [5000, 12000, 25000, 45000];

const FORBIDDEN_ATS_REGEX = /palavras[- ]?chave\s+ats|ats\s+keywords|job\s+ats\s+keywords/i;
const FORBIDDEN_TRAILING_FOCUS_REGEX =
  /(?:^|(?<=[.!?;\n])\s*|[\s—–-]+)(?:foco\s+em|focus\s+on)\b[^.!?\n]*[.!?]?\s*$/i;

const CATEGORY_LABEL = {
  BR_TI: 'Brasil - TI',
  BR_NAO_TI: 'Brasil - Não-TI',
  GLOBAL_USD: 'Global - USD >= $10/h',
};

const TIER_LABEL = {
  1: 'Nível 1 - Altíssima',
  2: 'Nível 2 - Alta',
  3: 'Nível 3 - Média',
  4: 'Nível 4 - Baixa / Desafio',
};

const STATUS_LABEL = {
  nao_aplicada: 'Não aplicada',
  em_andamento: 'Em andamento',
  aplicada: 'Aplicada',
  entrevista: 'Entrevista',
  oferta: 'Oferta',
  encerrada: 'Encerrada',
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeAscii(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeUrl(url) {
  const raw = String(url ?? '').trim();
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    parsed.hash = '';
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '').toLowerCase();
  } catch {
    return raw.toLowerCase().replace(/\/+$/, '');
  }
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

function deduplicateSkills(skills) {
  const unique = [];
  const seen = new Set();
  for (const raw of skills) {
    const label = String(raw ?? '').replace(/\s+/g, ' ').trim();
    if (!label || FORBIDDEN_ATS_REGEX.test(label)) continue;
    const tokens = tokenizeSkill(label);
    if (tokens.length === 0) continue;
    const key = tokens.map(canonicalTokenKey).join(' ');
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push({ label, tokens });
  }
  return unique
    .filter(
      (entry, index) =>
        !unique.some((other, otherIndex) => {
          if (otherIndex === index) return false;
          if (containsTokenSequence(other.tokens, entry.tokens)) return true;
          if (entry.tokens.length === 1 && canonicalTokenKey(entry.tokens[0]) === 'sql') {
            return other.tokens.some((t) => t === 'postgresql' || t === 'mysql' || t === 'sqlite');
          }
          return false;
        }),
    )
    .map((entry) => entry.label);
}

function validateAndNormalizeCandidate(candidate) {
  const errors = [];
  const category = candidate.category;
  if (!(category in CATEGORY_LABEL)) {
    errors.push(`Invalid category "${category}" (expected BR_TI, BR_NAO_TI, GLOBAL_USD).`);
  }
  const tier = Number(candidate.tier);
  if (![1, 2, 3, 4].includes(tier)) {
    errors.push(`Invalid tier "${candidate.tier}" (expected 1..4).`);
  }
  if (!candidate.title || !candidate.company) {
    errors.push('Missing title or company.');
  }
  if (!candidate.url || !/^https?:\/\//i.test(candidate.url)) {
    errors.push('Missing or invalid URL.');
  }

  const locale = category === 'GLOBAL_USD' ? 'en' : 'pt-BR';
  const rawKeywords = Array.isArray(candidate.atsKeywords)
    ? candidate.atsKeywords
    : String(candidate.atsKeywords ?? '').split(',');
  const atsKeywords = deduplicateSkills(rawKeywords);

  const resumeText = String(candidate.resumeText ?? '').trim();
  if (!resumeText) {
    errors.push('Missing resumeText (Col L).');
  } else {
    if (FORBIDDEN_ATS_REGEX.test(resumeText)) {
      errors.push('resumeText contains forbidden ATS keyword section label.');
    }
    if (FORBIDDEN_TRAILING_FOCUS_REGEX.test(resumeText)) {
      errors.push('resumeText contains forbidden trailing "Foco em..." / "Focus on..." clause.');
    }
    if (!/\bB1\b/i.test(resumeText)) {
      errors.push('resumeText must preserve English level B1.');
    }
  }

  if (errors.length > 0) {
    throw new Error(
      `Validation failed for "${candidate.title ?? 'unknown'}" (${candidate.company ?? 'unknown'}): ${errors.join(' ')}`,
    );
  }

  const statusKey = candidate.status && candidate.status in STATUS_LABEL ? candidate.status : 'nao_aplicada';
  const baseDocxUrl = locale === 'en' ? BASE_EN_DOCX_URL : BASE_PT_DOCX_URL;
  const docxUrl = candidate.resumeDocxUrl || baseDocxUrl;

  return {
    category,
    tier,
    locale,
    title: String(candidate.title).trim(),
    company: String(candidate.company).trim(),
    url: String(candidate.url).trim(),
    regime: String(candidate.regime ?? '100% remoto').trim(),
    compensation: String(candidate.compensation ?? 'Não informada').trim(),
    experience: String(candidate.experience ?? 'Entrada / Júnior').trim(),
    fit: String(candidate.fit ?? '').trim(),
    atsKeywords,
    resumeText,
    status: statusKey,
    notes: String(candidate.notes ?? '').trim(),
    docxUrl,
  };
}

function buildSheetRow(rank, normalized) {
  const docxLabel =
    normalized.docxUrl === BASE_PT_DOCX_URL
      ? 'Modelo Base PT (.docx)'
      : normalized.docxUrl === BASE_EN_DOCX_URL
        ? 'Modelo Base EN (.docx)'
        : 'Abrir Currículo (.docx)';

  return [
    String(rank),
    TIER_LABEL[normalized.tier],
    CATEGORY_LABEL[normalized.category],
    normalized.title,
    normalized.company,
    `=HYPERLINK("${normalized.url}"; "Abrir Vaga")`,
    normalized.regime,
    normalized.compensation,
    normalized.experience,
    normalized.fit,
    normalized.atsKeywords.join(', '),
    normalized.resumeText,
    STATUS_LABEL[normalized.status],
    normalized.notes,
    `=HYPERLINK("${normalized.docxUrl}"; "${docxLabel}")`,
  ];
}

function isRateLimitError(text) {
  return /(?:Error|HTTP)\s+429\b|RATE_LIMIT_EXCEEDED|Quota exceeded|rateLimitExceeded/i.test(text);
}

async function appendBatchToGsheets(sheetId, rows) {
  const tempDir = mkdtempSync(path.join(tmpdir(), 'vagas-ats-append-'));
  const batchFile = path.join(tempDir, 'requests.json');
  const payload = [
    {
      op: 'append',
      range: `'${JOBS_TAB_NAME}'!A1`,
      data: rows,
    },
  ];
  writeFileSync(batchFile, JSON.stringify(payload, null, 2), 'utf8');

  try {
    const maxAttempts = RETRY_DELAYS_MS.length + 1;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      const res = spawnSync('gsheets', ['mutate', 'batch', sheetId, '-f', batchFile], {
        encoding: 'utf8',
      });
      const combined = `${res.stdout ?? ''}\n${res.stderr ?? ''}`;
      if (res.status === 0 && !isRateLimitError(combined)) {
        return res.stdout;
      }
      if (isRateLimitError(combined) && attempt < maxAttempts) {
        const delayMs = RETRY_DELAYS_MS[attempt - 1];
        console.error(
          `[sheet:append] HTTP 429 rate limit (attempt ${attempt}/${maxAttempts}). Retrying in ${delayMs / 1000}s...`,
        );
        await sleep(delayMs);
        continue;
      }
      throw new Error(`gsheets mutate batch failed (status=${res.status}): ${combined.slice(0, 800)}`);
    }
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

function parseArgs(argv) {
  const args = {
    input: null,
    sheetId: process.env.GSHEETS_SPREADSHEET_ID || DEFAULT_SHEET_ID,
    dryRun: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--dry-run') args.dryRun = true;
    else if (token === '--input' && argv[i + 1]) args.input = argv[++i];
    else if (token === '--sheet-id' && argv[i + 1]) args.sheetId = argv[++i];
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.input) {
    throw new Error('Usage: node scripts/append-jobs-to-gsheets.mjs --input <jobs.json> [--dry-run] [--sheet-id <id>]');
  }

  const candidates = JSON.parse(readFileSync(path.resolve(args.input), 'utf8'));
  if (!Array.isArray(candidates)) {
    throw new Error('Input JSON must be an array of candidate job objects.');
  }

  const existingJobs = existsSync(SYNCED_JOBS_PATH)
    ? JSON.parse(readFileSync(SYNCED_JOBS_PATH, 'utf8'))
    : [];

  const seenPair = new Set(
    existingJobs.map((job) => `${normalizeAscii(job.company)}::${normalizeAscii(job.title)}`),
  );
  const seenUrl = new Set(existingJobs.map((job) => normalizeUrl(job.url)).filter(Boolean));
  let nextRank = existingJobs.reduce((max, job) => Math.max(max, Number(job.rank) || 0), 0) + 1;

  const skippedDuplicates = [];
  const acceptedRows = [];
  const acceptedMeta = [];

  for (const rawCandidate of candidates) {
    const normalized = validateAndNormalizeCandidate(rawCandidate);
    const pairKey = `${normalizeAscii(normalized.company)}::${normalizeAscii(normalized.title)}`;
    const urlKey = normalizeUrl(normalized.url);

    if (seenPair.has(pairKey) || (urlKey && seenUrl.has(urlKey))) {
      skippedDuplicates.push({
        company: normalized.company,
        title: normalized.title,
        reason: seenPair.has(pairKey) ? 'company+title' : 'url',
      });
      continue;
    }

    seenPair.add(pairKey);
    if (urlKey) seenUrl.add(urlKey);

    const rank = nextRank++;
    acceptedRows.push(buildSheetRow(rank, normalized));
    acceptedMeta.push({
      rank,
      company: normalized.company,
      title: normalized.title,
      category: normalized.category,
      tier: normalized.tier,
      locale: normalized.locale,
    });
  }

  if (!args.dryRun && acceptedRows.length > 0) {
    await appendBatchToGsheets(args.sheetId, acceptedRows);
  }

  console.log(
    JSON.stringify(
      {
        status: args.dryRun ? 'dry-run' : acceptedRows.length > 0 ? 'appended' : 'no-new-jobs',
        submitted: candidates.length,
        accepted: acceptedRows.length,
        skippedDuplicates,
        acceptedMeta,
        ...(args.dryRun ? { sampleRows: acceptedRows.slice(0, 2) } : {}),
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(`[sheet:append] ERROR: ${error.message}`);
  process.exit(1);
});
