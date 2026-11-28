
import "server-only";

import {
  SECOES,
  perguntaAplicavel3HC,
  type Pergunta,
  type RespostasFormulario,
} from "@/lib/estrutura-formulario-3hc";

import type {
  RespostaFormulario3HC,
} from "./pontuacao-3hc";

// =====================================================
// TIPOS
// =====================================================

export interface OpcaoComparada {
  nome: string;
  quantidade: number;
  totalRespondentes: number;
  percentagem: number;
}

export interface ComparacaoCampo {
  totalRespondentes: number;
  totalRespostas: number;
  opcoes: OpcaoComparada[];
}

export interface ComparacaoTexto {
  texto: string;
  quantidade: number;
  percentagem: number;
  participantes: number[];
}

export interface ComparacaoRespostas3HC {
  totalInqueritos: number;

  capacidadeInstitucional: {
    totalRespondentes: number;
    distribuicao: OpcaoComparada[];
    nivelPredominante: string;
  };

  infraestruturas: ComparacaoCampo;
  setoresEconomicos: ComparacaoCampo;
  ordenamentoTerritorial: ComparacaoCampo;
  necessidadesSociais: ComparacaoCampo;
  prioridadesTecnologicas: ComparacaoCampo;
  parceriasPrioritarias: ComparacaoCampo;

  prioridadesEstrategicas: ComparacaoTexto[];
  projetosEstruturantes: ComparacaoTexto[];

  respostasAbertas: {
    desafiosGestao: ComparacaoTexto[];
    projetosInfraestruturas: ComparacaoTexto[];
    obstaculosInvestimento: ComparacaoTexto[];
    oportunidadesInvestimento: ComparacaoTexto[];
    intervencoesUrbanas: ComparacaoTexto[];
    solucoesTecnologicas: ComparacaoTexto[];
    desafiosRecursos: ComparacaoTexto[];
    recomendacoes: ComparacaoTexto[];
  };

  indicadoresComparativos: {
    opcoesMaisSeleccionadas: string[];
    prioridadesMaisRecorrentes: string[];
    totalTemasIdentificados: number;
  };
}

interface PerguntaComparavel {
  pergunta: Pergunta;
  secaoId: string;
  secaoTitulo: string;
}

// =====================================================
// ESTRUTURA OFICIAL
// =====================================================

const PERGUNTAS: PerguntaComparavel[] = SECOES.flatMap(
  (secao) =>
    secao.perguntas.map((pergunta) => ({
      pergunta,
      secaoId: secao.id,
      secaoTitulo: secao.titulo,
    }))
);

const PERGUNTAS_POR_ID = new Map(
  PERGUNTAS.map((item) => [
    item.pergunta.id,
    item,
  ])
);

function obterRespostasFormulario(
  formulario: RespostaFormulario3HC
): RespostasFormulario {
  return interpretarRespostas(
    formulario.respostas
  ) as RespostasFormulario;
}

// =====================================================
// FUNÇÕES AUXILIARES
// =====================================================

function calcularPercentagem(
  quantidade: number,
  total: number
): number {
  if (total <= 0) return 0;

  return Number(
    ((quantidade / total) * 100).toFixed(2)
  );
}

function normalizarChave(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt")
    .trim()
    .replace(/\s+/g, " ");
}

function obterObjecto(
  valor: unknown
): Record<string, unknown> | null {
  if (
    typeof valor !== "object" ||
    valor === null ||
    Array.isArray(valor)
  ) {
    return null;
  }

  return valor as Record<string, unknown>;
}

function interpretarRespostas(
  valor: unknown
): Record<string, unknown> {
  if (typeof valor === "string") {
    const texto = valor.trim();

    if (!texto) return {};

    try {
      const resultado: unknown = JSON.parse(texto);
      return obterObjecto(resultado) ?? {};
    } catch {
      return {};
    }
  }

  return obterObjecto(valor) ?? {};
}

function temConteudo(valor: unknown): boolean {
  if (valor === null || valor === undefined) {
    return false;
  }

  if (typeof valor === "string") {
    const texto = valor.trim();

    if (!texto) return false;

    try {
      const interpretado: unknown = JSON.parse(texto);

      if (
        typeof interpretado === "object" &&
        interpretado !== null
      ) {
        return temConteudo(interpretado);
      }
    } catch {
      // Texto normal.
    }

    return true;
  }

  if (typeof valor === "number") {
    return Number.isFinite(valor);
  }

  if (typeof valor === "boolean") {
    return true;
  }

  if (Array.isArray(valor)) {
    return valor.some(temConteudo);
  }

  const objeto = obterObjecto(valor);

  if (objeto) {
    return Object.values(objeto).some(temConteudo);
  }

  return false;
}

/**
 * Converte respostas em unidades de texto.
 *
 * - Texto simples: uma unidade.
 * - Checkbox: uma unidade por opção.
 * - Tabela: preserva o nome da linha e o respectivo conteúdo.
 * - Objectos: percorre os valores sem perder o contexto.
 */
function extrairUnidadesTexto(
  valor: unknown,
  contexto = ""
): string[] {
  if (valor === null || valor === undefined) {
    return [];
  }

  if (typeof valor === "string") {
    const texto = valor.trim();

    if (!texto) return [];

    try {
      const interpretado: unknown = JSON.parse(texto);

      if (
        typeof interpretado === "object" &&
        interpretado !== null
      ) {
        return extrairUnidadesTexto(
          interpretado,
          contexto
        );
      }
    } catch {
      // Continua como texto simples.
    }

    return [
      contexto
        ? `${contexto}: ${texto.replace(/\s+/g, " ")}`
        : texto.replace(/\s+/g, " "),
    ];
  }

  if (
    typeof valor === "number" ||
    typeof valor === "boolean"
  ) {
    const texto = String(valor);

    return [
      contexto ? `${contexto}: ${texto}` : texto,
    ];
  }

  if (Array.isArray(valor)) {
    return valor.flatMap((item) =>
      extrairUnidadesTexto(item, contexto)
    );
  }

  const objeto = obterObjecto(valor);

  if (objeto) {
    return Object.entries(objeto).flatMap(
      ([chave, item]) =>
        extrairUnidadesTexto(
          item,
          contexto
            ? `${contexto} / ${chave}`
            : chave
        )
    );
  }

  return [];
}

/**
 * Extrai opções de radio e checkbox.
 */
function obterOpcoes(valor: unknown): string[] {
  if (Array.isArray(valor)) {
    return valor
      .flatMap((item) => obterOpcoes(item))
      .filter(Boolean);
  }

  if (typeof valor === "string") {
    const texto = valor.trim();

    if (!texto) return [];

    try {
      const interpretado: unknown = JSON.parse(texto);

      if (Array.isArray(interpretado)) {
        return obterOpcoes(interpretado);
      }
    } catch {
      // Texto normal.
    }

    return texto
      .split(";")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (typeof valor === "boolean") {
    return [valor ? "Sim" : "Não"];
  }

  return [];
}

function obterIdsSecao(secaoId: string): string[] {
  const secao = SECOES.find(
    (item) => item.id === secaoId
  );

  return secao?.perguntas.map(
    (pergunta) => pergunta.id
  ) ?? [];
}

// =====================================================
// COMPARAÇÃO DE UMA PERGUNTA
// =====================================================

function compararPergunta(
  formularios: RespostaFormulario3HC[],
  pergunta: Pergunta
): ComparacaoCampo {
  const frequencias = new Map<string, number>();
  const participantes = new Set<number>();

  let totalRespostas = 0;

  for (const formulario of formularios) {
   const respostas = obterRespostasFormulario(formulario);

if (!perguntaAplicavel3HC(pergunta, respostas)) {
  continue;
}

const valor = respostas[pergunta.id];

if (!temConteudo(valor)) continue;

    participantes.add(formulario.id);

    if (
      pergunta.tipo !== "radio" &&
      pergunta.tipo !== "checkbox"
    ) {
      continue;
    }

    const opcoes = obterOpcoes(valor);

    // Uma opção conta apenas uma vez
    // por participante e por pergunta.
    for (const opcao of new Set(opcoes)) {
      frequencias.set(
        opcao,
        (frequencias.get(opcao) ?? 0) + 1
      );

      totalRespostas++;
    }
  }

  const totalRespondentes = participantes.size;

  return {
    totalRespondentes,
    totalRespostas,

    opcoes: Array.from(frequencias.entries())
      .map(([nome, quantidade]) => ({
        nome,
        quantidade,
        totalRespondentes,
        percentagem: calcularPercentagem(
          quantidade,
          totalRespondentes
        ),
      }))
      .sort(
        (a, b) =>
          b.quantidade - a.quantidade ||
          a.nome.localeCompare(b.nome, "pt")
      ),
  };
}

// =====================================================
// COMPARAÇÃO DE GRUPOS
// =====================================================


function compararGrupo(
  formularios: RespostaFormulario3HC[],
  ids: string[]
): ComparacaoCampo {
  const frequencias = new Map<
    string,
    {
      nome: string;
      quantidade: number;
      totalRespondentes: number;
    }
  >();

  const participantesGrupo = new Set<number>();
  let totalRespostas = 0;

  for (const id of ids) {
    const definicao = PERGUNTAS_POR_ID.get(id);

    if (!definicao) continue;

    const pergunta = definicao.pergunta;
    const participantesPergunta = new Set<number>();

    const frequenciasPergunta = new Map<string, number>();

    for (const formulario of formularios) {
      const respostas = obterRespostasFormulario(formulario);

      if (!perguntaAplicavel3HC(pergunta, respostas)) {
        continue;
      }

      const valor = respostas[id];

      if (!temConteudo(valor)) continue;

      participantesGrupo.add(formulario.id);
      participantesPergunta.add(formulario.id);

      if (
        pergunta.tipo !== "radio" &&
        pergunta.tipo !== "checkbox"
      ) {
        continue;
      }

      for (const opcao of new Set(obterOpcoes(valor))) {
        frequenciasPergunta.set(
          opcao,
          (frequenciasPergunta.get(opcao) ?? 0) + 1
        );

        totalRespostas++;
      }
    }

    const totalRespondentesPergunta =
      participantesPergunta.size;

    for (const [opcao, quantidade] of frequenciasPergunta) {
      const nome = `${pergunta.titulo}: ${opcao}`;

      frequencias.set(nome, {
        nome,
        quantidade,
        totalRespondentes: totalRespondentesPergunta,
      });
    }
  }

  return {
    totalRespondentes: participantesGrupo.size,
    totalRespostas,

    opcoes: Array.from(frequencias.values())
      .map((item) => ({
        nome: item.nome,
        quantidade: item.quantidade,
        totalRespondentes: item.totalRespondentes,
        percentagem: calcularPercentagem(
          item.quantidade,
          item.totalRespondentes
        ),
      }))
      .sort(
        (a, b) =>
          b.quantidade - a.quantidade ||
          a.nome.localeCompare(b.nome, "pt")
      ),
  };
}


// =====================================================
// COMPARAÇÃO DE RESPOSTAS TEXTUAIS
// =====================================================

function compararTextos(
  formularios: RespostaFormulario3HC[],
  ids: string[]
): ComparacaoTexto[] {
  const frequencias = new Map<
    string,
    {
      texto: string;
      participantes: Set<number>;
    }
  >();

  for (const formulario of formularios) {
    for (const id of ids) {
      const respostas = obterRespostasFormulario(formulario);

const definicao = PERGUNTAS_POR_ID.get(id);

if (!definicao) continue;

if (
  !perguntaAplicavel3HC(
    definicao.pergunta,
    respostas
  )
) {
  continue;
}

const valor = respostas[id];

if (!temConteudo(valor)) continue;


    const unidades = extrairUnidadesTexto(
  valor,
  definicao.pergunta.titulo
);

      // Evita duplicações do mesmo tema
      // dentro do mesmo inquérito.
      const unidadesParticipante = new Set(
        unidades
          .map((texto) => texto.trim())
          .filter(Boolean)
          .map((texto) => ({
            texto,
            chave: normalizarChave(texto),
          }))
          .filter((item) => item.chave)
          .map((item) => item.chave)
      );

      for (const chave of unidadesParticipante) {
        const textoOriginal = unidades.find(
          (item) => normalizarChave(item) === chave
        );

        if (!textoOriginal) continue;

        const actual = frequencias.get(chave) ?? {
          texto: textoOriginal,
          participantes: new Set<number>(),
        };

        actual.participantes.add(formulario.id);
        frequencias.set(chave, actual);
      }
    }
  }

  return Array.from(frequencias.values())
    .map((dados) => ({
      texto: dados.texto,
      quantidade: dados.participantes.size,
      percentagem: calcularPercentagem(
        dados.participantes.size,
        formularios.length
      ),
      participantes: Array.from(
        dados.participantes
      ).sort((a, b) => a - b),
    }))
    .sort(
      (a, b) =>
        b.quantidade - a.quantidade ||
        a.texto.localeCompare(b.texto, "pt")
    );
}

// =====================================================
// COMPARAÇÃO DE ESCALAS OFICIAIS
// =====================================================

function compararEscala(
  formularios: RespostaFormulario3HC[],
  perguntaId: string
): ComparacaoRespostas3HC["capacidadeInstitucional"] {
  const definicao = PERGUNTAS_POR_ID.get(perguntaId);

  if (!definicao) {
    return {
      totalRespondentes: 0,
      distribuicao: [],
      nivelPredominante: "Sem respostas",
    };
  }

  const pergunta = definicao.pergunta;

  const resultado = compararPergunta(
    formularios,
    pergunta
  );

  const opcoesOficiais = pergunta.opcoes ?? [];

  const distribuicao: OpcaoComparada[] =
    opcoesOficiais.map((nome) => {
      const encontrada = resultado.opcoes.find(
        (opcao) =>
          normalizarChave(opcao.nome) ===
          normalizarChave(nome)
      );

      const quantidade = encontrada?.quantidade ?? 0;

      return {
        nome,
        quantidade,
        totalRespondentes: resultado.totalRespondentes,
        percentagem: calcularPercentagem(
          quantidade,
          resultado.totalRespondentes
        ),
      };
    });

  const predominante = [...distribuicao].sort(
    (a, b) =>
      b.quantidade - a.quantidade ||
      opcoesOficiais.indexOf(a.nome) -
        opcoesOficiais.indexOf(b.nome)
  )[0];

  return {
    totalRespondentes: resultado.totalRespondentes,
    distribuicao,
    nivelPredominante:
      resultado.totalRespondentes > 0 &&
      predominante?.quantidade
        ? predominante.nome
        : "Sem respostas",
  };
}

// =====================================================
// FUNÇÃO PRINCIPAL
// =====================================================

export function compararRespostas3HC(
  formularios: RespostaFormulario3HC[]
): ComparacaoRespostas3HC {
  const idsTecnologia = obterIdsSecao("secaoVI");
  const idsEconomia = obterIdsSecao("secaoVII");
  const idsInfraestruturas = obterIdsSecao("secaoVIII");
  const idsServicos = obterIdsSecao("secaoV");
  const idsParcerias = obterIdsSecao("secaoIX");

  // Capacidade institucional:
  // utiliza a escala oficial de coordenação das unidades.
  const capacidadeInstitucional = compararEscala(
    formularios,
    "coordenacaoUnidades"
  );

  const infraestruturas = compararGrupo(
    formularios,
    idsInfraestruturas
  );

  const setoresEconomicos = compararGrupo(
    formularios,
    idsEconomia
  );

  const ordenamentoTerritorial = compararGrupo(
    formularios,
    [
      "viasMobilidade",
      "necessidadesInfraestruturasUrbanas",
      "intervencoesUrbanas",
      "inventarioPatrimonio",
      "planoManutencao",
    ]
  );

  const necessidadesSociais = compararGrupo(
    formularios,
    idsServicos
  );

  const prioridadesTecnologicas = compararGrupo(
    formularios,
    idsTecnologia
  );

  const parceriasPrioritarias = compararGrupo(
    formularios,
    idsParcerias
  );

  // ===================================================
  // PRIORIDADES ESTRATÉGICAS
  // ===================================================

  const prioridadesEstrategicas = compararTextos(
    formularios,
    [
      "prioridadesDesenvolvimento",
      "constrangimentosPrioridades",
      "medidasGestaoFinanceira",
      "melhoriasServicosDigitais",
      "intervencoesPrioritarias",
      "necessidadesImediatas",
      "resultadosDozeMeses",
    ]
  );

  // ===================================================
  // PROJECTOS ESTRUTURANTES
  // ===================================================

 const projetosEstruturantes = compararTextos(
  formularios,
  [
    "projectosApoio",
    "intervencoesPrioritarias",
  ]
);

  // ===================================================
  // RESPOSTAS ABERTAS POR TEMA
  // ===================================================

  const respostasAbertas = {
    desafiosGestao: compararTextos(
      formularios,
      [
        "dificuldadesCoordenacao",
        "dificuldadesCobranca",
        "constrangimentosPrioridades",
        "dificuldadesAtendimento",
      ]
    ),

    projetosInfraestruturas: compararTextos(
      formularios,
      [
        "aguaSaneamento",
        "residuosSolidos",
        "viasMobilidade",
        "intervencoesUrbanas",
        "intervencoesPrioritarias",
      ]
    ),

    obstaculosInvestimento: compararTextos(
      formularios,
      [
        "factoresInvestimento",
        "outrasCondicoesInvestimento",
      ]
    ),

    oportunidadesInvestimento: compararTextos(
      formularios,
      [
        "sectoresEconomicosPrioritarios",
        "outrosSectoresEconomicos",
        "entidadesParceiras",
        "outrasAreasConsultoria",
      ]
    ),

    intervencoesUrbanas: compararTextos(
      formularios,
      [
        "aguaSaneamento",
        "residuosSolidos",
        "viasMobilidade",
        "intervencoesUrbanas",
        "intervencoesPrioritarias",
      ]
    ),

    solucoesTecnologicas: compararTextos(
      formularios,
      [
        "sistemasInformaticos",
        "processosManuais",
        "limitacoesTecnologicas",
        "outrasLimitacoesTecnologicas",
        "solucoesTecnologicas",
        "outrasSolucoesTecnologicas",
        "requisitosTecnologicos",
      ]
    ),

    desafiosRecursos: compararTextos(
      formularios,
      [
        "areasContratacao",
        "areasFormacao",
        "dificuldadesCoordenacao",
        "equipamentosEmFalta",
      ]
    ),

    recomendacoes: compararTextos(
      formularios,
      [
        "observacoesRecomendacoes",
        "resultadosDozeMeses",
        "documentosNecessarios",
      ]
    ),
  };

  // ===================================================
  // INDICADORES COMPARATIVOS
  // ===================================================

  const todasOpcoes = [
    ...infraestruturas.opcoes,
    ...setoresEconomicos.opcoes,
    ...ordenamentoTerritorial.opcoes,
    ...necessidadesSociais.opcoes,
    ...prioridadesTecnologicas.opcoes,
    ...parceriasPrioritarias.opcoes,
  ];

  const opcoesMaisSeleccionadas = todasOpcoes
    .filter((item) => item.quantidade > 0)
    .sort(
      (a, b) =>
        b.quantidade - a.quantidade ||
        a.nome.localeCompare(b.nome, "pt")
    )
    .slice(0, 10)
    .map((item) => item.nome);

  const prioridadesMaisRecorrentes = [
    ...prioridadesEstrategicas,
    ...projetosEstruturantes,
  ]
    .sort(
      (a, b) =>
        b.quantidade - a.quantidade ||
        a.texto.localeCompare(b.texto, "pt")
    )
    .slice(0, 10)
    .map((item) => item.texto);

  const todosTemas = [
    ...todasOpcoes.map((item) =>
      normalizarChave(item.nome)
    ),
    ...prioridadesEstrategicas.map((item) =>
      normalizarChave(item.texto)
    ),
    ...projetosEstruturantes.map((item) =>
      normalizarChave(item.texto)
    ),
  ].filter(Boolean);

  const totalTemasIdentificados =
    new Set(todosTemas).size;

  // ===================================================
  // RESULTADO
  // ===================================================

  return {
    totalInqueritos: formularios.length,

    capacidadeInstitucional,

    infraestruturas,
    setoresEconomicos,
    ordenamentoTerritorial,
    necessidadesSociais,
    prioridadesTecnologicas,
    parceriasPrioritarias,

    prioridadesEstrategicas,
    projetosEstruturantes,

    respostasAbertas,

    indicadoresComparativos: {
      opcoesMaisSeleccionadas,
      prioridadesMaisRecorrentes,
      totalTemasIdentificados,
    },
  };
}
