
"use client";

import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import FormularioHeader from "./FormularioHeader";
import FormularioSucesso from "./FormularioSucesso";
import LoginPrivado from "./LoginPrivado";

import PainelDiagnostico from "./PainelDiagnostico";
import AvaliacaoIndividual from "./AvaliacaoIndividual";
import ComparacaoRespostas from "./ComparacaoRespostas";
import RelatorioDiagnostico from "./RelatorioDiagnostico";

// =====================================================
// TIPOS
// =====================================================

export type Idioma = "pt" | "en";

type TipoPergunta =
  | "text"
  | "email"
  | "textarea"
  | "radio"
  | "checkbox"
  | "number"
  | "table";

interface Pergunta {
  id: string;
  titulo: string;
  tipo: TipoPergunta;
  opcoes?: string[];
  linhas?: string[];
  colunas?: string[];
  obrigatoria?: boolean;
  ajuda?: string;
}

interface Secao {
  id: string;
  titulo: string;
  descricao?: string;
  perguntas: Pergunta[];
}

type Respostas = Record<string, string | string[]>;

export interface PrioridadeEstrategica {
  prioridade: string;
  areaIntervencao: string;
}

export interface FormularioData {
  nome: string;
  cargo: string;
  instituicao: string;
  departamento: string;
  email: string;
  telefone: string;
  funcao: string;
  assinaturaResponsavel: string;
  dataPreenchimento: string;

  respostas: Respostas;

  nomeValidador: string;
  cargoValidador: string;
  assinatura: string;
  dataValidacao: string;

  nomeConsultor: string;
  cargoConsultor: string;
  assinaturaConsultor: string;
  dataValidacaoConsultor: string;
}

// =====================================================
// OPÇÕES AUXILIARES
// =====================================================

const SIM_NAO = [
  "Sim",
  "Não",
];

const SIM_NAO_PARCIAL = [
  "Sim",
  "Parcialmente",
  "Não",
];

const SIM_NAO_AVALIAR = [
  "Sim",
  "Não",
  "Sujeito a avaliação interna",
];

const NAO_DISPOE = [
  "Muito boa",
  "Boa",
  "Razoável",
  "Insatisfatória",
  "Não dispõe de informação suficiente para avaliar",
];

// =====================================================
// QUESTIONÁRIO — 12 SECÇÕES
// =====================================================

const SECOES: Secao[] = [
  // ---------------------------------------------------
  // I — IDENTIFICAÇÃO INSTITUCIONAL
  // ---------------------------------------------------

  
  {
    id: "secaoI",
    titulo: "I — IDENTIFICAÇÃO INSTITUCIONAL",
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
        id: "unidadesAdministrativas",
        titulo:
          "1. Quantas unidades administrativas, seus serviços e responsabilidades integram a estrutura municipal, por categoria?",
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
          "2. O Município dispõe de um organograma institucional actualizado ou necessita de apoio para a sua elaboração ou actualização?",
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
          "3. Qual é o número total de funcionários do Município, discriminado por sexo e faixa etária?",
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
          "4. Indique o número de funcionários correspondente a cada nível de escolaridade ou formação académica.",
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
          "5. O Município identifica necessidades de contratação ou de reforço do quadro de pessoal em determinadas áreas ou unidades orgânicas?",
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
          "6.	O Conselho Municipal identifica necessidades de formação e capacitação dos seus funcionários para melhorar o desempenho das suas funções e a qualidade dos serviços prestados?",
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
          "7. O Conselho Municipal dispõe de um Plano de Formação e Capacitação dos Funcionários?",
        tipo: "radio",
        opcoes: SIM_NAO,
      },
      {
        id: "coordenacaoUnidades",
        titulo:
          "8. Como caracteriza a coordenação e a partilha de informação entre as diferentes unidades orgânicas?",
        tipo: "radio",
        opcoes: NAO_DISPOE,
      },
      {
        id: "dificuldadesCoordenacao",
        titulo:
          "Caso identifique dificuldades, indique-as.",
        tipo: "textarea",
      },
      {
        id: "recursosMateriais",
        titulo:
          "9. Os serviços municipais dispõem de recursos materiais e equipamentos suficientes para o seu funcionamento?",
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
          "10. O Município dispõe de um Plano Estratégico de Desenvolvimento Municipal aprovado ou em fase de elaboração?",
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
          "11. Quais são as principais prioridades de desenvolvimento do Município para os próximos três a cinco anos?",
        ajuda:
          "Indique as áreas ou sectores prioritários e, se possível, as respectivas acções previstas.",
        tipo: "textarea",
      },
      {
        id: "planosAnuais",
        titulo:
          "12. O Município dispõe de Planos Anuais de Actividades que definam objectivos, metas e indicadores de desempenho?",
        tipo: "radio",
        opcoes: SIM_NAO_PARCIAL,
      },
      {
        id: "obstaculosPrioridades",
        titulo:
          "13. Existem obstáculos ou dificuldades para a concretização das prioridades municipais?",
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
          "14. O Município realiza avaliações periódicas do nível de execução das actividades e do cumprimento das metas estabelecidas?",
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
          "15. O Município dispõe de um Orçamento Anual aprovado e realiza o acompanhamento da sua execução?",
        tipo: "radio",
        opcoes: SIM_NAO_PARCIAL,
      },
      {
        id: "fontesReceitasDespesas",
        titulo:
          "16. Quais são as principais fontes de arrecadação de receitas do Município e como são distribuídas pelas diferentes categorias de despesas operacionais?",
        tipo: "textarea",
      },
      {
        id: "eficienciaCobranca",
        titulo:
          "17. Como caracteriza o processo de cobrança de taxas, licenças e outras receitas municipais?",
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
        titulo:
          "Caso existam dificuldades, indique as principais.",
        tipo: "textarea",
      },
      {
        id: "controloReceitas",
        titulo:
          "18. Como são realizados os processos de cobrança e controlo das receitas municipais?",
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
          "19. Existem compromissos financeiros ou pagamentos pendentes que condicionam a execução de projectos municipais?",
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
          "20. Que medidas podem melhorar a arrecadação de receitas próprias e a eficiência da gestão financeira municipal?",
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
          "21. Quais são os serviços municipais mais procurados pelos munícipes?",
        tipo: "textarea",
      },
      {
        id: "qualidadeAtendimento",
        titulo:
          "22. Como caracteriza o atendimento prestado aos munícipes pelos diferentes serviços municipais?",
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
        titulo:
          "Caso existam dificuldades no atendimento, indique as principais.",
        tipo: "textarea",
      },
      {
        id: "acompanhamentoPedidos",
        titulo:
          "23. Os munícipes conseguem acompanhar o estado dos seus pedidos?",
        tipo: "radio",
        opcoes: SIM_NAO_PARCIAL,
      },
      {
        id: "reclamacoesSugestoes",
        titulo:
          "24. O Município dispõe de procedimentos ou canais estabelecidos para a recepção, registo e tratamento de reclamações e sugestões dos munícipes?",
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
          "25. Como avalia o actual nível de funcionamento e abrangência dos serviços municipais disponibilizados por meios digitais?",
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
          "26. Quais são as três principais melhorias necessárias para aprimorar o atendimento aos munícipes, incluindo a digitalização dos serviços municipais?",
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
          "27. Quais são os sistemas, programas e plataformas informáticas actualmente utilizados pelo Município nas suas actividades administrativas, financeiras e de prestação de serviços?",
        ajuda:
          "Indique o nome dos sistemas e a respectiva finalidade.",
        tipo: "textarea",
      },
      {
        id: "processosManuais",
        titulo:
          "28. Quais processos administrativos ainda são realizados manualmente ou em papel?",
        tipo: "textarea",
      },
      {
        id: "limitacoesTecnologicas",
        titulo:
          "29. Quais são as principais limitações ou constrangimentos tecnológicos identificados no funcionamento dos serviços municipais?",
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
          "30. Quais são as soluções tecnológicas consideradas prioritárias para apoiar a modernização da gestão municipal e melhorar a prestação de serviços aos munícipes?",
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
          "31. Quais são os principais requisitos e condições necessários para a implementação e funcionamento de soluções tecnológicas no Município?",
        tipo: "textarea",
      },
      {
        id: "iniciativaPiloto",
        titulo:
          "32. O Município estaria disponível para participar numa iniciativa-piloto de modernização e transformação digital dos serviços municipais?",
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
          "33. Quais são os sectores económicos que o Município considera prioritários para impulsionar o desenvolvimento económico local?",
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
          "34. O Município dispõe de uma carteira estruturada de projectos prioritários para investimento e desenvolvimento local?",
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
          "35. Quais são os principais factores que influenciam a atracção e concretização de investimentos no Município?",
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
          "36. O Município mantém parcerias ou acordos de cooperação com empresas, instituições financeiras ou organizações nacionais e internacionais no âmbito do desenvolvimento económico local?",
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
          "37. Em que áreas o Município considera importante contar com o apoio de uma consultoria especializada para impulsionar o desenvolvimento económico local e promover a atracção de investimentos?",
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
          "38. Quais são as principais necessidades e prioridades do Município nas áreas de abastecimento de água, saneamento e gestão de águas residuais?",
        tipo: "textarea",
      },
      {
        id: "residuosSolidos",
        titulo:
          "39. Como caracteriza actualmente o sistema de gestão de resíduos sólidos no Município e quais são as principais necessidades identificadas?",
        tipo: "textarea",
      },
      {
        id: "viasMobilidade",
        titulo:
          "40. Quais são as principais necessidades e prioridades do Município no domínio das vias de acesso e da mobilidade urbana?",
        tipo: "textarea",
      },
      {
        id: "necessidadesInfraestruturasUrbanas",
        titulo:
          "41. O Conselho Municipal identifica necessidades de melhoria ou intervenções prioritárias nas áreas de iluminação pública, mercados municipais e espaços públicos?",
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
          "42. O Município possui um registo ou inventário actualizado das infra-estruturas, bens e demais património sob sua responsabilidade?",
        tipo: "radio",
        opcoes: SIM_NAO_PARCIAL,
      },
      {
        id: "planoManutencao",
        titulo:
          "43. O Município dispõe de um plano de manutenção preventiva das infra-estruturas, instalações e equipamentos municipais?",
        tipo: "radio",
        opcoes: SIM_NAO_PARCIAL,
      },
      {
        id: "intervencoesPrioritarias",
        titulo:
          "44. Quais são as principais intervenções em infra-estruturas e serviços urbanos que devem ser priorizadas nos próximos 12 a 24 meses?",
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
          "45. Quais são os principais projectos municipais que necessitam de apoio técnico, financiamento ou estabelecimento de parcerias para a sua implementação?",
        tipo: "textarea",
      },
      {
        id: "parceirosPretendidos",
        titulo:
          "46. Que instituições ou parceiros nacionais e internacionais o Município pretende mobilizar para apoiar o seu desenvolvimento?",
        tipo: "textarea",
      },
      {
        id: "colaboracao3HC",
        titulo:
          "47. Em que áreas o Município pretende estabelecer colaboração com a 3HC Soluções Inteligentes?",
        tipo: "textarea",
      },
      {
        id: "modeloColaboracao",
        titulo:
          "48. Que modelo de colaboração considera mais adequado para responder às necessidades do Município?",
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
          "49. Indique três necessidades que exigem intervenção imediata.",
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
          "50. Que resultados o Município espera alcançar nos próximos 12 meses?",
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
      "51. Assinale os documentos disponíveis para consulta, mediante autorização.",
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
          "52. Informações adicionais, desafios específicos ou propostas.",
        tipo: "textarea",
      },
    ],
  },
];

// =====================================================
// PERGUNTAS AUTORIZADAS PARA RECEBER DOCUMENTOS
// =====================================================

const PERGUNTAS_COM_ANEXOS = [
  // I — IDENTIFICAÇÃO INSTITUCIONAL
 // "unidadesAdministrativas",
  "organograma",

  // II — RECURSOS HUMANOS
  //"totalFuncionarios",
  //"escolaridadeFuncionarios",
  "planoFormacao",


  // III — PLANEAMENTO
  "planoEstrategico",
  "planosAnuais",

  // IV — FINANÇAS
 // "orcamentoAnual",
  //"fontesReceitasDespesas",
  //"controloReceitas",

  // V — SERVIÇOS MUNICIPAIS
 // "reclamacoesSugestoes",

  // VI — TECNOLOGIA
  //"sistemasInformaticos",

  // VII — DESENVOLVIMENTO ECONÓMICO
  "carteiraProjectos",
 // "parceriasEconomicas",

  // VIII — INFRA-ESTRUTURAS
  "inventarioPatrimonio",
  "planoManutencao",

  // IX — PARCERIAS
  "projectosApoio",

  // XI — DOCUMENTAÇÃO
  "documentosDisponiveis",
] as const;

const PERGUNTAS_COM_ANEXOS_SET = new Set<string>(
  PERGUNTAS_COM_ANEXOS
);

// =====================================================
// ESTADO INICIAL
// =====================================================

const criarFormularioInicial = (): FormularioData => ({
  nome: "",
  cargo: "",
  instituicao: "Município da Vila de Namaacha",
  departamento: "",
  email: "",
  telefone: "",
  funcao: "",
  assinaturaResponsavel: "",
  dataPreenchimento: "",

  respostas: {},

  nomeValidador: "",
  cargoValidador: "",
  assinatura: "",
  dataValidacao: "",

  nomeConsultor: "",
  cargoConsultor: "",
  assinaturaConsultor: "",
  dataValidacaoConsultor: "",
});

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function Formulario3HC() {
  const [idioma, setIdioma] = useState<Idioma>("pt");

  const [formData, setFormData] = useState<FormularioData>(
    criarFormularioInicial
  );

  const [enviando, setEnviando] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [erro, setErro] = useState("");

  const [mostrarLogin, setMostrarLogin] = useState(false);
  const [privadoAutenticado, setPrivadoAutenticado] = useState(false);
  const [verificandoSessao, setVerificandoSessao] = useState(true);
  const [terminandoSessao, setTerminandoSessao] = useState(false);

  const [anexos, setAnexos] = useState< Record<string, File[]>>({});

const [formularioCriadoId, setFormularioCriadoId] =
  useState<number | null>(null);

  const [moduloActivo, setModuloActivo] = useState<
    "painel" | "individual" | "comparacao" | "relatorio"
  >("painel");

  const t = {
    pt: {
      titulo: "Inquérito de Diagnóstico Estratégico Institucional",
      descricao: "Município da Vila de Namaacha",
      enviar: "Submeter inquérito",
      enviando: "A submeter...",
      login: "Acesso privado",
      sair: "Terminar sessão",
      painel: "Painel de diagnóstico",
      individual: "Avaliação individual",
      comparacao: "Comparação de respostas",
      relatorio: "Relatório de diagnóstico",
      erroEnvio: "Não foi possível enviar o inquérito.",
    },
    en: {
      titulo: "Institutional Strategic Diagnostic Survey",
      descricao: "Municipality of Vila de Namaacha",
      enviar: "Submit survey",
      enviando: "Submitting...",
      login: "Private access",
      sair: "Log out",
      painel: "Diagnostic dashboard",
      individual: "Individual assessment",
      comparacao: "Response comparison",
      relatorio: "Diagnostic report",
      erroEnvio: "The survey could not be submitted.",
    },
  }[idioma];

  // ===================================================
  // ACTUALIZAR IDENTIFICAÇÃO
  // ===================================================

  const updateField = useCallback(
    (field: keyof FormularioData, value: string) => {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));
    },
    []
  );

  // ===================================================
  // ACTUALIZAR RESPOSTAS
  // ===================================================

  const updateResposta = useCallback(
    (id: string, value: string | string[]) => {
      setFormData((prev) => ({
        ...prev,
        respostas: {
          ...prev.respostas,
          [id]: value,
        },
      }));
    },
    []
  );

  const toggleResposta = useCallback(
    (id: string, opcao: string) => {
      setFormData((prev) => {
        const actual = prev.respostas[id];

        const valores = Array.isArray(actual)
          ? actual
          : [];

        const updated = valores.includes(opcao)
          ? valores.filter((item) => item !== opcao)
          : [...valores, opcao];

        return {
          ...prev,
          respostas: {
            ...prev.respostas,
            [id]: updated,
          },
        };
      });
    },
    []
  );


  // ===================================================
// GESTÃO DOS ANEXOS POR PERGUNTA
// ===================================================

const adicionarAnexos = useCallback(
  (perguntaId: string, ficheiros: FileList | null) => {
    if (!ficheiros) return;

    const novosFicheiros = Array.from(ficheiros);

    const tiposPermitidos = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    const tamanhoMaximo = 10 * 1024 * 1024;

    const invalidos = novosFicheiros.filter(
      (ficheiro) =>
        !tiposPermitidos.includes(ficheiro.type) ||
        ficheiro.size > tamanhoMaximo
    );

    if (invalidos.length > 0) {
      setErro(
        "São permitidos apenas documentos PDF, JPG e PNG, até 10 MB por ficheiro."
      );
      return;
    }

    setErro("");

    setAnexos((prev) => {
      const existentes = prev[perguntaId] ?? [];

      const novos = novosFicheiros.filter(
        (novo) =>
          !existentes.some(
            (existente) =>
              existente.name === novo.name &&
              existente.size === novo.size &&
              existente.lastModified === novo.lastModified
          )
      );

      return {
        ...prev,
        [perguntaId]: [...existentes, ...novos],
      };
    });
  },
  []
);

const removerAnexo = useCallback(
  (perguntaId: string, indice: number) => {
    setAnexos((prev) => ({
      ...prev,
      [perguntaId]: (prev[perguntaId] ?? []).filter(
        (_, i) => i !== indice
      ),
    }));
  },
  []
);
  // ===================================================
  // SESSÃO PRIVADA
  // ===================================================

  const verificarSessao = useCallback(async () => {
    try {
      const response = await fetch("/api/diagnostico", {
        method: "GET",
        cache: "no-store",
        credentials: "include",
      });

      setPrivadoAutenticado(response.ok);
    } catch {
      setPrivadoAutenticado(false);
    } finally {
      setVerificandoSessao(false);
    }
  }, []);

  useEffect(() => {
    void verificarSessao();
  }, [verificarSessao]);

  const abrirPrivado = () => {
    setMostrarLogin(true);
  };

  const fecharPrivado = () => {
    setMostrarLogin(false);
  };

  const loginSucesso = async () => {
    setMostrarLogin(false);
    setVerificandoSessao(true);

    await verificarSessao();
  };

  const sairPrivado = async () => {
    if (terminandoSessao) return;

    setTerminandoSessao(true);
    setErro("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(
          "Não foi possível terminar a sessão."
        );
      }

      setPrivadoAutenticado(false);
      setModuloActivo("painel");
    } catch (error) {
      console.error("Erro ao terminar sessão:", error);
      setErro("Não foi possível terminar a sessão privada.");
    } finally {
      setTerminandoSessao(false);
    }
  };

  // ===================================================
  // ENVIO DO INQUÉRITO
  // ===================================================

 // ===================================================
// ENVIO DO INQUÉRITO E DOCUMENTOS
// ===================================================

const handleSubmit = async (
  event: React.FormEvent<HTMLFormElement>
) => {
  event.preventDefault();

  if (enviando) return;

  setErro("");

  // Validar email institucional
  const emailInstitucional =
    formData.respostas.emailInstitucional;

  if (
    typeof emailInstitucional === "string" &&
    emailInstitucional.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      emailInstitucional.trim()
    )
  ) {
    setErro(
      "Introduza um endereço de correio electrónico institucional válido."
    );
    return;
  }

  // Validar perguntas obrigatórias
  for (const secao of SECOES) {
    for (const pergunta of secao.perguntas) {
      if (!pergunta.obrigatoria) continue;

      const resposta = formData.respostas[pergunta.id];

      if (
        !resposta ||
        (typeof resposta === "string" &&
          !resposta.trim()) ||
        (Array.isArray(resposta) &&
          resposta.length === 0)
      ) {
        setErro(
          `Responda à pergunta: ${pergunta.titulo}`
        );
        return;
      }
    }
  }

  setEnviando(true);

  try {
    let idFormulario = formularioCriadoId;

    // -----------------------------------------------
    // 1. REGISTAR O INQUÉRITO
    // -----------------------------------------------

    if (!idFormulario) {
     const payload = {
  nome: formData.nome.trim(),
  cargo: formData.cargo.trim(),
  funcao: formData.funcao.trim(),

  instituicao: String(
    formData.respostas.nomeOficialInstituicao ?? ""
  ).trim(),

  departamento: formData.departamento.trim(),

  email: formData.email.trim(),
  telefone: formData.telefone.trim(),

  assinaturaResponsavel:
    formData.assinaturaResponsavel.trim(),

  dataPreenchimento: new Date().toISOString(),

  respostas: formData.respostas,
};
      const response = await fetch("/api/formularios", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const resultado = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          resultado?.error ||
            resultado?.mensagem ||
            t.erroEnvio
        );
      }

      idFormulario = Number(resultado?.formulario?.id);

      if (!Number.isInteger(idFormulario) || idFormulario <= 0) {
        throw new Error(
          "O servidor não devolveu um identificador válido para o inquérito."
        );
      }

      setFormularioCriadoId(idFormulario);
    }

    // -----------------------------------------------
    // 2. ENVIAR DOCUMENTOS
    // -----------------------------------------------

    const existemAnexos = Object.values(anexos).some(
      (lista) => lista.length > 0
    );

    if (existemAnexos) {
      const dadosAnexos = new FormData();

      dadosAnexos.append(
        "formularioId",
        String(idFormulario)
      );

      for (const [perguntaId, lista] of Object.entries(anexos)) {
        for (const ficheiro of lista) {
          dadosAnexos.append("perguntaId", perguntaId);
          dadosAnexos.append("ficheiro", ficheiro);
        }
      }

      const respostaAnexos = await fetch(
        `/api/formularios/${idFormulario}/documentos`,
        {
          method: "POST",
          body: dadosAnexos,
          credentials: "include",
        }
      );

      const resultadoAnexos = await respostaAnexos
        .json()
        .catch(() => null);

      if (!respostaAnexos.ok) {
        throw new Error(
          resultadoAnexos?.error ||
            "O inquérito foi registado, mas não foi possível enviar todos os documentos. Pode tentar novamente."
        );
      }
    }

    // -----------------------------------------------
    // 3. CONCLUIR
    // -----------------------------------------------

    setSubmitted(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  } catch (error) {
    console.error(
      "Erro ao submeter inquérito:",
      error
    );

    setErro(
      error instanceof Error
        ? error.message
        : t.erroEnvio
    );
  } finally {
    setEnviando(false);
  }
};

  // ===================================================
  // REINICIAR FORMULÁRIO
  // ===================================================

const resetForm = () => {
  setFormData(criarFormularioInicial());
  setAnexos({});
  setFormularioCriadoId(null);
  setSubmitted(false);
  setErro("");

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
};

  // ===================================================
  // ESTILOS
  // ===================================================

  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100";

  const labelClass =
    "mb-2 block text-sm font-semibold leading-6 text-slate-700";

  const textareaClass =
    `${inputClass} min-h-[115px] resize-y`;


    // ===================================================
// CAMPO DE ANEXOS
// ===================================================
// =====================================================
// CAMPO DE ANEXOS — APENAS PERGUNTAS AUTORIZADAS
// =====================================================

const renderAnexos = (perguntaId: string) => {
  // Não apresentar anexos nas perguntas não autorizadas
  if (!PERGUNTAS_COM_ANEXOS_SET.has(perguntaId)) {
    return null;
  }

  const ficheiros = anexos[perguntaId] ?? [];

  return (
    <div className="mt-3 space-y-3 rounded-xl border border-dashed border-cyan-200 bg-cyan-50/40 p-4">
      <div>
        <label
          htmlFor={`anexo-${perguntaId}`}
          className="flex w-fit cursor-pointer items-center gap-2 text-sm font-semibold text-cyan-800 transition hover:text-cyan-950"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.82-2.83l8.49-8.48" />
          </svg>

          Anexar documento de suporte
        </label>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          Anexe documentos relacionados directamente com esta pergunta.
          O envio é opcional.
        </p>
      </div>

      <input
        id={`anexo-${perguntaId}`}
        type="file"
        multiple
        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
        onChange={(event) => {
          adicionarAnexos(
            perguntaId,
            event.target.files
          );

          event.target.value = "";
        }}
        className="block w-full max-w-md text-xs text-slate-500 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-2 file:text-xs file:font-semibold file:text-slate-700 file:shadow-sm hover:file:bg-cyan-100"
      />

      <p className="text-[11px] text-slate-400">
        PDF, JPG ou PNG · Máximo de 10 MB por ficheiro
      </p>

      {ficheiros.length > 0 && (
        <div className="space-y-2">
          {ficheiros.map((ficheiro, indice) => (
            <div
              key={`${ficheiro.name}-${ficheiro.lastModified}-${indice}`}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-slate-700">
                  {ficheiro.name}
                </p>

                <p className="text-[10px] text-slate-400">
                  {(ficheiro.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  removerAnexo(perguntaId, indice)
                }
                className="shrink-0 text-xs font-semibold text-red-500 hover:text-red-700"
              >
                Remover
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

  // ===================================================
  // RENDERIZAÇÃO DAS PERGUNTAS
  // ===================================================

  const renderPergunta = (pergunta: Pergunta) => {
    const resposta = formData.respostas[pergunta.id];

    const valor = typeof resposta === "string"
      ? resposta
      : "";

    const valores = Array.isArray(resposta)
      ? resposta
      : [];

    return (
      <div
        key={pergunta.id}
        className="space-y-3"
      >
        <label className={labelClass}>
          {pergunta.titulo}

          {pergunta.obrigatoria && (
            <span className="ml-1 text-red-500">*</span>
          )}
        </label>

        {pergunta.ajuda && (
          <p className="-mt-1 text-xs leading-5 text-slate-500">
            {pergunta.ajuda}
          </p>
        )}

        {pergunta.tipo === "text" && (
          <input
            type="text"
            value={valor}
            onChange={(event) =>
              updateResposta(
                pergunta.id,
                event.target.value
              )
            }
            className={inputClass}
          />
        )}

      

        {pergunta.tipo === "number" && (
          <input
            type="number"
            min="0"
            value={valor}
            onChange={(event) =>
              updateResposta(
                pergunta.id,
                event.target.value
              )
            }
            className={inputClass}
          />
        )}
       {pergunta.tipo === "email" && (
  <input
    type="email"
    value={valor}
    onChange={(event) =>
      updateResposta(pergunta.id, event.target.value)
    }
    className={inputClass}
    placeholder="exemplo@instituicao.gov.mz"
  />
)}

        {pergunta.tipo === "textarea" && (
          <textarea
            value={valor}
            onChange={(event) =>
              updateResposta(
                pergunta.id,
                event.target.value
              )
            }
            className={textareaClass}
          />
        )}

        {pergunta.tipo === "radio" && (
          <div className="grid gap-2 sm:grid-cols-2">
            {(pergunta.opcoes ?? []).map((opcao) => (
              <label
                key={opcao}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${
                  valor === opcao
                    ? "border-cyan-600 bg-cyan-50 text-slate-900"
                    : "border-slate-200 bg-white text-slate-700 hover:border-cyan-400"
                }`}
              >
                <input
                  type="radio"
                  name={pergunta.id}
                  value={opcao}
                  checked={valor === opcao}
                  onChange={() =>
                    updateResposta(pergunta.id, opcao)
                  }
                  className="mt-0.5 h-4 w-4 accent-cyan-700"
                />

                <span>{opcao}</span>
              </label>
            ))}
          </div>
        )}

        {pergunta.tipo === "checkbox" && (
          <div className="grid gap-2 sm:grid-cols-2">
            {(pergunta.opcoes ?? []).map((opcao) => (
              <label
                key={opcao}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${
                  valores.includes(opcao)
                    ? "border-cyan-600 bg-cyan-50 text-slate-900"
                    : "border-slate-200 bg-white text-slate-700 hover:border-cyan-400"
                }`}
              >
                <input
                  type="checkbox"
                  checked={valores.includes(opcao)}
                  onChange={() =>
                    toggleResposta(pergunta.id, opcao)
                  }
                  className="mt-0.5 h-4 w-4 accent-cyan-700"
                />

                <span>{opcao}</span>
              </label>
            ))}
          </div>
        )}

        {pergunta.tipo === "table" && (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[300px] border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="border-b border-slate-200 px-4 py-3 text-left font-semibold text-slate-700">
                    Categoria
                  </th>

                  {(pergunta.colunas ?? ["Resposta"]).map(
                    (coluna) => (
                      <th
                        key={coluna}
                        className="border-b border-slate-200 px-4 py-3 text-left font-semibold text-slate-700"
                      >
                        {coluna}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <tbody>
                {(pergunta.linhas ?? []).map((linha) => {
                  const tabela =
                    resposta &&
                    typeof resposta === "string"
                      ? (() => {
                          try {
                            return JSON.parse(resposta) as Record<
                              string,
                              string
                            >;
                          } catch {
                            return {};
                          }
                        })()
                      : {};

                  return (
                    <tr key={linha}>
                      <td className="border-b border-slate-100 px-4 py-3 font-medium text-slate-700">
                        {linha}
                      </td>

                      {(pergunta.colunas ?? ["Resposta"]).map(
                        (coluna) => (
                          <td
                            key={coluna}
                            className="border-b border-slate-100 px-4 py-2"
                          >
                            <input
                              type={
                                pergunta.id === "totalFuncionarios" ||
                                pergunta.id === "escolaridadeFuncionarios"
                                  ? "number"
                                  : "text"
                              }
                              min={
                                pergunta.id === "totalFuncionarios" ||
                                pergunta.id === "escolaridadeFuncionarios"
                                  ? "0"
                                  : undefined
                              }
                              value={tabela[linha] ?? ""}
                              onChange={(event) => {
                                const novaTabela = {
                                  ...tabela,
                                  [linha]: event.target.value,
                                };

                                updateResposta(
                                  pergunta.id,
                                  JSON.stringify(novaTabela)
                                );
                              }}
                              className="w-full min-w-[110px] rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-cyan-600"
                            />
                          </td>
                        )
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>

          </div>
        )}
        {renderAnexos(pergunta.id)}
      </div>
    );
  };

  // ===================================================
  // CARREGAMENTO DA SESSÃO
  // ===================================================

  if (verificandoSessao) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-cyan-700" />

          <p className="text-sm text-slate-600">
            A verificar sessão...
          </p>
        </div>
      </div>
    );
  }

  // ===================================================
  // ÁREA PRIVADA
  // ===================================================

  if (privadoAutenticado) {
    const modulos = [
      { id: "painel" as const, label: t.painel },
      { id: "individual" as const, label: t.individual },
      { id: "comparacao" as const, label: t.comparacao },
      { id: "relatorio" as const, label: t.relatorio },
    ];

    return (
      <main className="min-h-screen bg-slate-50">
        <div className="border-b border-slate-200 bg-[#071B2D] text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                3HC Soluções Inteligentes
              </p>

              <h1 className="mt-1 text-xl font-bold">
                Gestão do Diagnóstico Estratégico
              </h1>

              <p className="mt-1 text-sm text-slate-300">
                Conselho Municipal da Vila de Namaacha
              </p>
            </div>

            <button
              type="button"
              onClick={sairPrivado}
              disabled={terminandoSessao}
              className="rounded-xl border border-white/30 px-4 py-2 text-sm font-semibold transition hover:bg-white/10 disabled:opacity-50"
            >
              {terminandoSessao ? "A terminar..." : t.sair}
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
          <div className="mb-7 flex flex-wrap gap-2">
            {modulos.map((modulo) => (
              <button
                key={modulo.id}
                type="button"
                onClick={() => setModuloActivo(modulo.id)}
                className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  moduloActivo === modulo.id
                    ? "bg-[#071B2D] text-white shadow"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-cyan-600"
                }`}
              >
                {modulo.label}
              </button>
            ))}
          </div>

          {moduloActivo === "painel" && (
            <PainelDiagnostico />
          )}

          {moduloActivo === "individual" && (
            <AvaliacaoIndividual />
          )}

          {moduloActivo === "comparacao" && (
            <ComparacaoRespostas />
          )}

          {moduloActivo === "relatorio" && (
            <RelatorioDiagnostico />
          )}
        </div>
      </main>
    );
  }

  // ===================================================
  // INQUÉRITO SUBMETIDO
  // ===================================================

  if (submitted) {
    return <FormularioSucesso onReset={resetForm} />;
  }

  // ===================================================
  // FORMULÁRIO PÚBLICO
  // ===================================================

  
return (
  <main
    className="
      min-h-screen
      bg-slate-50
      pt-[110px]
      sm:pt-[145px]
      md:pt-[185px]
      lg:pt-[225px]
      xl:pt-[260px]
      2xl:pt-[300px]
    "
  >
    <FormularioHeader
      onPrivado={abrirPrivado}
      idioma={idioma}
      onIdiomaChange={setIdioma}
    />

    <div className="mx-auto max-w-5xl space-y-7 px-4 py-8 sm:px-6 sm:py-12">
      {/* CABEÇALHO */}

        {/* CABEÇALHO */}

        
{/* ENQUADRAMENTO DO INQUÉRITO */}

        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="border-b border-slate-100 pb-5">

            <h1 className="mt-4 text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
              {t.titulo}
            </h1>

          </div>

          <div className="space-y-4 text-sm leading-7 text-slate-700 sm:text-base">
          <p>
            Ajude-nos a conhecer melhor a Vila de Namaacha, as
            suas comunidades, instituições, serviços, iniciativas
            e a realidade do seu dia a dia.
          </p>

          <p>
            Através da sua participação, pretendemos compreender
            as principais necessidades, prioridades, oportunidades
            e desafios existentes, identificando formas de
            contribuir para o desenvolvimento local, apoiar as
            instituições, melhorar os serviços e promover
            soluções que respondam às necessidades reais da
            população.
          </p>

          <p>
            As suas opiniões, experiências e sugestões são
            fundamentais para fortalecer a cooperação, aproximar
            os diferentes intervenientes e construir parcerias
            mais sólidas e produtivas em benefício do Município
            da Vila de Namaacha.
          </p>

          <p className="font-semibold text-slate-900">
            A sua participação faz a diferença. Juntos, podemos
            identificar caminhos e construir novas oportunidades
            para Namaacha!
          </p>
        </div>
        </section>

        <form
          onSubmit={handleSubmit}
          className="space-y-7"
        >
          {/* IDENTIFICAÇÃO DO RESPONDENTE */}


          <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">
                IDENTIFICAÇÃO DO RESPONSÁVEL
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Nome completo do responsável *
                </label>
                <input
                  value={formData.nome}
                  onChange={(event) =>
                    updateField("nome", event.target.value)
                  }
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Departamento / unidade orgânica *
                </label>
                <input
                  value={formData.departamento}
                  onChange={(event) =>
                    updateField("departamento", event.target.value)
                  }
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Cargo *
                </label>
                <input
                  value={formData.cargo}
                  onChange={(event) =>
                    updateField("cargo", event.target.value)
                  }
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Função
                </label>
                <input
                  value={formData.funcao}
                  onChange={(event) =>
                    updateField("funcao", event.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(event) =>
                    updateField("email", event.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Contacto telefónico
                </label>
                <input
                  type="tel"
                  value={formData.telefone}
                  onChange={(event) =>
                    updateField("telefone", event.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Assinatura do responsável
                </label>
                <input
                  value={formData.assinaturaResponsavel}
                  onChange={(event) =>
                    updateField("assinaturaResponsavel", event.target.value)
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </section>


          {/* AS 12 SECÇÕES */}

          {SECOES.map((secao) => (
            <section
              key={secao.id}
              className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
            >
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold leading-7 text-slate-900">
                  {secao.titulo}
                </h2>

                {secao.descricao && (
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {secao.descricao}
                  </p>
                )}
              </div>

              {secao.perguntas.map((pergunta) => (
                <div key={pergunta.id}>
                  {renderPergunta(pergunta)}
                </div>
              ))}
            </section>
          ))}

          {/* DECLARAÇÃO E VALIDAÇÃO */}

          <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">
                DECLARAÇÃO E VALIDAÇÃO INSTITUCIONAL
              </h2>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-700">
              As informações disponibilizadas destinam-se ao
              diagnóstico estratégico institucional e representam
              a realidade da unidade orgânica indicada, devendo
              ser sujeitas à validação pelas entidades competentes
              do Município.
              <p className="mt-3">
                O formulário destina-se ao diagnóstico e à
                preparação de propostas de consultoria. O
                acesso, tratamento e utilização de documentos
                e dados institucionais deverão respeitar as
                autorizações aplicáveis e as regras de
                confidencialidade acordadas entre as partes.
              </p>
            </div>

            {/* MUNICÍPIO */}

            <div className="space-y-4">
              <h3 className="font-bold text-slate-800">
                Pelo Município da Namaacha
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Nome
                  </label>

                  <input
                    value={formData.nomeValidador}
                    onChange={(event) =>
                      updateField(
                        "nomeValidador",
                        event.target.value
                      )
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Cargo
                  </label>

                  <input
                    value={formData.cargoValidador}
                    onChange={(event) =>
                      updateField(
                        "cargoValidador",
                        event.target.value
                      )
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Assinatura
                  </label>

                  <input
                    value={formData.assinatura}
                    onChange={(event) =>
                      updateField(
                        "assinatura",
                        event.target.value
                      )
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Data
                  </label>

                  <input
                    type="date"
                    value={formData.dataValidacao}
                    onChange={(event) =>
                      updateField(
                        "dataValidacao",
                        event.target.value
                      )
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-5">
              <h3 className="mb-4 font-bold text-slate-800">
                Pela 3HC Soluções Inteligentes, Lda.
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Nome do consultor responsável
                  </label>

                  <input
                    value={formData.nomeConsultor}
                    onChange={(event) =>
                      updateField(
                        "nomeConsultor",
                        event.target.value
                      )
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Cargo
                  </label>

                  <input
                    value={formData.cargoConsultor}
                    onChange={(event) =>
                      updateField(
                        "cargoConsultor",
                        event.target.value
                      )
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Assinatura
                  </label>

                  <input
                    value={formData.assinaturaConsultor}
                    onChange={(event) =>
                      updateField(
                        "assinaturaConsultor",
                        event.target.value
                      )
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Data
                  </label>

                  <input
                    type="date"
                    value={formData.dataValidacaoConsultor}
                    onChange={(event) =>
                      updateField(
                        "dataValidacaoConsultor",
                        event.target.value
                      )
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* ERRO */}

          {erro && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {erro}
            </div>
          )}

          {/* SUBMISSÃO */}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <p className="mb-5 text-sm leading-6 text-slate-600">
              Ao submeter este inquérito, confirma que as
              informações fornecidas correspondem às suas
              respostas e que poderão ser utilizadas no
              processo de diagnóstico e planeamento estratégico.
            </p>

            <button
              type="submit"
              disabled={enviando}
              className="w-full rounded-xl bg-[#071B2D] px-6 py-4 font-bold text-white transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {enviando ? t.enviando : t.enviar}
            </button>
          </div>
        </form>

        <footer className="pb-8 text-center text-xs leading-6 text-slate-500">
          <strong>3HC SOLUÇÕES INTELIGENTES, LDA.</strong>
          <br />
          Consultoria e assistência técnica | Engenharia tecnológica |
          Desenvolvimento de software e automação inteligente
          <br />
          Vila de Namaacha · Moçambique
        </footer>
      </div>

      {/* LOGIN PRIVADO */}

      {mostrarLogin && (
        <LoginPrivado
          onClose={fecharPrivado}
          onSuccess={loginSucesso}
        />
      )}
    </main>
  );
}
