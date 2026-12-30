const FORBIDDEN_ATS_LABEL_PATTERN =
  /^(?:palavras[- ]?chave\s+ats|ats\s+keywords|job\s+ats\s+keywords)(?:\s*:.*)?$/i;

const TRAILING_FOCUS_PATTERN =
  /(?:^|(?<=[.!?;\n])\s*|[\s—–-]+)(?:foco\s+em|focus\s+on)\b[^.!?\n]*[.!?]?\s*$/i;

function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function normalizeForComparison(value: string): string {
  return normalizeWhitespace(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function tokenizeSkill(value: string): string[] {
  return normalizeForComparison(value)
    .split(/[\s,;:()[\]{}/\\|—–-]+/)
    .map((token) => token.replace(/^\.+|\.+$/g, ''))
    .filter(Boolean);
}

function canonicalTokenKey(token: string): string {
  if (token === 'apis') {
    return 'api';
  }
  return token;
}

function containsTokenSequence(haystack: readonly string[], needle: readonly string[]): boolean {
  if (needle.length === 0 || needle.length >= haystack.length) {
    return false;
  }

  for (let start = 0; start <= haystack.length - needle.length; start += 1) {
    let matchesAll = true;
    for (let offset = 0; offset < needle.length; offset += 1) {
      if (canonicalTokenKey(haystack[start + offset]) !== canonicalTokenKey(needle[offset])) {
        matchesAll = false;
        break;
      }
    }
    if (matchesAll) {
      return true;
    }
  }

  return false;
}

function isSkillCoveredBy(candidateTokens: readonly string[], otherTokens: readonly string[]): boolean {
  if (candidateTokens.length === 0) {
    return true;
  }

  if (containsTokenSequence(otherTokens, candidateTokens)) {
    return true;
  }

  if (candidateTokens.length === 1) {
    const candidate = canonicalTokenKey(candidateTokens[0]);
    if (candidate === 'sql') {
      return otherTokens.some((token) => token === 'postgresql' || token === 'mysql' || token === 'sqlite');
    }
  }

  return false;
}

export function isForbiddenAtsLabel(value: string): boolean {
  return FORBIDDEN_ATS_LABEL_PATTERN.test(normalizeWhitespace(value));
}

export function deduplicateSkills(skills: readonly string[]): string[] {
  const uniqueByExact: Array<{ label: string; exactKey: string; tokens: string[] }> = [];
  const seenExact = new Set<string>();

  for (const rawSkill of skills) {
    const label = normalizeWhitespace(rawSkill);
    if (!label || isForbiddenAtsLabel(label)) {
      continue;
    }

    const tokens = tokenizeSkill(label);
    if (tokens.length === 0) {
      continue;
    }

    const exactKey = tokens.map(canonicalTokenKey).join(' ');
    if (seenExact.has(exactKey)) {
      continue;
    }

    seenExact.add(exactKey);
    uniqueByExact.push({ label, exactKey, tokens });
  }

  return uniqueByExact
    .filter((entry, index) => {
      return !uniqueByExact.some(
        (other, otherIndex) =>
          otherIndex !== index && isSkillCoveredBy(entry.tokens, other.tokens),
      );
    })
    .map((entry) => entry.label);
}

export function sanitizeSummaryEnding(summary: string): string {
  let cleaned = normalizeWhitespace(summary);
  if (!cleaned) {
    return '';
  }

  let previous = '';
  while (cleaned !== previous) {
    previous = cleaned;
    cleaned = cleaned.replace(TRAILING_FOCUS_PATTERN, '').trim();
  }

  cleaned = cleaned.replace(/[,;:—–-]+\s*$/, '').trim();
  if (!cleaned) {
    return '';
  }

  if (!/[.!?]$/.test(cleaned)) {
    return `${cleaned}.`;
  }

  return cleaned;
}
