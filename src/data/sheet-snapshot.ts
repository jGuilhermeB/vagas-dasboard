import type { SheetSnapshot } from '@/domain/job';

export const sheetSnapshot: SheetSnapshot = {
  asOf: '2026-12-28',
  total: 146,
  byTier: {
    1: 16,
    2: 43,
    3: 56,
    4: 31,
  },
  byCategory: {
    BR_TI: 34,
    BR_NAO_TI: 33,
    GLOBAL_USD: 79,
  },
  byStatus: {
    nao_aplicada: 144,
    em_andamento: 1,
    aplicada: 1,
    entrevista: 0,
    oferta: 0,
    encerrada: 0,
  },
  sheetUrl:
    'https://docs.google.com/spreadsheets/d/1eOTTEPjVJvbC0fszVqRzRPWdUSMsUqeTby3_xrR3Ozw/edit',
  resumesFolderUrl:
    'https://drive.google.com/drive/folders/1FlBBCcDOTiI4HtRohtC-At-Hd3g-l8vY',
};
