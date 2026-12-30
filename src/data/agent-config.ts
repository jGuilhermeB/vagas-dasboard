import type { AgentConfig } from '@/domain/agent';

export const agentConfig: AgentConfig = {
  schedule: 'Diariamente por volta das 22h (horário aproximado de Brasília)',
  criteria: [
    {
      label: 'Regime de trabalho',
      value: 'Meio período / part-time, jornada reduzida ou estágio (até 30h/sem)',
    },
    {
      label: 'Nível de experiência',
      value: 'Experiência mínima ou nenhuma (entrada, júnior, assistente, auxiliar ou estágio)',
    },
    {
      label: 'Modalidade e elegibilidade',
      value: '100% remoto elegível para Fortaleza, CE — Brasil (incluindo vagas internacionais abertas ao Brasil)',
    },
    {
      label: 'Foco de atuação',
      value: 'Prioridade para TI (Desenvolvimento Web, Suporte, Redes, Cibersegurança, QA e Dados/Automação) + áreas remotas compatíveis (sourcing tech, pré-vendas/SDR, administração e planilhas)',
    },
    {
      label: 'Piso internacional',
      value: 'Mínimo de US$ 10/hora para oportunidades globais em dólar',
    },
    {
      label: 'Critério de ranking',
      value: 'Ordenação realista da maior para a menor chance de aprovação cruzando experiências reais e Inglês nível B1 (Intermediário)',
    },
  ],
  quotas: [
    {
      category: 'BR_TI',
      count: 10,
      rule: '10 vagas/dia no Brasil focadas em TI (100% remoto, estágio ou meio período)',
    },
    {
      category: 'BR_NAO_TI',
      count: 10,
      rule: '10 vagas/dia no Brasil fora de TI compatíveis com Administração, sourcing tech, comercial/SDR e planilhas (100% remoto)',
    },
    {
      category: 'GLOBAL_USD',
      count: 20,
      rule: '20 vagas/dia internacionais remotas pagando em dólar com piso mínimo de US$ 10/hora',
    },
  ],
  capabilities: [
    'Adaptação individual de currículo por vaga com palavras-chave relevantes nos formatos texto, PDF, .docx ou Google Docs, além de mensagens de apresentação.',
    'Preenchimento assistido no navegador, vaga por vaga, mantendo login, verificações de segurança, CAPTCHAs e envio final sob controle manual do candidato.',
    'Busca diária agendada em páginas públicas indexadas (páginas de carreira, LinkedIn público, Gupy, Lever, Greenhouse, Reddit, comunidades e plataformas freelance) e filtragem opcional de alertas recebidos por e-mail.',
    'Criação e atualização de planilhas no Google Sheets e Excel (.xlsx) com abas separadas, fórmulas dinâmicas, menus suspensos de status, formatação condicional e links diretos.',
    'Manutenção de modelos padrão editáveis de 1 página em .docx (PT-BR e EN) salvos no Google Drive e vinculados no Painel Resumo da planilha.',
    'Preparação individualizada de materiais de candidatura (currículo, palavras-chave, justificativa de chance e roteiro de prioridade) sem risco à conta do LinkedIn.',
    'Geração em lote (com apoio multiagente) de currículos individuais em .docx de 1 página na pasta oficial Currículos do Google Drive, vinculados à Coluna O (Currículo (.docx)).',
    'Auditoria e polimento de qualidade dos arquivos .docx e da planilha para garantir zero seções artificiais de ATS, zero termos duplicados e fórmulas sem erro.',
  ],
  limitations: [
    'Não possui integração direta com a API do LinkedIn.',
    'Não envia candidaturas em massa ou automatizadas em lote (prática que viola os termos do LinkedIn e pode restringir a conta).',
    'Não faz login automático em segundo plano nem monitora contas autenticadas de forma autônoma.',
    'Não lê campos privados do LinkedIn bloqueados para visitantes sem login (como o texto completo da seção "Sobre", lista completa de competências/idiomas e detalhes ocultos de experiências).',
    'Não tem permissão para excluir ou mover pastas antigas do Google Drive para a lixeira (apenas renomeá-las para exclusão manual pelo usuário).',
  ],
  rules: [
    'Volume diário e abrangência: buscar e ranquear 40 vagas inéditas por dia (ou o máximo disponível sem repetir), varrendo sites de vagas, Reddit, comunidades, chats e plataformas de freelance em dólar e em português.',
    'Entrega sincronizada da planilha: sempre que enviar um novo lote de vagas, atualizar e entregar o Excel (.xlsx) / Google Sheets consolidado junto.',
    'Padrão único das 40 primeiras vagas: aplicar exatamente a mesma estrutura, colunas (A–O) e formatação das 40 vagas iniciais em todas as linhas atuais e futuras, evitando mudanças de padrão que quebrem a planilha.',
    'Contagem dinâmica com fórmulas abertas: o Painel Resumo deve usar intervalos abertos (A2:A, B2:B, C2:C, M2:M) para contabilizar dinamicamente todas as vagas acumuladas e futuras, com menu suspenso de Status estendido até a linha 1000 e zero erros de fórmula.',
    'Currículo individual em .docx por vaga: gerar 1 arquivo .docx exclusivo de 1 página para cada vaga (existente ou nova), salvar na pasta oficial Currículos do Google Drive e vincular na Coluna O (Currículo (.docx)).',
    'Palavras-chave integradas organicamente: incorporar os termos relevantes de cada vaga no Resumo Profissional e em Competências e Ferramentas — NUNCA criar uma seção separada chamada "Palavras-Chave ATS" ou "Job ATS Keywords".',
    'Sem frases artificiais no resumo: não adicionar fechamentos genéricos como "Foco em ..." ou "Focus on ..." ao final do Resumo Profissional / Professional Summary.',
    'Sem duplicidade em Competências: eliminar repetições e sobreposições de termos na linha de Competências e Ferramentas / Skills & Tools (ex.: não repetir "Linux" junto de "Linux (Ubuntu Server, SSH)" nem "Excel" junto de "Excel (VBA)").',
    'Inglês B1 preservado: manter estritamente Inglês nível B1 (Intermediário) em todos os currículos e como critério realista no ranking de chances de aprovação.',
    'Limite rigoroso de 1 página: todos os currículos individuais (.docx) e modelos base devem caber em exatamente 1 página.',
    'Idioma coerente por categoria: redigir em Português (PT-BR) para vagas do Brasil (TI e Não-TI) e em Inglês (EN) para vagas globais em dólar.',
  ],
};
