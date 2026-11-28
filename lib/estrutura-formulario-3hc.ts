
export type TipoPergunta =
  | "text"
  | "email"
  | "textarea"
  | "radio"
  | "checkbox"
  | "number"
  | "table";

export type OperadorCondicao =
  | "igual"
  | "diferente"
  | "inclui"
  | "incluiAlgum";

export interface CondicaoPergunta {
  perguntaId: string;
  operador: OperadorCondicao;
  valores: string[];
}

export interface Pergunta {
  id: string;
  titulo: string;
  tipo: TipoPergunta;
  opcoes?: string[];
  linhas?: string[];
  colunas?: string[];
  obrigatoria?: boolean;
  ajuda?: string;
  numero?: number;
  condicao?: CondicaoPergunta;
}
export interface Secao {
  id: string;
  titulo: string;
  descricao?: string;
  perguntas: Pergunta[];
}

export type RespostaFormulario =
  | string
  | string[]
  | null
  | undefined;

export type RespostasFormulario = Record<
  string,
  RespostaFormulario
>;

// =====================================================
// OPÇÕES REUTILIZÁVEIS
// =====================================================

export const SIM_NAO = [
  "Sim",
  "Não",
];

export const SIM_NAO_PARCIAL = [
  "Sim",
  "Parcialmente",
  "Não",
];

export const SIM_NAO_AVALIAR = [
  "Sim",
  "Não",
  "Sujeito a avaliação interna",
];

export const AVALIACAO_COORDENACAO = [
  "Muito boa",
  "Boa",
  "Razoável",
  "Insatisfatória",
  "Não dispõe de informação suficiente para avaliar",
];

// =====================================================
// ESTRUTURA OFICIAL DO FORMULÁRIO
// =====================================================

const SECOES_BASE: Secao[] = [

  {
    id: "secaoI",
    titulo: "I — IDENTIFICAÇÃO INSTITUCIONAL",
    descricao:
      "Esta secção destina-se exclusivamente à identificação da instituição e da respectiva unidade orgânica. Não é solicitada a identificação pessoal do respondente.",
    perguntas: [
      {
        id: "nomeOficialInstituicao",
        titulo: "Nome oficial da instituição",
        tipo: "text",
        obrigatoria: true,
      },
      {
        id: "contactoInstitucional",
        titulo: "Contacto telefónico institucional",
        tipo: "text",
        ajuda:
          "Indique um número de telefone oficial da instituição ou da unidade orgânica.",
      },
      {
        id: "emailInstitucional",
        titulo: "Correio electrónico institucional",
        tipo: "email",
        ajuda:
          "Indique o endereço electrónico oficial da instituição ou da unidade orgânica.",
      },
      {
        id: "departamento",
        titulo: "Departamento / Unidade Orgânica",
        tipo: "text",
        obrigatoria: true,
        ajuda:
          "Indique a direcção, departamento, vereação ou unidade orgânica a que se referem as respostas.",
      },
      {
        id: "unidadesAdministrativas",
        titulo:
          "Quantas unidades administrativas, seus serviços e responsabilidades integram a estrutura municipal, por categoria?",
        tipo: "table",
        linhas: [
          "Direcções",
          "Departamentos",
          "Repartições",
          "Gabinetes",
          "Vereações",
          "Outros serviços",
        ],
        colunas: ["Número / Descrição"],
      },
      {
        id: "organograma",
        titulo:
          "O Município dispõe de um organograma institucional actualizado ou necessita de apoio para a sua elaboração ou actualização?",
        tipo: "radio",
        opcoes: [
          "Dispõe de um organograma actualizado",
          "Dispõe de um organograma, mas necessita de actualização",
          "Não dispõe de um organograma e necessita de apoio para a sua elaboração",
        ],
      },
    ],
  },
  // ---------------------------------------------------
  // II — RECURSOS HUMANOS
  // ---------------------------------------------------

  {
    id: "secaoII",
    titulo: "II — RECURSOS HUMANOS E CAPACIDADE OPERACIONAL",
    perguntas: [
      {
        id: "totalFuncionarios",
        titulo:
          "Qual é o número total de funcionários do Município, discriminado por sexo e faixa etária?",
        tipo: "table",
        linhas: [
          "Total de funcionários",
          "Mulheres",
          "Homens",
          "Jovens",
        ],
        colunas: ["Número"],
      },
      {
        id: "escolaridadeFuncionarios",
        titulo:
          "Indique o número de funcionários correspondente a cada nível de escolaridade ou formação académica.",
        tipo: "table",
        linhas: [
          "Ensino básico",
          "Ensino secundário",
          "Técnico-profissional",
          "Licenciatura",
          "Mestrado",
          "Doutoramento",
          "Outros",
          "Total",
        ],
        colunas: ["Número de funcionários"],
      },
      {
        id: "necessidadeContratacao",
        titulo:
          "O Município identifica necessidades de contratação ou de reforço do quadro de pessoal em determinadas áreas ou unidades orgânicas?",
        tipo: "radio",
        opcoes: SIM_NAO,
      },
      {
        id: "areasContratacao",
        titulo:
          "Se sim, indique as áreas e o número estimado de funcionários necessários.",
        tipo: "textarea",
      },
      {
        id: "necessidadeFormacao",
        titulo:
          "O Conselho Municipal identifica necessidades de formação e capacitação dos seus funcionários?",
        tipo: "radio",
        opcoes: SIM_NAO,
      },
      {
        id: "areasFormacao",
        titulo:
          "Em caso afirmativo, indique as principais áreas de formação e capacitação necessárias.",
        tipo: "textarea",
      },
      {
        id: "planoFormacao",
        titulo:
          "O Conselho Municipal dispõe de um Plano de Formação e Capacitação dos Funcionários?",
        tipo: "radio",
        opcoes: SIM_NAO,
      },
      {
        id: "coordenacaoUnidades",
        titulo:
          "Como caracteriza a coordenação e a partilha de informação entre as diferentes unidades orgânicas?",
        tipo: "radio",
        opcoes: AVALIACAO_COORDENACAO,
      },
      {
        id: "dificuldadesCoordenacao",
        titulo: "Caso identifique dificuldades, indique-as.",
        tipo: "textarea",
      },
      {
        id: "recursosMateriais",
        titulo:
          "Os serviços municipais dispõem de recursos materiais e equipamentos suficientes para o seu funcionamento?",
        tipo: "radio",
        opcoes: SIM_NAO_PARCIAL,
      },
      {
        id: "equipamentosEmFalta",
        titulo:
          "Em caso de resposta parcial ou negativa, indique os principais recursos materiais e equipamentos em falta ou cuja disponibilidade é insuficiente.",
        tipo: "textarea",
      },
    ],
  },

  // ---------------------------------------------------
  // III — PLANEAMENTO
  // ---------------------------------------------------

  {
    id: "secaoIII",
    titulo: "III — PLANEAMENTO E GESTÃO ESTRATÉGICA",
    perguntas: [
      {
        id: "planoEstrategico",
        titulo:
          "O Município dispõe de um Plano Estratégico de Desenvolvimento Municipal aprovado ou em fase de elaboração?",
        tipo: "radio",
        opcoes: [
          "Sim, aprovado",
          "Sim, mas necessita de actualização",
          "Em elaboração",
          "Não dispõe",
        ],
      },
      {
        id: "prioridadesDesenvolvimento",
        titulo:
          "Quais são as principais prioridades de desenvolvimento do Município para os próximos três a cinco anos?",
        ajuda:
          "Indique as áreas ou sectores prioritários e, se possível, as respectivas acções previstas.",
        tipo: "textarea",
      },
      {
        id: "planosAnuais",
        titulo:
          "O Município dispõe de Planos Anuais de Actividades que definam objectivos, metas e indicadores de desempenho?",
        tipo: "radio",
        opcoes: SIM_NAO_PARCIAL,
      },
      {
        id: "obstaculosPrioridades",
        titulo:
          "Existem obstáculos ou dificuldades para a concretização das prioridades municipais?",
        tipo: "radio",
        opcoes: SIM_NAO,
      },
      {
        id: "constrangimentosPrioridades",
        titulo:
          "Em caso afirmativo, identifique os principais constrangimentos.",
        tipo: "textarea",
      },
      {
        id: "avaliacaoActividades",
        titulo:
          "O Município realiza avaliações periódicas do nível de execução das actividades e do cumprimento das metas estabelecidas?",
        tipo: "radio",
        opcoes: SIM_NAO_PARCIAL,
      },
    ],
  },

  // ---------------------------------------------------
  // IV — FINANÇAS
  // ---------------------------------------------------

  {
    id: "secaoIV",
    titulo: "IV — SITUAÇÃO FINANCEIRA E GESTÃO DE RECEITAS",
    descricao:
      "Esta secção deve ser preenchida pela unidade competente. O acesso aos dados financeiros está sujeito às autorizações institucionais.",
    perguntas: [
      {
        id: "orcamentoAnual",
        titulo:
          "O Município dispõe de um Orçamento Anual aprovado e realiza o acompanhamento da sua execução?",
        tipo: "radio",
        opcoes: SIM_NAO_PARCIAL,
      },
      {
        id: "fontesReceitasDespesas",
        titulo:
          "Quais são as principais fontes de arrecadação de receitas do Município e como são distribuídas pelas diferentes categorias de despesas operacionais?",
        tipo: "textarea",
      },
      {
        id: "eficienciaCobranca",
        titulo:
          "Como caracteriza o processo de cobrança de taxas, licenças e outras receitas municipais?",
        tipo: "radio",
        opcoes: [
          "Muito eficiente",
          "Eficiente",
          "Razoável",
          "Pouco eficiente",
          "Não dispõe de informação suficiente para avaliar",
        ],
      },
      {
        id: "dificuldadesCobranca",
        titulo: "Caso existam dificuldades, indique as principais.",
        tipo: "textarea",
      },
      {
        id: "controloReceitas",
        titulo:
          "Como são realizados os processos de cobrança e controlo das receitas municipais?",
        tipo: "radio",
        opcoes: [
          "Informatizados",
          "Parcialmente informatizados",
          "Manuais",
        ],
      },
      {
        id: "compromissosFinanceiros",
        titulo:
          "Existem compromissos financeiros ou pagamentos pendentes que condicionam a execução de projectos municipais?",
        tipo: "radio",
        opcoes: [
          "Sim",
          "Não",
          "A consultar",
        ],
      },
      {
        id: "medidasGestaoFinanceira",
        titulo:
          "Que medidas podem melhorar a arrecadação de receitas próprias e a eficiência da gestão financeira municipal?",
        tipo: "textarea",
      },
    ],
  },

  // ---------------------------------------------------
  // V — SERVIÇOS MUNICIPAIS
  // ---------------------------------------------------

  {
    id: "secaoV",
    titulo: "V — SERVIÇOS MUNICIPAIS E ATENDIMENTO AO CIDADÃO",
    perguntas: [
      {
        id: "servicosProcurados",
        titulo:
          "Quais são os serviços municipais mais procurados pelos munícipes?",
        tipo: "textarea",
      },
      {
        id: "qualidadeAtendimento",
        titulo:
          "Como caracteriza o atendimento prestado aos munícipes pelos diferentes serviços municipais?",
        tipo: "radio",
        opcoes: [
          "Muito bom",
          "Bom",
          "Razoável",
          "Insatisfatório",
        ],
      },
      {
        id: "dificuldadesAtendimento",
        titulo: "Caso existam dificuldades no atendimento, indique as principais.",
        tipo: "textarea",
      },
      {
        id: "acompanhamentoPedidos",
        titulo:
          "Os munícipes conseguem acompanhar o estado dos seus pedidos?",
        tipo: "radio",
        opcoes: SIM_NAO_PARCIAL,
      },
      {
        id: "reclamacoesSugestoes",
        titulo:
          "O Município dispõe de procedimentos ou canais estabelecidos para a recepção, registo e tratamento de reclamações e sugestões dos munícipes?",
        tipo: "radio",
        opcoes: SIM_NAO_PARCIAL,
      },
      {
        id: "canaisReclamacoes",
        titulo:
          "Caso existam, indique os principais canais ou mecanismos utilizados.",
        tipo: "textarea",
      },
      {
        id: "servicosDigitaisAbrangencia",
        titulo:
          "Como avalia o actual nível de funcionamento e abrangência dos serviços municipais disponibilizados por meios digitais?",
        tipo: "radio",
        opcoes: [
          "Abrangem todos os serviços municipais relevantes",
          "Abrangem a maioria dos serviços municipais",
          "Abrangem apenas alguns serviços municipais",
          "Estão disponíveis, mas com utilização limitada",
          "Não dispõe de informação suficiente para avaliar",
        ],
      },
      {
        id: "melhoriasServicosDigitais",
        titulo:
          "Indique os serviços digitais que necessitam de melhorias ou aperfeiçoamento, caso existam.",
        tipo: "textarea",
      },
      {
        id: "tresMelhoriasAtendimento",
        titulo:
          "Quais são as três principais melhorias necessárias para aprimorar o atendimento aos munícipes, incluindo a digitalização dos serviços municipais?",
        tipo: "table",
        linhas: [
          "Melhoria 1",
          "Melhoria 2",
          "Melhoria 3",
        ],
        colunas: ["Descrição"],
      },
    ],
  },

  // ---------------------------------------------------
  // VI — TECNOLOGIA
  // ---------------------------------------------------

  {
    id: "secaoVI",
    titulo: "VI — TECNOLOGIA, DIGITALIZAÇÃO E INOVAÇÃO",
    perguntas: [
      {
        id: "sistemasInformaticos",
        titulo:
          "Quais são os sistemas, programas e plataformas informáticas actualmente utilizados pelo Município nas suas actividades administrativas, financeiras e de prestação de serviços?",
        ajuda:
          "Indique o nome dos sistemas e a respectiva finalidade.",
        tipo: "textarea",
      },
      {
        id: "processosManuais",
        titulo:
          "Quais processos administrativos ainda são realizados manualmente ou em papel?",
        tipo: "textarea",
      },
      {
        id: "limitacoesTecnologicas",
        titulo:
          "Quais são as principais limitações ou constrangimentos tecnológicos identificados no funcionamento dos serviços municipais?",
        tipo: "checkbox",
        opcoes: [
          "Acesso à Internet e conectividade",
          "Computadores e equipamentos",
          "Segurança informática",
          "Manutenção e assistência técnica",
          "Sistemas informáticos desactualizados",
          "Outras",
        ],
      },
      {
        id: "outrasLimitacoesTecnologicas",
        titulo: "Outras limitações tecnológicas.",
        tipo: "textarea",
      },
      {
        id: "solucoesTecnologicas",
        titulo:
          "Quais são as soluções tecnológicas consideradas prioritárias para apoiar a modernização da gestão municipal e melhorar a prestação de serviços aos munícipes?",
        tipo: "checkbox",
        opcoes: [
          "Sistemas de gestão documental e arquivo digital",
          "Plataformas de prestação de serviços electrónicos",
          "Sistemas de gestão financeira e arrecadação de receitas",
          "Gestão de património, equipamentos e infra-estruturas",
          "Sistemas de planeamento e monitoria de projectos",
          "Plataformas de comunicação e participação dos munícipes",
          "Sistemas de promoção turística e divulgação do município",
          "Sistemas de análise de dados e apoio à tomada de decisões",
          "Automação de processos e aplicação de Inteligência Artificial",
          "Sistemas de gestão de recursos humanos",
          "Sistemas de informação geográfica e gestão territorial",
          "Outras",
        ],
      },
      {
        id: "outrasSolucoesTecnologicas",
        titulo: "Outras soluções tecnológicas.",
        tipo: "textarea",
      },
      {
        id: "requisitosTecnologicos",
        titulo:
          "Quais são os principais requisitos e condições necessários para a implementação e funcionamento de soluções tecnológicas no Município?",
        tipo: "textarea",
      },
      {
        id: "iniciativaPiloto",
        titulo:
          "O Município estaria disponível para participar numa iniciativa-piloto de modernização e transformação digital dos serviços municipais?",
        tipo: "radio",
        opcoes: SIM_NAO_AVALIAR,
      },
    ],
  },

  // ---------------------------------------------------
  // VII — DESENVOLVIMENTO ECONÓMICO
  // ---------------------------------------------------

  {
    id: "secaoVII",
    titulo: "VII — DESENVOLVIMENTO ECONÓMICO E ATRACÇÃO DE INVESTIMENTO",
    perguntas: [
      {
        id: "sectoresEconomicosPrioritarios",
        titulo:
          "Quais são os sectores económicos que o Município considera prioritários para impulsionar o desenvolvimento económico local?",
        tipo: "checkbox",
        opcoes: [
          "Agricultura e agropecuária",
          "Turismo e actividades turísticas",
          "Comércio e prestação de serviços",
          "Transportes, logística e mobilidade",
          "Indústria e transformação de produtos locais",
          "Tecnologia, inovação e empreendedorismo",
          "Cultura, património e eventos",
          "Construção civil e imobiliário",
          "Pesca e actividades relacionadas",
          "Outros",
        ],
      },
      {
        id: "outrosSectoresEconomicos",
        titulo: "Outros sectores económicos.",
        tipo: "textarea",
      },
      {
        id: "carteiraProjectos",
        titulo:
          "O Município dispõe de uma carteira estruturada de projectos prioritários para investimento e desenvolvimento local?",
        tipo: "radio",
        opcoes: [
          "Sim, devidamente estruturada",
          "Sim, mas ainda em fase de organização",
          "Em elaboração",
          "Não dispõe",
        ],
      },
      {
        id: "factoresInvestimento",
        titulo:
          "Quais são os principais factores que influenciam a atracção e concretização de investimentos no Município?",
        tipo: "checkbox",
        opcoes: [
          "Disponibilidade limitada de infra-estruturas básicas",
          "Acesso limitado a financiamento",
          "Insuficiência de informação sobre oportunidades de investimento",
          "Disponibilidade de terrenos para actividades económicas",
          "Condições de acesso e mobilidade",
          "Procedimentos administrativos e licenciamento",
          "Disponibilidade de mão-de-obra qualificada",
          "Falta de parcerias com o sector privado",
          "Outros",
        ],
      },
      {
        id: "outrasCondicoesInvestimento",
        titulo: "Outros factores relacionados com o investimento.",
        tipo: "textarea",
      },
      {
        id: "parceriasEconomicas",
        titulo:
          "O Município mantém parcerias ou acordos de cooperação com empresas, instituições financeiras ou organizações nacionais e internacionais no âmbito do desenvolvimento económico local?",
        tipo: "radio",
        opcoes: SIM_NAO_PARCIAL,
      },
      {
        id: "entidadesParceiras",
        titulo:
          "Em caso afirmativo, indique as principais entidades parceiras e as respectivas áreas de cooperação.",
        tipo: "textarea",
      },
      {
        id: "apoioConsultoriaEconomica",
        titulo:
          "Em que áreas o Município considera importante contar com o apoio de uma consultoria especializada para impulsionar o desenvolvimento económico local e promover a atracção de investimentos?",
        tipo: "checkbox",
        opcoes: [
          "Identificação e estruturação de oportunidades de investimento",
          "Elaboração de projectos e propostas de investimento",
          "Mobilização de investidores e parceiros estratégicos",
          "Estabelecimento de parcerias público-privadas",
          "Elaboração de estratégias de desenvolvimento económico local",
          "Promoção do potencial económico e turístico do Município",
          "Identificação de fontes de financiamento nacionais e internacionais",
          "Capacitação institucional para gestão e acompanhamento de investimentos",
          "Outras",
        ],
      },
      {
        id: "outrasAreasConsultoria",
        titulo: "Outras áreas de apoio consideradas relevantes.",
        tipo: "textarea",
      },
    ],
  },

  // ---------------------------------------------------
  // VIII — INFRA-ESTRUTURAS
  // ---------------------------------------------------

  {
    id: "secaoVIII",
    titulo: "VIII — INFRAESTRUTURAS, SERVIÇOS URBANOS E AMBIENTE",
    perguntas: [
      {
        id: "aguaSaneamento",
        titulo:
          "Quais são as principais necessidades e prioridades do Município nas áreas de abastecimento de água, saneamento e gestão de águas residuais?",
        tipo: "textarea",
      },
      {
        id: "residuosSolidos",
        titulo:
          "Como caracteriza actualmente o sistema de gestão de resíduos sólidos no Município e quais são as principais necessidades identificadas?",
        tipo: "textarea",
      },
      {
        id: "viasMobilidade",
        titulo:
          "Quais são as principais necessidades e prioridades do Município no domínio das vias de acesso e da mobilidade urbana?",
        tipo: "textarea",
      },
      {
        id: "necessidadesInfraestruturasUrbanas",
        titulo:
          "O Conselho Municipal identifica necessidades de melhoria ou intervenções prioritárias nas áreas de iluminação pública, mercados municipais e espaços públicos?",
        tipo: "radio",
        opcoes: SIM_NAO,
      },
      {
        id: "intervencoesUrbanas",
        titulo:
          "Em caso afirmativo, indique as principais necessidades e intervenções identificadas.",
        tipo: "textarea",
      },
      {
        id: "inventarioPatrimonio",
        titulo:
          "O Município possui um registo ou inventário actualizado das infra-estruturas, bens e demais património sob sua responsabilidade?",
        tipo: "radio",
        opcoes: SIM_NAO_PARCIAL,
      },
      {
        id: "planoManutencao",
        titulo:
          "O Município dispõe de um plano de manutenção preventiva das infra-estruturas, instalações e equipamentos municipais?",
        tipo: "radio",
        opcoes: SIM_NAO_PARCIAL,
      },
      {
        id: "intervencoesPrioritarias",
        titulo:
          "Quais são as principais intervenções em infra-estruturas e serviços urbanos que devem ser priorizadas nos próximos 12 a 24 meses?",
        tipo: "textarea",
      },
    ],
  },

  // ---------------------------------------------------
  // IX — PARCERIAS
  // ---------------------------------------------------

  {
    id: "secaoIX",
    titulo: "IX — PARCERIAS, FINANCIAMENTO E IMPLEMENTAÇÃO",
    perguntas: [
      {
        id: "projectosApoio",
        titulo:
          "Quais são os principais projectos municipais que necessitam de apoio técnico, financiamento ou estabelecimento de parcerias para a sua implementação?",
        tipo: "textarea",
      },
      {
        id: "parceirosPretendidos",
        titulo:
          "Que instituições ou parceiros nacionais e internacionais o Município pretende mobilizar para apoiar o seu desenvolvimento?",
        tipo: "textarea",
      },
      {
        id: "colaboracao3HC",
        titulo:
          "Em que áreas o Município pretende estabelecer colaboração com a 3HC Soluções Inteligentes?",
        tipo: "textarea",
      },
      {
        id: "modeloColaboracao",
        titulo:
          "Que modelo de colaboração considera mais adequado para responder às necessidades do Município?",
        tipo: "checkbox",
        opcoes: [
          "Diagnóstico institucional e recomendações",
          "Consultoria estratégica",
          "Desenvolvimento e implementação tecnológica",
          "Formação e capacitação",
          "Preparação de projectos para financiamento",
          "Monitoria e avaliação de projectos",
          "Mobilização de parceiros e investidores",
          "Outro",
        ],
      },
      {
        id: "outroModeloColaboracao",
        titulo: "Outro modelo de colaboração.",
        tipo: "textarea",
      },
    ],
  },

  // ---------------------------------------------------
  // X — PRIORIZAÇÃO
  // ---------------------------------------------------

  {
    id: "secaoX",
    titulo: "X — PRIORIZAÇÃO DAS NECESSIDADES",
    perguntas: [
      {
        id: "necessidadesImediatas",
        titulo:
          "Indique três necessidades que exigem intervenção imediata.",
        tipo: "table",
        linhas: [
          "Necessidade 1",
          "Necessidade 2",
          "Necessidade 3",
        ],
        colunas: ["Descrição"],
      },
      {
        id: "resultadosDozeMeses",
        titulo:
          "Que resultados o Município espera alcançar nos próximos 12 meses?",
        tipo: "textarea",
      },
    ],
  },

  // ---------------------------------------------------
  // XI — DOCUMENTAÇÃO
  // ---------------------------------------------------

  {
    id: "secaoXI",
    titulo: "XI — DOCUMENTAÇÃO DE SUPORTE",
    descricao:
      "Assinale os documentos disponíveis para consulta, mediante autorização.",
    perguntas: [
      {
        id: "documentosDisponiveis",
        titulo: "Documentos disponíveis",
        tipo: "checkbox",
        opcoes: [
          "Organograma e estatutos institucionais",
          "Plano estratégico ou plano de desenvolvimento municipal",
          "Plano anual de actividades",
          "Orçamento e relatórios de execução orçamental",
          "Relatórios anuais de actividades e contas",
          "Inventário de património e infra-estruturas",
          "Carteira de projectos prioritários",
          "Dados estatísticos municipais",
          "Relatórios de receitas, taxas e licenças",
          "Levantamento dos sistemas informáticos",
          "Relatórios de atendimento e reclamações",
          "Outros",
        ],
      },
      {
        id: "outrosDocumentos",
        titulo: "Outros documentos disponíveis.",
        tipo: "textarea",
      },
      {
        id: "documentosNecessarios",
        titulo: "Documentos ainda necessários.",
        tipo: "textarea",
      },
    ],
  },

  // ---------------------------------------------------
  // XII — OBSERVAÇÕES
  // ---------------------------------------------------

  {
    id: "secaoXII",
    titulo: "XII — OBSERVAÇÕES E RECOMENDAÇÕES",
    perguntas: [
      {
        id: "observacoesRecomendacoes",
        titulo:
          "Informações adicionais, desafios específicos ou propostas.",
        tipo: "textarea",
      },
    ],
  },
];

export function perguntaAplicavel3HC(
  pergunta: Pergunta,
  respostas: RespostasFormulario
): boolean {
  const condicao = pergunta.condicao;

  if (!condicao) return true;

  const resposta = respostas[condicao.perguntaId];

  if (
    resposta === null ||
    resposta === undefined ||
    resposta === ""
  ) {
    return false;
  }

  const valoresResposta = Array.isArray(resposta)
    ? resposta
    : [resposta];

  switch (condicao.operador) {
    case "igual":
      return valoresResposta.some(
        (valor) => condicao.valores.includes(valor)
      );

    case "diferente":
      return valoresResposta.every(
        (valor) => !condicao.valores.includes(valor)
      );

    case "inclui":
      return valoresResposta.some(
        (valor) => condicao.valores.includes(valor)
      );

    case "incluiAlgum":
      return condicao.valores.some(
        (valor) => valoresResposta.includes(valor)
      );

    default:
      return false;
  }
}

export function validarEstrutura3HC() {
  const perguntasCentrais = obterPerguntasCentrais3HC();

  const numeros = perguntasCentrais
    .map((pergunta) => pergunta.numero)
    .sort((a, b) => (a ?? 0) - (b ?? 0));

  const numeracaoCorrecta =
    numeros.length === TOTAL_PERGUNTAS_CENTRAIS_3HC &&
    numeros.every((numero, indice) => numero === indice + 1);

  const idsDuplicados = obterTodasPerguntas3HC()
    .map((pergunta) => pergunta.id)
    .filter(
      (id, indice, todos) => todos.indexOf(id) !== indice
    );

  return {
    valida:
      numeracaoCorrecta &&
      idsDuplicados.length === 0,

    totalSecoes: SECOES.length,
    totalPerguntasCentrais: perguntasCentrais.length,
    totalPerguntas: obterTodasPerguntas3HC().length,
    numeracaoCorrecta,
    idsDuplicados,
  };
}

/**
 * Devolve todas as perguntas que devem estar visíveis,
 * incluindo identificação e seguimentos aplicáveis.
 */
export function obterPerguntasVisiveis3HC(
  respostas: RespostasFormulario
): Pergunta[] {
  return obterTodasPerguntas3HC().filter((pergunta) =>
    perguntaAplicavel3HC(pergunta, respostas)
  );
}

/**
 * Devolve exclusivamente as 52 perguntas centrais,
 * ordenadas pela numeração oficial.
 */
export function obterPerguntasCentrais3HC(): Pergunta[] {
  return obterTodasPerguntas3HC()
    .filter(
      (pergunta) => pergunta.numero !== undefined
    )
    .sort(
      (a, b) => (a.numero ?? 0) - (b.numero ?? 0)
    );
}

/**
 * Devolve as perguntas centrais aplicáveis.
 *
 * Actualmente as 52 perguntas são centrais e não
 * dependem de condições de seguimento.
 */
export function obterPerguntasCentraisAplicaveis3HC(
  respostas: RespostasFormulario
): Pergunta[] {
  return obterPerguntasCentrais3HC().filter((pergunta) =>
    perguntaAplicavel3HC(pergunta, respostas)
  );
}

/**
 * Total oficial de perguntas centrais.
 */
export const TOTAL_PERGUNTAS_CENTRAIS_3HC = 52;

/**
 * Devolve um resumo da estrutura oficial.
 */
export function obterResumoEstrutura3HC() {
  const perguntas = obterTodasPerguntas3HC();
  const centrais = obterPerguntasCentrais3HC();

  return {
    totalSecoes: SECOES.length,

    // Todas as perguntas, incluindo identificação e seguimentos.
    totalPerguntas: perguntas.length,

    // Apenas as 52 perguntas oficiais.
    totalPerguntasCentrais: centrais.length,

    totalPerguntasSeguimento: perguntas.filter(
      (pergunta) => pergunta.condicao !== undefined
    ).length,

    perguntasObrigatorias: perguntas.filter(
      (pergunta) => pergunta.obrigatoria
    ).length,

    perguntasEscolhaUnica: perguntas.filter(
      (pergunta) => pergunta.tipo === "radio"
    ).length,

    perguntasMultiplaEscolha: perguntas.filter(
      (pergunta) => pergunta.tipo === "checkbox"
    ).length,

    perguntasAbertas: perguntas.filter(
      (pergunta) =>
        pergunta.tipo === "text" ||
        pergunta.tipo === "textarea"
    ).length,

    perguntasEstruturadas: perguntas.filter(
      (pergunta) => pergunta.tipo === "table"
    ).length,
  };
}

// =====================================================
// NUMERAÇÃO OFICIAL DAS 52 PERGUNTAS CENTRAIS
// =====================================================

const NUMEROS_PERGUNTAS_CENTRAIS: Record<string, number> = {
  // I — IDENTIFICAÇÃO INSTITUCIONAL
  unidadesAdministrativas: 1,
  organograma: 2,

  // II — RECURSOS HUMANOS
  totalFuncionarios: 3,
  escolaridadeFuncionarios: 4,
  necessidadeContratacao: 5,
  necessidadeFormacao: 6,
  planoFormacao: 7,
  coordenacaoUnidades: 8,
  recursosMateriais: 9,

  // III — PLANEAMENTO
  planoEstrategico: 10,
  prioridadesDesenvolvimento: 11,
  planosAnuais: 12,
  obstaculosPrioridades: 13,
  avaliacaoActividades: 14,

  // IV — FINANÇAS
  orcamentoAnual: 15,
  fontesReceitasDespesas: 16,
  eficienciaCobranca: 17,
  controloReceitas: 18,
  compromissosFinanceiros: 19,
  medidasGestaoFinanceira: 20,

  // V — SERVIÇOS MUNICIPAIS
  servicosProcurados: 21,
  qualidadeAtendimento: 22,
  acompanhamentoPedidos: 23,
  reclamacoesSugestoes: 24,
  servicosDigitaisAbrangencia: 25,
  tresMelhoriasAtendimento: 26,

  // VI — TECNOLOGIA
  sistemasInformaticos: 27,
  processosManuais: 28,
  limitacoesTecnologicas: 29,
  solucoesTecnologicas: 30,
  requisitosTecnologicos: 31,
  iniciativaPiloto: 32,

  // VII — DESENVOLVIMENTO ECONÓMICO
  sectoresEconomicosPrioritarios: 33,
  carteiraProjectos: 34,
  factoresInvestimento: 35,
  parceriasEconomicas: 36,
  apoioConsultoriaEconomica: 37,

  // VIII — INFRA-ESTRUTURAS
  aguaSaneamento: 38,
  residuosSolidos: 39,
  viasMobilidade: 40,
  necessidadesInfraestruturasUrbanas: 41,
  inventarioPatrimonio: 42,
  planoManutencao: 43,
  intervencoesPrioritarias: 44,

  // IX — PARCERIAS
  projectosApoio: 45,
  parceirosPretendidos: 46,
  colaboracao3HC: 47,
  modeloColaboracao: 48,

  // X — PRIORIZAÇÃO
  necessidadesImediatas: 49,
  resultadosDozeMeses: 50,

  // XI — DOCUMENTAÇÃO
  documentosDisponiveis: 51,

  // XII — OBSERVAÇÕES
  observacoesRecomendacoes: 52,
};

// =====================================================
// CONDIÇÕES DAS PERGUNTAS DE SEGUIMENTO
// =====================================================

const CONDICOES_PERGUNTAS: Record<string, CondicaoPergunta> = {
  areasContratacao: {
    perguntaId: "necessidadeContratacao",
    operador: "igual",
    valores: ["Sim"],
  },

  areasFormacao: {
    perguntaId: "necessidadeFormacao",
    operador: "igual",
    valores: ["Sim"],
  },

  dificuldadesCoordenacao: {
    perguntaId: "coordenacaoUnidades",
    operador: "incluiAlgum",
    valores: ["Razoável", "Insatisfatória"],
  },

  equipamentosEmFalta: {
    perguntaId: "recursosMateriais",
    operador: "incluiAlgum",
    valores: ["Parcialmente", "Não"],
  },

  constrangimentosPrioridades: {
    perguntaId: "obstaculosPrioridades",
    operador: "igual",
    valores: ["Sim"],
  },

  dificuldadesCobranca: {
    perguntaId: "eficienciaCobranca",
    operador: "incluiAlgum",
    valores: ["Razoável", "Pouco eficiente"],
  },

  dificuldadesAtendimento: {
    perguntaId: "qualidadeAtendimento",
    operador: "incluiAlgum",
    valores: ["Razoável", "Insatisfatório"],
  },

  canaisReclamacoes: {
    perguntaId: "reclamacoesSugestoes",
    operador: "incluiAlgum",
    valores: ["Sim", "Parcialmente"],
  },

  outrasLimitacoesTecnologicas: {
    perguntaId: "limitacoesTecnologicas",
    operador: "inclui",
    valores: ["Outras"],
  },

  outrasSolucoesTecnologicas: {
    perguntaId: "solucoesTecnologicas",
    operador: "inclui",
    valores: ["Outras"],
  },

  outrosSectoresEconomicos: {
    perguntaId: "sectoresEconomicosPrioritarios",
    operador: "inclui",
    valores: ["Outros"],
  },

  outrasCondicoesInvestimento: {
    perguntaId: "factoresInvestimento",
    operador: "inclui",
    valores: ["Outros"],
  },

  entidadesParceiras: {
    perguntaId: "parceriasEconomicas",
    operador: "incluiAlgum",
    valores: ["Sim", "Parcialmente"],
  },

  outrasAreasConsultoria: {
    perguntaId: "apoioConsultoriaEconomica",
    operador: "inclui",
    valores: ["Outras"],
  },

  intervencoesUrbanas: {
    perguntaId: "necessidadesInfraestruturasUrbanas",
    operador: "igual",
    valores: ["Sim"],
  },

  outroModeloColaboracao: {
    perguntaId: "modeloColaboracao",
    operador: "inclui",
    valores: ["Outro"],
  },

  outrosDocumentos: {
    perguntaId: "documentosDisponiveis",
    operador: "inclui",
    valores: ["Outros"],
  },
};

// =====================================================
// ESTRUTURA OFICIAL ENRIQUECIDA
// =====================================================

export const SECOES: Secao[] = SECOES_BASE.map((secao) => ({
  ...secao,
  perguntas: secao.perguntas.map((pergunta) => ({
    ...pergunta,
    numero: NUMEROS_PERGUNTAS_CENTRAIS[pergunta.id],
    condicao: CONDICOES_PERGUNTAS[pergunta.id],
  })),
}));


// =====================================================
// PERGUNTAS AUTORIZADAS PARA ANEXOS
// =====================================================

export const PERGUNTAS_COM_ANEXOS = [
  "organograma",
  "planoFormacao",
  "planoEstrategico",
  "planosAnuais",
  "carteiraProjectos",
  "inventarioPatrimonio",
  "planoManutencao",
  "projectosApoio",
  "documentosDisponiveis",
] as const;

export type PerguntaComAnexo =
  (typeof PERGUNTAS_COM_ANEXOS)[number];

export function permiteAnexo3HC(
  perguntaId: string
): boolean {
  return (
    PERGUNTAS_COM_ANEXOS as readonly string[]
  ).includes(perguntaId);
}

// =====================================================
// FUNÇÕES AUXILIARES DA ESTRUTURA
// =====================================================

/**
 * Procura uma pergunta pelo seu identificador.
 */
export function obterPergunta3HC(
  id: string
): Pergunta | undefined {
  for (const secao of SECOES) {
    const pergunta = secao.perguntas.find(
      (item) => item.id === id
    );

    if (pergunta) return pergunta;
  }

  return undefined;
}

/**
 * Procura a secção à qual uma pergunta pertence.
 */
export function obterSecaoPergunta3HC(
  id: string
): Secao | undefined {
  return SECOES.find((secao) =>
    secao.perguntas.some(
      (pergunta) => pergunta.id === id
    )
  );
}

/**
 * Devolve todas as perguntas do formulário.
 */
export function obterTodasPerguntas3HC(): Pergunta[] {
  return SECOES.flatMap(
    (secao) => secao.perguntas
  );
}
