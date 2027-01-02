import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildJobSlugId,
  computeSheetSnapshot,
  extractDeadlineFromNotes,
  extractMarkdownLinkUrl,
  mapSheetCategory,
  mapSheetRowsToJobs,
  mapSheetStatus,
  mapSheetTier,
  parseCuratedResumeFromColL,
  parseGsheetsReadAllOutput,
  resolveBatchDate,
  scrubPublicText,
} from '@/application/sheet-sync';

describe('sheet-sync helpers', () => {
  it('parses gsheets read-all markdown-links JSON output across multiple tabs', () => {
    const raw = [
      '--- Painel Resumo ---',
      JSON.stringify([['Indicador', 'Valor'], ['Total', '2']]),
      '--- 40 Vagas e Currículos ATS ---',
      JSON.stringify([
        ['Rank', 'Prioridade'],
        ['1', 'Nível 1 - Altíssima'],
      ]),
    ].join('\n');

    const parsed = parseGsheetsReadAllOutput(raw);
    expect(Object.keys(parsed)).toEqual([
      'Painel Resumo',
      '40 Vagas e Currículos ATS',
    ]);
    expect(parsed['Painel Resumo'][1][1]).toBe('2');
    expect(parsed['40 Vagas e Currículos ATS'][1][0]).toBe('1');
  });

  it('extracts URLs from markdown links and raw URL strings', () => {
    expect(
      extractMarkdownLinkUrl('[Abrir Vaga](https://example.com/jobs/123)'),
    ).toBe('https://example.com/jobs/123');
    expect(
      extractMarkdownLinkUrl('https://example.com/raw-job.'),
    ).toBe('https://example.com/raw-job');
    expect(extractMarkdownLinkUrl('Sem link')).toBeUndefined();
  });

  it('maps sheet categories, tiers, and statuses accurately', () => {
    expect(mapSheetCategory('Brasil - TI')).toBe('BR_TI');
    expect(mapSheetCategory('Brasil - Não-TI')).toBe('BR_NAO_TI');
    expect(mapSheetCategory('Global - USD >= $10/h')).toBe('GLOBAL_USD');

    expect(mapSheetTier('Nível 1 - Altíssima')).toEqual({
      tier: 1,
      chanceLabel: 'Altíssima',
    });
    expect(mapSheetTier('Nível 2 - Alta')).toEqual({
      tier: 2,
      chanceLabel: 'Alta',
    });
    expect(mapSheetTier('Nível 3 - Média')).toEqual({
      tier: 3,
      chanceLabel: 'Média',
    });
    expect(mapSheetTier('Nível 4 - Baixa / Desafio')).toEqual({
      tier: 4,
      chanceLabel: 'Baixa / Desafio',
    });

    expect(mapSheetStatus('Não aplicada')).toBe('nao_aplicada');
    expect(mapSheetStatus('Em andamento')).toBe('em_andamento');
    expect(mapSheetStatus('Aplicada')).toBe('aplicada');
    expect(mapSheetStatus('Entrevista')).toBe('entrevista');
    expect(mapSheetStatus('Oferta')).toBe('oferta');
    expect(mapSheetStatus('Encerrada')).toBe('encerrada');
  });

  it('scrubs emails, phone numbers, and chat meta references', () => {
    const dirty =
      'Contato: user@example.com | (85) 9 9616-0469 | +55 85 99616-0469 | Turno 40 | Conversa Gemini | Palavras-Chave ATS: SQL';
    const clean = scrubPublicText(dirty);
    expect(clean).not.toContain('@');
    expect(clean).not.toMatch(/9616/);
    expect(clean).not.toMatch(/Turno\s+40/i);
    expect(clean).not.toMatch(/Conversa\s+Gemini/i);
    expect(clean).not.toMatch(/Palavras-Chave ATS/i);
  });

  it('parses curated resumes in both inline-colon and block-heading formats without PII', () => {
    const inlinePt = [
      'JOSÉ GUILHERME',
      'Fortaleza, CE | (85) 9 9616-0469 | dev@example.com',
      'OBJETIVO: Estágio em Suporte',
      'RESUMO PROFISSIONAL: Graduando em Cibersegurança com experiência em SQL e suporte técnico. Foco em crescimento.',
      'EXPERIÊNCIA:',
      '• Donkey Head',
    ].join('\n');

    const resPt = parseCuratedResumeFromColL(
      inlinePt,
      'Estágio em Suporte',
      'V360',
      'pt-BR',
      'Destacar Donkey Head.',
    );
    expect(resPt?.objective).toBe('Estágio em Suporte');
    expect(resPt?.summary).toBe(
      'Graduando em Cibersegurança com experiência em SQL e suporte técnico.',
    );
    expect(resPt?.highlight).toBe('Destacar Donkey Head.');

    const blockEn = [
      'JOSÉ GUILHERME',
      'Fortaleza, CE, Brazil | Remote | English B1 (Intermediate)',
      '',
      'PROFESSIONAL SUMMARY',
      'Technology professional studying Cybersecurity with hands-on web development and QA experience. Focus on remote teams.',
      '',
      'CORE SKILLS',
      'React, TypeScript',
    ].join('\n');

    const resEn = parseCuratedResumeFromColL(
      blockEn,
      'AI Quality Analyst',
      'OpenTrain AI',
      'en',
    );
    expect(resEn?.objective).toBe('AI Quality Analyst — OpenTrain AI (100% Remote)');
    expect(resEn?.summary).toBe(
      'Technology professional studying Cybersecurity with hands-on web development and QA experience.',
    );
  });

  it('resolves historical and future batch dates and deadlines', () => {
    expect(resolveBatchDate(1, '', undefined, '2027-01-05')).toBe('2026-12-23');
    expect(resolveBatchDate(58, '', undefined, '2027-01-05')).toBe('2026-12-24');
    expect(resolveBatchDate(107, '', undefined, '2027-01-05')).toBe('2026-12-28');
    expect(resolveBatchDate(240, '', undefined, '2027-01-05')).toBe('2027-01-01');
    expect(
      resolveBatchDate(241, 'Verificada ativa em 03/01/2027.', undefined, '2027-01-05'),
    ).toBe('2027-01-03');
    expect(
      resolveBatchDate(242, 'Sem data no texto.', '2027-01-04', '2027-01-05'),
    ).toBe('2027-01-04');
    expect(resolveBatchDate(243, 'Sem data no texto.', undefined, '2027-01-05')).toBe(
      '2027-01-05',
    );

    expect(extractDeadlineFromNotes('Pub. 21/12/2026; inscrições até 19/02/2027.')).toBe(
      '2027-02-19',
    );
    expect(extractDeadlineFromNotes('Pub. 08/12/2026; até 08/02/2027 na Gupy.')).toBe(
      '2027-02-08',
    );
    expect(extractDeadlineFromNotes('Sem prazo', '2027-01-10')).toBe('2027-01-10');
  });

  it('preserves existing slug IDs and computes snapshot totals accurately', () => {
    expect(buildJobSlugId(1, 'T-Systems', 'Estágio', '1-custom-slug')).toBe(
      '1-custom-slug',
    );
    expect(buildJobSlugId(241, 'Acme Corp', 'Suporte N1!')).toBe(
      '241-acme-corp-suporte-n1',
    );

    const rows = [
      ['Rank', 'Prioridade', 'Categoria', 'Vaga', 'Empresa', 'Link', 'Regime', 'Remun', 'Exp', 'Fit', 'KW', 'CV', 'Status', 'Notes', 'Docx'],
      [
        '241',
        'Nível 1 - Altíssima',
        'Global - USD >= $10/h',
        'QA Junior',
        'Acme',
        '[Abrir Vaga](https://example.com/qa)',
        'Part-time',
        'US$ 15/h',
        'Entry',
        'Matches Jest/Cypress',
        'QA, Cypress, REST APIs',
        'PROFESSIONAL SUMMARY\nQA and web dev student with English B1.',
        'Não aplicada',
        'Verificada ativa em 02/01/2027.',
        '[Modelo Base EN (.docx)](https://drive.google.com/file/d/abc/view)',
      ],
    ];
    const mapped = mapSheetRowsToJobs(rows, new Map(), '2027-01-02');
    expect(mapped).toHaveLength(1);
    expect(mapped[0].locale).toBe('en');
    expect(mapped[0].url).toBe('https://example.com/qa');
    expect(mapped[0].batchDate).toBe('2027-01-02');

    const snapshot = computeSheetSnapshot(mapped, {
      sheetUrl: 'https://docs.google.com/spreadsheets/d/test/edit',
      resumesFolderUrl: 'https://drive.google.com/drive/folders/test',
      lastSyncedAt: '2027-01-02T03:00:00.000Z',
    });
    expect(snapshot.total).toBe(1);
    expect(snapshot.byCategory.GLOBAL_USD).toBe(1);
    expect(snapshot.byTier[1]).toBe(1);
    expect(snapshot.asOf).toBe('2027-01-02');
  });
});

describe('scripts/append-jobs-to-gsheets.mjs --dry-run', () => {
  it('deduplicates existing jobs by company+title/url and validates ATS rules', () => {
    const tempDir = mkdtempSync(path.join(tmpdir(), 'vagas-append-test-'));
    const inputPath = path.join(tempDir, 'candidates.json');
    const scriptPath = path.resolve('scripts/append-jobs-to-gsheets.mjs');

    try {
      writeFileSync(
        inputPath,
        JSON.stringify([
          {
            category: 'BR_TI',
            tier: 1,
            title: 'Estágio em Segurança da Informação – Gestão de Vulnerabilidades',
            company: 'T-Systems do Brasil',
            url: 'https://meupadrinho.com.br/vaga/IRLPzBZV-estagio-em-seguranca-da-informacao-gestao-de-vulnerabilidades',
            resumeText: 'RESUMO PROFISSIONAL\nEstudante de Cibersegurança. Inglês B1.',
            atsKeywords: ['Segurança da Informação'],
          },
          {
            category: 'GLOBAL_USD',
            tier: 2,
            title: 'Junior QA Tester Unique Test',
            company: 'UniqueTestLabXYZ',
            url: 'https://unique-test-lab-xyz.example.com/jobs/qa-1',
            regime: 'Part-time remote',
            compensation: 'US$ 14/h',
            experience: 'Entry level',
            fit: 'Strong match with Jest/Cypress.',
            atsKeywords: ['Linux', 'Linux (Ubuntu Server, SSH)', 'Cypress'],
            resumeText: 'PROFESSIONAL SUMMARY\nWeb developer and QA student with English B1 (Intermediate).',
            notes: 'Verificada ativa em 02/01/2027.',
          },
        ]),
        'utf8',
      );

      const res = spawnSync(
        process.execPath,
        [scriptPath, '--input', inputPath, '--dry-run'],
        { encoding: 'utf8' },
      );

      expect(res.status).toBe(0);
      const output = JSON.parse(res.stdout);
      expect(output.status).toBe('dry-run');
      expect(output.submitted).toBe(2);
      expect(output.accepted).toBe(1);
      expect(output.skippedDuplicates).toHaveLength(1);
      expect(output.sampleRows[0][10]).toBe('Linux (Ubuntu Server, SSH), Cypress');
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
