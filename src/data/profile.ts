import type { Profile } from '@/domain/profile';

export const profile: Profile = {
  name: 'José Guilherme Barroso',
  headline:
    'Graduando em Cibersegurança | Desenvolvedor Front-end (React, Next.js, TypeScript) | Suporte & Redes (ISO/IEC 27001:2022)',
  location: 'Fortaleza, CE — Brasil',
  summary:
    'Graduando em Cibersegurança (UNIASSELVI), Técnico em Informática e Técnico em Administração (IFCE), certificado ISO/IEC 27001:2022 Information Security Associate™. Experiência prática em suporte técnico e banco de dados SQL (com redução de 40% no tempo de inatividade e +35% de precisão de dados), desenvolvimento front-end remoto (React.js, Next.js, TypeScript, Tailwind CSS, APIs REST e testes com Jest/Cypress) e estudos aplicados em redes e segurança (WLAN, Datacom e Security na Huawei ICT Academy IFCE | BGN, além de Linux/Ubuntu Server e SSH). Também reúne vivência em liderança e melhoria de processos (+40% de eficiência operacional e −20% de desperdício no Exército Brasileiro), atuação atual em sourcing tech na Refer e domínio de automação com Excel (VBA) e Google Sheets. Português nativo e Inglês nível B1 (Intermediário).',
  experiences: [
    {
      id: 'refer-growth-partner',
      role: 'Growth Partner',
      organization: 'Refer',
      period: 'dez/2026 – atual',
      location: 'Remoto — Brasil',
      bullets: [
        'Conexão estratégica de talentos de tecnologia a startups e empresas nos Estados Unidos (tech recruiting e sourcing).',
        'Prospecção ativa, abordagem consultiva e triagem de perfis via LinkedIn, WhatsApp e e-mail.',
        'Acompanhamento de pipeline de candidatos e relacionamento contínuo em ambiente 100% remoto.',
      ],
      tags: ['Tech Sourcing', 'Recrutamento', 'Prospecção', 'LinkedIn', 'CRM', 'Remoto'],
    },
    {
      id: 'huawei-ict-academy',
      role: 'Participante / Estudos Práticos',
      organization: 'Huawei ICT Academy IFCE | BGN',
      period: 'out/2025 – atual',
      location: 'Fortaleza, CE',
      bullets: [
        'Preparação contínua para a Huawei ICT Competition com foco em infraestrutura e segurança da informação.',
        'Estudos práticos em WLAN, Datacom e Security, cobrindo fundamentos de redes IP, DNS, Wi-Fi e defesa de rede.',
        'Integração entre fundamentos de cibersegurança, certificação ISO/IEC 27001:2022 e administração de sistemas Linux.',
      ],
      tags: ['WLAN', 'Datacom', 'Security', 'Redes', 'TCP/IP', 'Huawei ICT'],
    },
    {
      id: 'homefly-frontend',
      role: 'Estagiário de Desenvolvimento Front-end',
      organization: 'HomeFly',
      period: 'Experiência anterior',
      location: 'Remoto',
      bullets: [
        'Desenvolvimento e manutenção de interfaces web com React.js, Next.js, TypeScript e Tailwind CSS.',
        'Integração com APIs REST, revisão de tabelas dinâmicas e correção de bugs em ambiente remoto.',
        'Escrita e execução de testes automatizados com Jest e Cypress para garantir estabilidade das entregas.',
      ],
      tags: ['React.js', 'Next.js', 'TypeScript', 'Tailwind CSS', 'APIs REST', 'Jest', 'Cypress'],
    },
    {
      id: 'donkey-head-suporte',
      role: 'Estagiário de Suporte Técnico e Banco de Dados',
      organization: 'Donkey Head',
      period: 'Experiência anterior',
      bullets: [
        'Suporte técnico a sistemas internos e atendimento a usuários com diagnóstico de incidentes, reduzindo em 40% o tempo de inatividade.',
        'Manutenção e consultas em banco de dados SQL, elevando em 35% a precisão e a integridade dos dados.',
        'Apoio na gestão de conteúdo e redes sociais, contribuindo para crescimento de 30% a 40% no engajamento.',
      ],
      tags: ['Suporte Técnico', 'SQL', 'Banco de Dados', 'Diagnóstico', 'Redes Sociais'],
    },
    {
      id: 'exercito-brasileiro',
      role: 'Liderança e Melhoria de Processos',
      organization: 'Exército Brasileiro',
      period: 'Experiência anterior',
      bullets: [
        'Liderança direta de equipe com mais de 12 pessoas em rotinas operacionais críticas.',
        'Padronização e melhoria contínua de processos internos, gerando +40% de eficiência operacional.',
        'Implementação de controles e auditoria de rotinas com redução de 20% no desperdício.',
      ],
      tags: ['Liderança', 'Melhoria de Processos', 'Padronização', 'Indicadores', 'Operações'],
    },
  ],
  education: [
    {
      institution: 'UNIASSELVI',
      course: 'Graduação em Cibersegurança',
      period: 'jun/2024 – jun/2026',
      note: 'Observação: o PDF antigo (abr/2026) registra 2023–2026, enquanto o perfil público do LinkedIn exibe jun/2024 – jun/2026.',
    },
    {
      institution: 'Formação Técnica',
      course: 'Técnico em Informática',
      period: 'Concluído',
      note: 'Base técnica utilizada em vagas de suporte, redes e desenvolvimento.',
    },
    {
      institution: 'IFCE',
      course: 'Técnico em Administração',
      period: 'Concluído',
      note: 'Instituto Federal do Ceará — base para vagas administrativas, de processos e dados.',
    },
  ],
  certifications: [
    {
      name: 'ISO/IEC 27001:2022 Information Security Associate™',
      issuer: 'SkillFront',
      issued: 'ago/2025',
      expires: 'dez/2035',
      credentialId: '08991783743967',
    },
  ],
  skills: [
    {
      category: 'Desenvolvimento Web & APIs',
      items: [
        'HTML5',
        'CSS3',
        'JavaScript',
        'TypeScript',
        'React.js',
        'Next.js',
        'Tailwind CSS',
        'Node.js',
        'Express',
        'PHP',
        'APIs REST',
        'Git & GitHub',
      ],
    },
    {
      category: 'Banco de Dados & Testes',
      items: ['SQL', 'PostgreSQL', 'Supabase', 'Prisma', 'TypeORM', 'Jest', 'Cypress'],
    },
    {
      category: 'Redes, Sistemas & Segurança',
      items: [
        'ISO/IEC 27001:2022',
        'WLAN',
        'Datacom',
        'Security (Huawei ICT)',
        'TCP/IP & DNS',
        'Linux (Ubuntu Server, SSH)',
        'Windows & Microsoft 365',
      ],
    },
    {
      category: 'Dados, Automação & Produtividade',
      items: [
        'Microsoft Excel (VBA)',
        'Google Sheets',
        'Google Workspace',
        'Documentação Técnica',
        'Indicadores (KPIs)',
      ],
    },
    {
      category: 'Sourcing & Operações',
      items: [
        'Tech Sourcing & Recrutamento',
        'Prospecção Ativa (Outbound)',
        'CRM',
        'Suporte Técnico (N1 / Service Desk)',
        'Melhoria de Processos',
        'Liderança de Equipes',
        'Redes Sociais & Conteúdo',
      ],
    },
  ],
  languages: [
    { language: 'Português', level: 'Nativo' },
    { language: 'Inglês', level: 'B1 — Intermediário' },
  ],
  documents: [
    {
      label: 'Painel de Vagas e Currículos ATS (Google Sheets)',
      url: 'https://docs.google.com/spreadsheets/d/1eOTTEPjVJvbC0fszVqRzRPWdUSMsUqeTby3_xrR3Ozw/edit',
      kind: 'sheet',
    },
    {
      label: 'Curriculo_Padrao_ATS_PT_Guilherme_Barroso.docx (Modelo PT-BR)',
      url: 'https://drive.google.com/file/d/1zCnwENVd3Ir-phyHyH63wv0-RtPZ8RQt/view?usp=drivesdk',
      kind: 'docx',
    },
    {
      label: 'Resume_Padrao_ATS_EN_Guilherme_Barroso.docx (Modelo EN)',
      url: 'https://drive.google.com/file/d/1lrBOpQumHLaNZjW7RLJzniJVAy8PpSg_/view?usp=drivesdk',
      kind: 'docx',
    },
    {
      label: 'Pasta Oficial — Currículos (.docx individuais no Google Drive)',
      url: 'https://drive.google.com/drive/folders/1FlBBCcDOTiI4HtRohtC-At-Hd3g-l8vY',
      kind: 'folder',
    },
    {
      label: 'Curriculo_GuilhermeBarroso1.4.docx.pdf (Referência Drive — set/2025)',
      url: 'https://drive.google.com/file/d/1PldQhNT0NYSVyDJdPLzI8-j3f0RUAkQ5/view?usp=drivesdk',
      kind: 'pdf',
    },
    {
      label: 'Curriculo_GuilhermeBarroso_STAR_ATS (Google Docs — jun/2025)',
      url: 'https://docs.google.com/document/d/1Bz9XSbt-TXqWD-mvTKxPlMVAdpne0O9hyKPi_FgSv8E/edit?usp=drivesdk&ouid=110916808293071998337',
      kind: 'docx',
    },
  ],
};
