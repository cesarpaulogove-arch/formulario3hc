
import "server-only";

import {
  calcularPontuacao3HC,
  type RespostaFormulario3HC,
  type ResultadoPontuacao3HC,
  type IndicadorOpcao,
  type IndicadorTexto,
} from "./pontuacao-3hc";

import {
  compararRespostas3HC,
  type ComparacaoRespostas3HC,
} from "./comparacao-3hc";

// =====================================================
// TIPOS
// =====================================================

export interface InsightDiagnostico {
  titulo: string;
  descricao: string;
  categoria: string;
  prioridade: "ALTA" | "MEDIA" | "BAIXA";
  frequencia: number;
  percentagem: number;
}

export interface RecomendacaoDiagnostico {
  titulo: string;
  descricao: string;
  categoria: string;
  prioridade: "ALTA" | "MEDIA" | "BAIXA";
  fundamento: string;
}

export interface RankingDiagnostico {
  posicao: number;
  nome: string;
  quantidade: number;
  percentagem: number;
  nivel:
    | "MUITO ELEVADO"
    | "ELEVADO"
    | "MODERADO"
    | "REDUZIDO";
}

export interface Diagnostico3HC {
  identificacao: {
    titulo: string;
    instituicao: string;
    entidadeResponsavel: string;
    localizacao: string;
    dataGeracao: string;
  };

  resumoExecutivo: {
    totalInqueritos: number;
    totalPerguntas: number;
    totalRespostas: number;
    principalPrioridade: string;
    principalAreaEconomica: string;
    principalSolucaoTecnologica: string;
    principalNecessidadeInfraestrutural: string;
  };

  pontuacao: ResultadoPontuacao3HC;
  comparacao: ComparacaoRespostas3HC;

  rankings: {
    perguntas: RankingDiagnostico[];
    prioridadesEstrategicas: RankingDiagnostico[];
    projetosEstruturantes: RankingDiagnostico[];
  };

  insights: InsightDiagnostico[];
  recomendacoes: RecomendacaoDiagnostico[];
  conclusao: string;
  limitacoes: string[];
}

// =====================================================
// FUNÇÕES AUXILIARES
// =====================================================

function obterPrimeiraOpcao(
  lista: IndicadorOpcao[]
): IndicadorOpcao | undefined {
  return [...lista]
    .filter((item) => item.quantidade > 0)
    .sort(
      (a, b) =>
        b.quantidade - a.quantidade ||
        a.nome.localeCompare(b.nome, "pt")
    )[0];
}

function obterPrimeiroTexto(
  lista: IndicadorTexto[]
): IndicadorTexto | undefined {
  return [...lista]
    .filter((item) => item.quantidade > 0)
    .sort(
      (a, b) =>
        b.quantidade - a.quantidade ||
        a.texto.localeCompare(b.texto, "pt")
    )[0];
}

/**
 * Classificação descritiva de frequência.
 * Não representa gravidade, urgência ou desempenho institucional.
 */
function classificarNivel(
  percentagem: number
): RankingDiagnostico["nivel"] {
  if (percentagem >= 75) return "MUITO ELEVADO";
  if (percentagem >= 50) return "ELEVADO";
  if (percentagem >= 25) return "MODERADO";

  return "REDUZIDO";
}

function criarRanking(
  opcoes: IndicadorOpcao[]
): RankingDiagnostico[] {
  return [...opcoes]
    .filter((item) => item.quantidade > 0)
    .sort(
      (a, b) =>
        b.quantidade - a.quantidade ||
        a.nome.localeCompare(b.nome, "pt")
    )
    .map((item, index) => ({
      posicao: index + 1,
      nome: item.nome,
      quantidade: item.quantidade,
      percentagem: item.percentagem,
      nivel: classificarNivel(item.percentagem),
    }));
}

function criarRankingTextos(
  opcoes: IndicadorTexto[]
): RankingDiagnostico[] {
  return [...opcoes]
    .filter((item) => item.quantidade > 0)
    .sort(
      (a, b) =>
        b.quantidade - a.quantidade ||
        a.texto.localeCompare(b.texto, "pt")
    )
    .map((item, index) => ({
      posicao: index + 1,
      nome: item.texto,
      quantidade: item.quantidade,
      percentagem: item.percentagem,
      nivel: classificarNivel(item.percentagem),
    }));
}

/**
 * Classificação baseada na frequência.
 * Não deve ser interpretada como prioridade técnica validada.
 */
function determinarPrioridade(
  percentagem: number
): InsightDiagnostico["prioridade"] {
  if (percentagem >= 50) return "ALTA";
  if (percentagem >= 25) return "MEDIA";

  return "BAIXA";
}

function criarInsight(
  titulo: string,
  descricao: string,
  categoria: string,
  quantidade: number,
  percentagem: number
): InsightDiagnostico {
  return {
    titulo,
    descricao,
    categoria,
    prioridade: determinarPrioridade(percentagem),
    frequencia: quantidade,
    percentagem,
  };
}

function criarRecomendacao(
  titulo: string,
  descricao: string,
  categoria: string,
  quantidade: number,
  percentagem: number
): RecomendacaoDiagnostico {
  return {
    titulo,
    descricao,
    categoria,
    prioridade: determinarPrioridade(percentagem),
    fundamento:
      `${quantidade} participante(s) identificaram ou mencionaram ` +
      `esta necessidade. O indicador apresenta uma frequência de ` +
      `${percentagem}% no universo considerado para a respectiva análise.`,
  };
}

// =====================================================
// INSIGHTS
// =====================================================

function criarInsights(
  pontuacao: ResultadoPontuacao3HC
): InsightDiagnostico[] {
  const insights: InsightDiagnostico[] = [];

  // ---------------------------------------------------
  // Principais respostas por pergunta
  // ---------------------------------------------------

  for (const pergunta of pontuacao.perguntas) {
    const principal = obterPrimeiraOpcao(
      pergunta.principaisRespostas
    );

    if (!principal) continue;

    insights.push(
      criarInsight(
        pergunta.pergunta,
        `A resposta "${principal.nome}" foi indicada por ` +
          `${principal.quantidade} participante(s), ` +
          `representando ${principal.percentagem}% dos participantes ` +
          `que responderam a esta pergunta.`,
        "ANÁLISE DAS PERGUNTAS",
        principal.quantidade,
        principal.percentagem
      )
    );
  }

  // ---------------------------------------------------
  // Prioridade estratégica
  // ---------------------------------------------------

  const prioridade = obterPrimeiroTexto(
    pontuacao.prioridadesEstrategicas
  );

  if (prioridade) {
    insights.push(
      criarInsight(
        "Prioridade estratégica mais recorrente",
        `"${prioridade.texto}" foi mencionada por ` +
          `${prioridade.quantidade} participante(s), ` +
          `correspondendo a ${prioridade.percentagem}% dos inquéritos.`,
        "PRIORIZAÇÃO DAS NECESSIDADES",
        prioridade.quantidade,
        prioridade.percentagem
      )
    );
  }

  // ---------------------------------------------------
  // Projectos estruturantes
  // ---------------------------------------------------

  const projeto = obterPrimeiroTexto(
    pontuacao.projetosEstruturantes
  );

  if (projeto) {
    insights.push(
      criarInsight(
        "Projecto estruturante mais recorrente",
        `"${projeto.texto}" foi identificado por ` +
          `${projeto.quantidade} participante(s), ` +
          `representando ${projeto.percentagem}% dos inquéritos.`,
        "PROJECTOS ESTRUTURANTES",
        projeto.quantidade,
        projeto.percentagem
      )
    );
  }

  // ---------------------------------------------------
  // Indicadores temáticos
  // ---------------------------------------------------

  const grupos = [
    {
      titulo: "Principal necessidade infraestrutural",
      categoria: "INFRA-ESTRUTURAS",
      dados: pontuacao.infraestruturas.opcoes,
    },
    {
      titulo: "Principal prioridade económica",
      categoria: "DESENVOLVIMENTO ECONÓMICO",
      dados: pontuacao.setoresEconomicos.opcoes,
    },
    {
      titulo: "Principal necessidade de ordenamento territorial",
      categoria: "ORDENAMENTO TERRITORIAL",
      dados: pontuacao.ordenamentoTerritorial.opcoes,
    },
    {
      titulo: "Principal necessidade nos serviços municipais",
      categoria: "SERVIÇOS MUNICIPAIS",
      dados: pontuacao.necessidadesSociais.opcoes,
    },
    {
      titulo: "Principal prioridade tecnológica",
      categoria: "TECNOLOGIA E DIGITALIZAÇÃO",
      dados: pontuacao.prioridadesTecnologicas.opcoes,
    },
    {
      titulo: "Principal necessidade de parceria",
      categoria: "PARCERIAS INSTITUCIONAIS",
      dados: pontuacao.parceriasPrioritarias.opcoes,
    },
  ];

  for (const grupo of grupos) {
    const principal = obterPrimeiraOpcao(grupo.dados);

    if (!principal) continue;

    insights.push(
      criarInsight(
        grupo.titulo,
        `"${principal.nome}" foi identificada por ` +
          `${principal.quantidade} participante(s), ` +
          `representando ${principal.percentagem}% dos participantes ` +
          `que responderam às perguntas deste domínio.`,
        grupo.categoria,
        principal.quantidade,
        principal.percentagem
      )
    );
  }

  const ordem = {
    ALTA: 3,
    MEDIA: 2,
    BAIXA: 1,
  };

  return insights.sort(
    (a, b) =>
      ordem[b.prioridade] - ordem[a.prioridade] ||
      b.frequencia - a.frequencia
  );
}

// =====================================================
// RECOMENDAÇÕES
// =====================================================

function criarRecomendacoes(
  pontuacao: ResultadoPontuacao3HC
): RecomendacaoDiagnostico[] {
  const recomendacoes: RecomendacaoDiagnostico[] = [];

  // ---------------------------------------------------
  // Prioridades estratégicas
  // ---------------------------------------------------

  const prioridade = obterPrimeiroTexto(
    pontuacao.prioridadesEstrategicas
  );

  if (prioridade) {
    recomendacoes.push(
      criarRecomendacao(
        "Validar as necessidades prioritárias",
        `Realizar uma avaliação técnica da necessidade ` +
          `"${prioridade.texto}", identificando responsáveis, ` +
          `prazos, recursos e resultados esperados.`,
        "PRIORIZAÇÃO DAS NECESSIDADES",
        prioridade.quantidade,
        prioridade.percentagem
      )
    );
  }

  // ---------------------------------------------------
  // Projectos estruturantes
  // ---------------------------------------------------

  const projeto = obterPrimeiroTexto(
    pontuacao.projetosEstruturantes
  );

  if (projeto) {
    recomendacoes.push(
      criarRecomendacao(
        "Avaliar projectos estruturantes",
        `Analisar a viabilidade técnica, financeira e operacional ` +
          `da iniciativa "${projeto.texto}", incluindo os recursos ` +
          `necessários e os benefícios esperados.`,
        "PROJECTOS ESTRUTURANTES",
        projeto.quantidade,
        projeto.percentagem
      )
    );
  }

  // ---------------------------------------------------
  // Recomendações temáticas
  // ---------------------------------------------------

  const grupos = [
    {
      nome: "infra-estruturas prioritárias",
      categoria: "INFRA-ESTRUTURAS, SERVIÇOS URBANOS E AMBIENTE",
      dados: pontuacao.infraestruturas.opcoes,
      descricao:
        "Avaliar as necessidades de infra-estruturas identificadas, " +
        "considerando urgência, cobertura territorial, custos e " +
        "impacto nos serviços municipais.",
    },
    {
      nome: "sectores económicos prioritários",
      categoria: "DESENVOLVIMENTO ECONÓMICO E INVESTIMENTO",
      dados: pontuacao.setoresEconomicos.opcoes,
      descricao:
        "Avaliar oportunidades económicas, condições de investimento, " +
        "potenciais parceiros e projectos com viabilidade local.",
    },
    {
      nome: "necessidades de ordenamento territorial",
      categoria: "ORDENAMENTO TERRITORIAL",
      dados: pontuacao.ordenamentoTerritorial.opcoes,
      descricao:
        "Analisar as necessidades territoriais identificadas e definir " +
        "intervenções com critérios de prioridade e viabilidade.",
    },
    {
      nome: "melhorias nos serviços municipais",
      categoria: "SERVIÇOS MUNICIPAIS",
      dados: pontuacao.necessidadesSociais.opcoes,
      descricao:
        "Rever os processos de atendimento, acompanhamento de pedidos " +
        "e mecanismos de resposta aos munícipes.",
    },
    {
      nome: "soluções tecnológicas prioritárias",
      categoria: "TECNOLOGIA, DIGITALIZAÇÃO E INOVAÇÃO",
      dados: pontuacao.prioridadesTecnologicas.opcoes,
      descricao:
        "Avaliar as soluções tecnológicas identificadas, considerando " +
        "a capacidade institucional, os recursos e os requisitos de implementação.",
    },
    {
      nome: "parcerias prioritárias",
      categoria: "PARCERIAS, FINANCIAMENTO E IMPLEMENTAÇÃO",
      dados: pontuacao.parceriasPrioritarias.opcoes,
      descricao:
        "Identificar parceiros, definir responsabilidades e estabelecer " +
        "modelos de colaboração para a implementação das iniciativas.",
    },
  ];

  for (const grupo of grupos) {
    const principal = obterPrimeiraOpcao(grupo.dados);

    if (!principal) continue;

    recomendacoes.push(
      criarRecomendacao(
        `Avaliar ${grupo.nome}`,
        grupo.descricao,
        grupo.categoria,
        principal.quantidade,
        principal.percentagem
      )
    );
  }

  return recomendacoes;
}

// =====================================================
// CONCLUSÃO
// =====================================================

function criarConclusao(
  pontuacao: ResultadoPontuacao3HC,
  insights: InsightDiagnostico[]
): string {
  if (pontuacao.totalInqueritos === 0) {
    return (
      "Ainda não existem inquéritos submetidos. " +
      "O diagnóstico estratégico será consolidado após " +
      "a recolha das primeiras respostas."
    );
  }

  let conclusao =
    `Foram analisados ${pontuacao.totalInqueritos} inquérito(s) ` +
    `no âmbito do diagnóstico estratégico do Município da Vila de Namaacha. `;

  conclusao +=
    `O formulário contém ${pontuacao.participacao.totalPerguntas} perguntas centrais, ` +
    `das quais foram preenchidas ${pontuacao.participacao.totalRespostasFeitas} ` +
    `respostas, correspondendo a uma taxa de preenchimento de ` +
    `${pontuacao.participacao.percentagemGeral}%. `;

  if (insights.length > 0) {
    conclusao +=
      `Entre os resultados identificados destaca-se ` +
      `"${insights[0].titulo}", com ` +
      `${insights[0].frequencia} ocorrência(s). `;
  }

  conclusao +=
    "Os resultados permitem organizar as necessidades institucionais, " +
    "administrativas, financeiras, económicas, sociais, tecnológicas " +
    "e territoriais. A definição das intervenções deverá considerar " +
    "a validação técnica, financeira e institucional dos dados recolhidos.";

  return conclusao;
}

// =====================================================
// LIMITAÇÕES METODOLÓGICAS
// =====================================================

function obterLimitacoes(): string[] {
  return [
    "Os resultados representam as respostas efectivamente submetidas e não constituem, isoladamente, uma auditoria institucional.",

    "A participação geral é calculada exclusivamente com base nas 52 perguntas centrais do formulário.",

    "As percentagens por pergunta são calculadas com base nos participantes que responderam à respectiva pergunta.",

    "Nos indicadores temáticos, a percentagem depende do universo de participantes considerado em cada domínio.",

    "As prioridades estratégicas e os projectos estruturantes são apresentados com base na recorrência das respostas dos participantes.",

    "As perguntas de escolha múltipla permitem várias selecções por participante.",

    "As respostas abertas exigem interpretação contextual antes de serem utilizadas como indicadores estatísticos.",

    "A representatividade depende do número e da diversidade dos participantes.",

    "As recomendações são preliminares e carecem de validação pelas entidades responsáveis.",

    "Não são atribuídas pontuações técnicas quando o questionário não define uma escala de avaliação.",

    "As classificações ALTA, MEDIA e BAIXA representam níveis de recorrência estatística e não classificações técnicas de gravidade ou urgência.",

    "A frequência de uma resposta não comprova, por si só, a gravidade, urgência ou viabilidade de uma intervenção.",
  ];
}

// =====================================================
// FUNÇÃO PRINCIPAL
// =====================================================

export function gerarDiagnostico3HC(
  formularios: RespostaFormulario3HC[]
): Diagnostico3HC {
  const pontuacao = calcularPontuacao3HC(formularios);

  const comparacao =
    compararRespostas3HC(formularios);

  const insights = criarInsights(pontuacao);

  const recomendacoes =
    criarRecomendacoes(pontuacao);

  // ---------------------------------------------------
  // PRINCIPAIS INDICADORES
  // ---------------------------------------------------

  const principalPrioridade = obterPrimeiroTexto(
    pontuacao.prioridadesEstrategicas
  );

  const principalSetor = obterPrimeiraOpcao(
    pontuacao.setoresEconomicos.opcoes
  );

  const principalTecnologia = obterPrimeiraOpcao(
    pontuacao.prioridadesTecnologicas.opcoes
  );

  const principalInfraestrutura = obterPrimeiraOpcao(
    pontuacao.infraestruturas.opcoes
  );

  const totalRespostas =
    pontuacao.participacao.totalRespostasFeitas;

  // ---------------------------------------------------
  // RANKINGS DAS PERGUNTAS CENTRAIS
  // ---------------------------------------------------

  const rankingsPerguntas: RankingDiagnostico[] =
    pontuacao.perguntas.flatMap((pergunta) => {
      // A pontuação deve fornecer apenas perguntas centrais.
      // A verificação protege contra dados antigos ou alterações futuras.
      if (
        !Number.isInteger(pergunta.numero) ||
        pergunta.numero <= 0
      ) {
        return [];
      }

      return criarRanking(
        pergunta.principaisRespostas
      ).map((item) => ({
        ...item,
        nome:
          `Pergunta ${pergunta.numero}: ` +
          `${pergunta.pergunta}: ${item.nome}`,
      }));
    });

  // ---------------------------------------------------
  // RESULTADO FINAL
  // ---------------------------------------------------

  return {
    identificacao: {
      titulo:
        "INQUÉRITO CORPORATIVO DE DIAGNÓSTICO ESTRATÉGICO DO MUNICÍPIO DA VILA DE NAMAACHA",

      instituicao:
        "Conselho Municipal da Vila de Namaacha",

      entidadeResponsavel:
        "3HC Soluções Inteligentes",

      localizacao:
        "Vila de Namaacha, Província de Maputo, Moçambique",

      dataGeracao: new Date().toISOString(),
    },

    resumoExecutivo: {
      totalInqueritos: pontuacao.totalInqueritos,

      totalPerguntas:
        pontuacao.participacao.totalPerguntas,

      totalRespostas,

      principalPrioridade:
        principalPrioridade?.texto ??
        "Sem dados suficientes",

      principalAreaEconomica:
        principalSetor?.nome ??
        "Sem dados suficientes",

      principalSolucaoTecnologica:
        principalTecnologia?.nome ??
        "Sem dados suficientes",

      principalNecessidadeInfraestrutural:
        principalInfraestrutura?.nome ??
        "Sem dados suficientes",
    },

    pontuacao,
    comparacao,

    rankings: {
      perguntas: rankingsPerguntas,

      prioridadesEstrategicas:
        criarRankingTextos(
          pontuacao.prioridadesEstrategicas
        ),

      projetosEstruturantes:
        criarRankingTextos(
          pontuacao.projetosEstruturantes
        ),
    },

    insights,
    recomendacoes,

    conclusao: criarConclusao(
      pontuacao,
      insights
    ),

    limitacoes: obterLimitacoes(),
  };
}
