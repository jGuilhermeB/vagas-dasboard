import type { AgentConfig } from '@/domain/agent';

export const agentConfig: AgentConfig = {
  schedule: 'Diariamente às 22h00–22h30 (horário de Fortaleza / BRT) — modo híbrido Planilha Mestre + GitHub',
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
    'Sincronização híbrida diária com a Planilha Mestre no Google Sheets via CLI (npm run sync:sheet), espelhando todas as vagas, links e status no repositório GitHub.',
    'Complementação automática às 22h30 BRT (npm run sync:quota e npm run sheet:append): se o lote do dia estiver abaixo da meta de 40 vagas (10 BR TI, 10 BR Não-TI, 20 Global USD), busca oportunidades inéditas e anexa à planilha.',
    'Adaptação individual de currículo por vaga com palavras-chave relevantes nos formatos texto, PDF, .docx ou Google Docs, além de mensagens de apresentação.',
    'Preenchimento assistido no navegador, vaga por vaga, mantendo login, verificações de segurança, CAPTCHAs e envio final sob controle manual do candidato.',
    'Busca diária agendada em páginas públicas indexadas (páginas de carreira, LinkedIn público, Gupy, Lever, Greenhouse, Reddit, comunidades e plataformas freelance).',
    'Manutenção de modelos padrão editáveis de 1 página em .docx (PT-BR e EN) salvos no Google Drive e vinculados no Painel Resumo da planilha.',
    'Auditoria automatizada de qualidade (Vitest) para garantir zero seções artificiais de ATS, zero termos duplicados, zero vazamento de dados pessoais no GitHub e paridade total com o snapshot.',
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
    'Sincronização híbrida Planilha Mestre -> GitHub: cada execução diária lê a Planilha Mestre, complementa o déficit da meta de 40 vagas do dia sem duplicatas e atualiza os JSONs versionados no repositório.',
    'Padrão único das 40 primeiras vagas: aplicar exatamente a mesma estrutura, colunas (A–O) e formatação das 40 vagas iniciais em todas as linhas atuais e futuras, evitando mudanças de padrão que quebrem a planilha.',
    'Contagem dinâmica com fórmulas abertas: o Painel Resumo deve usar intervalos abertos (A2:A, B2:B, C2:C, M2:M) para contabilizar dinamicamente todas as vagas acumuladas e futuras, com menu suspenso de Status estendido até a linha 1000 e zero erros de fórmula.',
    'Currículo individual em .docx por vaga: manter 1 arquivo .docx exclusivo de 1 página (ou modelo base PT/EN quando recém-coletado) salvo na pasta oficial Currículos do Google Drive e vinculado na Coluna O (Currículo (.docx)).',
    'Palavras-chave integradas organicamente: incorporar os termos relevantes de cada vaga no Resumo Profissional e em Competências e Ferramentas — NUNCA criar uma seção separada chamada "Palavras-Chave ATS" ou "Job ATS Keywords".',
    'Sem frases artificiais no resumo: não adicionar fechamentos genéricos como "Foco em ..." ou "Focus on ..." ao final do Resumo Profissional / Professional Summary.',
    'Sem duplicidade em Competências: eliminar repetições e sobreposições de termos na linha de Competências e Ferramentas / Skills & Tools (ex.: não repetir "Linux" junto de "Linux (Ubuntu Server, SSH)" nem "Excel" junto de "Excel (VBA)").',
    'Inglês B1 preservado: manter estritamente Inglês nível B1 (Intermediário) em todos os currículos e como critério realista no ranking de chances de aprovação.',
    'Privacidade no repositório público: remover telefone e e-mail pessoais dos currículos exibidos no dashboard público e validar a ausência de PII na suíte de testes.',
    'Idioma coerente por categoria: redigir em Português (PT-BR) para vagas do Brasil (TI e Não-TI) e em Inglês (EN) para vagas globais em dólar.',
  ],
};
