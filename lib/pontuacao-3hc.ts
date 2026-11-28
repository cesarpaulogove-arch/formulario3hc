
import "server-only";

import {
  SECOES,
  TOTAL_PERGUNTAS_CENTRAIS_3HC,
  perguntaAplicavel3HC,
  obterPerguntasCentrais3HC,
  type Pergunta,
  type RespostasFormulario,
} from "@/lib/estrutura-formulario-3hc";

// =====================================================
// TIPOS
// =====================================================

export interface RespostaFormulario3HC {
  id: number;
  nome?: string | null;
  cargo?: string | null;
  instituicao?: string | null;
  departamento?: string | null;
  respostas?: unknown;
  createdAt?: Date | string;
}

export interface IndicadorOpcao {
  nome: string;
  quantidade: number;
  percentagem: number;
}

export interface IndicadorTexto {
  texto: string;
  quantidade: number;
  percentagem: number;
}

export interface RespostaIndividualPergunta {
  numero: number;
  pergunta: string;
  resposta: string;
}

export interface ParticipanteDiagnostico {
  id: number;
  nome: string;
  cargo: string;
  instituicao: string;
  departamento: string;
  totalPerguntas: number;
  perguntasRespondidas: number;
  perguntasEmBranco: number;
  percentagemParticipacao: number;
  respostas: RespostaIndividualPergunta[];
}

export interface DepartamentoDiagnostico {
  departamento: string;
  totalParticipantes: number;
  totalPerguntasPossiveis: number;
  perguntasRespondidas: number;
  perguntasEmBranco: number;
  percentagemParticipacao: number;
  participantes: ParticipanteDiagnostico[];
}

export interface RespostaPorPergunta {
  numero: number;
  pergunta: string;
  tipo:
    | "ESCOLHA_UNICA"
    | "MULTIPLA_ESCOLHA"
    | "ABERTA"
    | "ESTRUTURADA";
  totalParticipantes: number;
  respostasPossiveis: number;
  percentagemPreenchimento: number;
  pontuacaoMedia?: number;
  escalaPontuacao?: number;
  principaisRespostas: IndicadorOpcao[];
  respostasIndividuais: {
    participanteId: number;
    nome: string;
    departamento: string;
    resposta: string;
  }[];
}

export interface AnalisePergunta {
  totalRespondentes: number;
  totalRespostas: number;
  opcoes: IndicadorOpcao[];
}

export interface ResultadoPontuacao3HC {
  totalInqueritos: number;

  participacao: {
    totalParticipantes: number;
    totalDepartamentos: number;
    totalPerguntas: number;
    totalRespostasPossiveis: number;
    totalRespostasFeitas: number;
    totalRespostasEmBranco: number;
    percentagemGeral: number;
  };

  participantes: ParticipanteDiagnostico[];
  departamentos: DepartamentoDiagnostico[];
  perguntas: RespostaPorPergunta[];

  capacidadeInstitucional: {
    distribuicao: IndicadorOpcao[];
    pontuacaoMedia: number;
    classificacao: string;
  };

  infraestruturas: AnalisePergunta;
  setoresEconomicos: AnalisePergunta;
  ordenamentoTerritorial: AnalisePergunta;
  necessidadesSociais: AnalisePergunta;
  prioridadesTecnologicas: AnalisePergunta;
  parceriasPrioritarias: AnalisePergunta;

  prioridadesEstrategicas: IndicadorTexto[];
  projetosEstruturantes: IndicadorTexto[];

  respostasAbertas: Record<string, number>;

  indicadoresGerais: {
    taxaParticipacao: number;
    respostasAbertas: number;
    respostasDeSeleccao: number;
    mediaRespostasPorInquerito: number;
  };
}

interface PerguntaNormalizada {
  id: string;
  numero?: number;
  pergunta: string;
  tipo: RespostaPorPergunta["tipo"];
  resposta: string;
  valorOriginal: unknown;
}

type MapaRespostas = Map<string, PerguntaNormalizada>;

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
      const interpretado: unknown = JSON.parse(texto);

      return obterObjecto(interpretado) ?? {};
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

    if (
      texto.startsWith("[") ||
      texto.startsWith("{")
    ) {
      try {
        const interpretado: unknown = JSON.parse(texto);

        return temConteudo(interpretado);
      } catch {
        return true;
      }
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
 * Converte respostas para texto legível.
 * Nas tabelas, preserva os nomes das linhas e colunas.
 */
function normalizarTexto(valor: unknown): string {
  if (valor === null || valor === undefined) {
    return "";
  }

  if (typeof valor === "string") {
    const texto = valor.trim();

    if (!texto) return "";

    try {
      const interpretado: unknown = JSON.parse(texto);

      if (
        obterObjecto(interpretado) ||
        Array.isArray(interpretado)
      ) {
        return normalizarTexto(interpretado);
      }
    } catch {
      // Texto normal.
    }

    return texto.replace(/\s+/g, " ");
  }

  if (
    typeof valor === "number" ||
    typeof valor === "boolean"
  ) {
    return String(valor);
  }

  if (Array.isArray(valor)) {
    return valor
      .map(normalizarTexto)
      .filter(Boolean)
      .join("; ");
  }

  const objeto = obterObjecto(valor);

  if (objeto) {
    return Object.entries(objeto)
      .map(([chave, item]) => {
        const texto = normalizarTexto(item);

        return texto ? `${chave}: ${texto}` : "";
      })
      .filter(Boolean)
      .join("; ");
  }

  return "";
}

function obterTipoDiagnostico(
  pergunta: Pergunta
): RespostaPorPergunta["tipo"] {
  switch (pergunta.tipo) {
    case "radio":
      return "ESCOLHA_UNICA";

    case "checkbox":
      return "MULTIPLA_ESCOLHA";

    case "table":
      return "ESTRUTURADA";

    case "text":
    case "textarea":
    case "number":
    default:
      return "ABERTA";
  }
}

function obterOpcoesSelecionadas(
  pergunta: PerguntaNormalizada
): string[] {
  if (pergunta.tipo === "MULTIPLA_ESCOLHA") {
    let valor = pergunta.valorOriginal;

    if (typeof valor === "string") {
      const texto = valor.trim();

      if (!texto) return [];

      try {
        const interpretado: unknown = JSON.parse(texto);

        if (Array.isArray(interpretado)) {
          valor = interpretado;
        }
      } catch {
        // Mantém o tratamento de respostas separadas por ponto e vírgula.
      }
    }

    if (Array.isArray(valor)) {
      return valor
        .map(normalizarTexto)
        .filter(Boolean);
    }

    if (typeof valor === "string") {
      return valor
        .split(";")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  if (pergunta.tipo === "ESCOLHA_UNICA") {
    const resposta = normalizarTexto(
      pergunta.valorOriginal
    );

    return resposta ? [resposta] : [];
  }

  return [];
}

function normalizarChave(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt")
    .replace(/\s+/g, " ")
    .trim();
}

// =====================================================
// ESTRUTURA OFICIAL DAS PERGUNTAS
// =====================================================

const TODAS_PERGUNTAS: Pergunta[] =
  SECOES.flatMap((secao) => secao.perguntas);

// Campos de identificação não entram na análise
// das perguntas centrais nem nos indicadores temáticos.
const IDS_IDENTIFICACAO = new Set<string>([
  "nomeOficialInstituicao",
  "contactoInstitucional",
  "emailInstitucional",
  "departamento",
]);

const PERGUNTAS_ANALISAVEIS =
  TODAS_PERGUNTAS.filter(
    (pergunta) =>
      !IDS_IDENTIFICACAO.has(pergunta.id)
  );

// As 52 perguntas centrais oficiais.
const PERGUNTAS_CENTRAIS =
  obterPerguntasCentrais3HC();

const TOTAL_PERGUNTAS =
  TOTAL_PERGUNTAS_CENTRAIS_3HC;

// Definições de todas as perguntas analisáveis,
// incluindo perguntas de seguimento.
const DEFINICOES_PERGUNTAS: PerguntaNormalizada[] =
  PERGUNTAS_ANALISAVEIS.map((pergunta) => ({
    id: pergunta.id,
    numero: pergunta.numero,
    pergunta: pergunta.titulo,
    tipo: obterTipoDiagnostico(pergunta),
    resposta: "",
    valorOriginal: undefined,
  }));

// Apenas as 52 perguntas centrais entram
// nos cálculos de participação.
const DEFINICOES_PERGUNTAS_CENTRAIS: PerguntaNormalizada[] =
  PERGUNTAS_CENTRAIS.map((pergunta) => ({
    id: pergunta.id,
    numero: pergunta.numero!,
    pergunta: pergunta.titulo,
    tipo: obterTipoDiagnostico(pergunta),
    resposta: "",
    valorOriginal: undefined,
  }));

// Mapa completo para localizar perguntas centrais
// e perguntas de seguimento.
const PERGUNTAS_POR_ID = new Map(
  DEFINICOES_PERGUNTAS.map((pergunta) => [
    pergunta.id,
    pergunta,
  ])
);

// Mapa com a estrutura oficial, incluindo condições.
const PERGUNTAS_OFICIAIS_POR_ID = new Map(
  TODAS_PERGUNTAS.map((pergunta) => [
    pergunta.id,
    pergunta,
  ])
);

function extrairPerguntas(
  respostas: unknown
): MapaRespostas {
  const dados = interpretarRespostas(respostas);
  const resultado: MapaRespostas = new Map();

  for (const definicao of DEFINICOES_PERGUNTAS) {
    const valor = dados[definicao.id];

    resultado.set(definicao.id, {
      ...definicao,
      valorOriginal: valor,
      resposta: normalizarTexto(valor),
    });
  }

  return resultado;
}

// =====================================================
// APLICABILIDADE DAS PERGUNTAS
// =====================================================

function obterRespostasParaCondicoes(
  mapa: MapaRespostas
): RespostasFormulario {
  const resultado: Record<string, unknown> = {};

  for (const [id, resposta] of mapa.entries()) {
    resultado[id] = resposta.valorOriginal;
  }

  return resultado as unknown as RespostasFormulario;
}

function perguntaEstaAplicavel(
  id: string,
  mapa: MapaRespostas
): boolean {
  const pergunta = PERGUNTAS_OFICIAIS_POR_ID.get(id);

  if (!pergunta) return false;

  return perguntaAplicavel3HC(
    pergunta,
    obterRespostasParaCondicoes(mapa)
  );
}

// =====================================================
// ANÁLISE INDIVIDUAL
// =====================================================

function analisarParticipante(
  formulario: RespostaFormulario3HC,
  respostas: MapaRespostas
): ParticipanteDiagnostico {
  const respostasIndividuais: RespostaIndividualPergunta[] = [];

  // Apenas as 52 perguntas centrais.
  for (const definicao of DEFINICOES_PERGUNTAS_CENTRAIS) {
    const resposta = respostas.get(definicao.id);

    if (
      !resposta ||
      !temConteudo(resposta.valorOriginal)
    ) {
      continue;
    }

    respostasIndividuais.push({
      numero: definicao.numero!,
      pergunta: definicao.pergunta,
      resposta: resposta.resposta,
    });
  }

  const perguntasRespondidas = respostasIndividuais.length;

  return {
    id: formulario.id,
    nome: normalizarTexto(formulario.nome) || "Sem nome",
    cargo: normalizarTexto(formulario.cargo),
    instituicao: normalizarTexto(formulario.instituicao),
    departamento:
      normalizarTexto(formulario.departamento) ||
      "Não indicado",

    totalPerguntas: TOTAL_PERGUNTAS,
    perguntasRespondidas,
    perguntasEmBranco:
      TOTAL_PERGUNTAS - perguntasRespondidas,

    percentagemParticipacao: calcularPercentagem(
      perguntasRespondidas,
      TOTAL_PERGUNTAS
    ),

    respostas: respostasIndividuais,
  };
}

// =====================================================
// ANÁLISE POR DEPARTAMENTO
// =====================================================

function analisarDepartamentos(
  participantes: ParticipanteDiagnostico[]
): DepartamentoDiagnostico[] {
  const grupos = new Map<
    string,
    ParticipanteDiagnostico[]
  >();

  for (const participante of participantes) {
    const departamento = participante.departamento;
    const grupo = grupos.get(departamento) ?? [];

    grupo.push(participante);
    grupos.set(departamento, grupo);
  }

  return Array.from(grupos.entries())
    .map(([departamento, membros]) => {
      const totalParticipantes = membros.length;

      const totalPerguntasPossiveis =
        totalParticipantes * TOTAL_PERGUNTAS;

      const perguntasRespondidas = membros.reduce(
        (total, membro) =>
          total + membro.perguntasRespondidas,
        0
      );

      const perguntasEmBranco =
        totalPerguntasPossiveis - perguntasRespondidas;

      return {
        departamento,
        totalParticipantes,
        totalPerguntasPossiveis,
        perguntasRespondidas,
        perguntasEmBranco,

        percentagemParticipacao: calcularPercentagem(
          perguntasRespondidas,
          totalPerguntasPossiveis
        ),

        participantes: membros,
      };
    })
    .sort(
      (a, b) =>
        b.percentagemParticipacao -
          a.percentagemParticipacao ||
        a.departamento.localeCompare(b.departamento, "pt")
    );
}

// =====================================================
// ANÁLISE DE CADA PERGUNTA
// =====================================================

function analisarPerguntas(
  formularios: RespostaFormulario3HC[],
  respostasPorFormulario: Map<number, MapaRespostas>
): RespostaPorPergunta[] {
  return DEFINICOES_PERGUNTAS_CENTRAIS.map((definicao) => {
    const frequencias = new Map<string, number>();

    const respostasIndividuais:
      RespostaPorPergunta["respostasIndividuais"] = [];

    let totalRespondentes = 0;

    for (const formulario of formularios) {
      const mapa =
        respostasPorFormulario.get(formulario.id);

      const resposta = mapa?.get(definicao.id);

      if (
        !resposta ||
        !temConteudo(resposta.valorOriginal)
      ) {
        continue;
      }

      totalRespondentes++;

      respostasIndividuais.push({
        participanteId: formulario.id,
        nome:
          normalizarTexto(formulario.nome) ||
          "Sem nome",
        departamento:
          normalizarTexto(formulario.departamento) ||
          "Não indicado",
        resposta: resposta.resposta,
      });

      if (
        definicao.tipo === "ESCOLHA_UNICA" ||
        definicao.tipo === "MULTIPLA_ESCOLHA"
      ) {
        const opcoes = obterOpcoesSelecionadas(resposta);

        for (const opcao of new Set(opcoes)) {
          frequencias.set(
            opcao,
            (frequencias.get(opcao) ?? 0) + 1
          );
        }
      }
    }

    const principaisRespostas: IndicadorOpcao[] =
      Array.from(frequencias.entries())
        .map(([nome, quantidade]) => ({
          nome,
          quantidade,
          percentagem: calcularPercentagem(
            quantidade,
            totalRespondentes
          ),
        }))
        .sort(
          (a, b) =>
            b.quantidade - a.quantidade ||
            a.nome.localeCompare(b.nome, "pt")
        );

    return {
      numero: definicao.numero!,
      pergunta: definicao.pergunta,
      tipo: definicao.tipo,

      totalParticipantes: totalRespondentes,
      respostasPossiveis: formularios.length,

      percentagemPreenchimento: calcularPercentagem(
        totalRespondentes,
        formularios.length
      ),

      principaisRespostas,
      respostasIndividuais,
    };
  });
}

// =====================================================
// ANÁLISE TEMÁTICA
// =====================================================

/**
 * IDs oficiais agrupados por tema.
 *
 * Os grupos são baseados nas secções do formulário,
 * não em pontuações ou classificações inventadas.
 */
const GRUPOS_TEMATICOS = {
  infraestruturas: [
    "aguaSaneamento",
    "residuosSolidos",
    "viasMobilidade",
    "necessidadesInfraestruturasUrbanas",
    "intervencoesUrbanas",
    "inventarioPatrimonio",
    "planoManutencao",
    "intervencoesPrioritarias",
  ],

  setoresEconomicos: [
    "sectoresEconomicosPrioritarios",
    "outrosSectoresEconomicos",
    "carteiraProjectos",
    "factoresInvestimento",
    "outrasCondicoesInvestimento",
    "parceriasEconomicas",
    "entidadesParceiras",
    "apoioConsultoriaEconomica",
    "outrasAreasConsultoria",
  ],

  ordenamentoTerritorial: [
    "viasMobilidade",
    "necessidadesInfraestruturasUrbanas",
    "intervencoesUrbanas",
    "inventarioPatrimonio",
    "planoManutencao",
    "intervencoesPrioritarias",
  ],

  necessidadesSociais: [
    "servicosProcurados",
    "qualidadeAtendimento",
    "dificuldadesAtendimento",
    "acompanhamentoPedidos",
    "reclamacoesSugestoes",
    "canaisReclamacoes",
    "servicosDigitaisAbrangencia",
    "melhoriasServicosDigitais",
    "tresMelhoriasAtendimento",
  ],

  prioridadesTecnologicas: [
    "sistemasInformaticos",
    "processosManuais",
    "limitacoesTecnologicas",
    "outrasLimitacoesTecnologicas",
    "solucoesTecnologicas",
    "outrasSolucoesTecnologicas",
    "requisitosTecnologicos",
    "iniciativaPiloto",
  ],

  parceriasPrioritarias: [
    "projectosApoio",
    "parceirosPretendidos",
    "colaboracao3HC",
    "modeloColaboracao",
    "outroModeloColaboracao",
    "parceriasEconomicas",
    "entidadesParceiras",
  ],
} as const;

/**
 * Analisa um conjunto de perguntas temáticas.
 *
 * Inclui escolhas e respostas abertas.
 * Respeita as condições oficiais das perguntas.
 *
 * A percentagem de cada opção é calculada sobre
 * os participantes que responderam à pergunta
 * de origem, e não sobre o total do grupo.
 */
function analisarGrupoTematico(
  ids: readonly string[],
  formularios: RespostaFormulario3HC[],
  respostasPorFormulario: Map<number, MapaRespostas>
): AnalisePergunta {
  const frequencias = new Map<
    string,
    {
      nome: string;
      perguntaId: string;
      quantidade: number;
    }
  >();

  // Denominador próprio para cada pergunta.
  const denominadores = new Map<string, number>();

  const participantesRespondentes = new Set<number>();

  let totalRespostas = 0;

  for (const formulario of formularios) {
    const mapa =
      respostasPorFormulario.get(formulario.id);

    if (!mapa) continue;

    for (const id of ids) {
      const resposta = mapa.get(id);
      const definicao = PERGUNTAS_POR_ID.get(id);

      if (
        !resposta ||
        !definicao ||
        !temConteudo(resposta.valorOriginal) ||
        !perguntaEstaAplicavel(id, mapa)
      ) {
        continue;
      }

      participantesRespondentes.add(formulario.id);
      totalRespostas++;

      denominadores.set(
        id,
        (denominadores.get(id) ?? 0) + 1
      );

      let valores: string[] = [];

      if (
        definicao.tipo === "ESCOLHA_UNICA" ||
        definicao.tipo === "MULTIPLA_ESCOLHA"
      ) {
        valores = obterOpcoesSelecionadas(resposta);
      } else {
        valores = extrairValoresTextuais(
          resposta.valorOriginal
        );
      }

      for (const valor of new Set(valores)) {
        const chave = `${id}::${valor}`;
        const existente = frequencias.get(chave);

        if (existente) {
          existente.quantidade++;
        } else {
          frequencias.set(chave, {
            nome: `${definicao.pergunta}: ${valor}`,
            perguntaId: id,
            quantidade: 1,
          });
        }
      }
    }
  }

  const totalRespondentes =
    participantesRespondentes.size;

  const opcoes: IndicadorOpcao[] =
    Array.from(frequencias.values())
      .map((item) => {
        const denominador =
          denominadores.get(item.perguntaId) ?? 0;

        return {
          nome: item.nome,
          quantidade: item.quantidade,
          percentagem: calcularPercentagem(
            item.quantidade,
            denominador
          ),
        };
      })
      .sort(
        (a, b) =>
          b.quantidade - a.quantidade ||
          a.nome.localeCompare(b.nome, "pt")
      );

  return {
    totalRespondentes,
    totalRespostas,
    opcoes,
  };
}

/**
 * Extrai conteúdo textual de respostas abertas e tabelas.
 * Os nomes das linhas/colunas são preservados.
 */
function extrairValoresTextuais(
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
        obterObjecto(interpretado) ||
        Array.isArray(interpretado)
      ) {
        return extrairValoresTextuais(
          interpretado,
          contexto
        );
      }
    } catch {
      // Texto normal.
    }

    return [texto.replace(/\s+/g, " ")];
  }

  if (
    typeof valor === "number" ||
    typeof valor === "boolean"
  ) {
    return [`${contexto}${String(valor)}`];
  }

  if (Array.isArray(valor)) {
    return valor.flatMap((item, index) =>
      extrairValoresTextuais(
        item,
        contexto || `Linha ${index + 1}: `
      )
    );
  }

  const objeto = obterObjecto(valor);

  if (objeto) {
    return Object.entries(objeto).flatMap(
      ([chave, item]) => {
        const novoContexto = contexto
          ? `${contexto}${chave}: `
          : `${chave}: `;

        return extrairValoresTextuais(
          item,
          novoContexto
        );
      }
    );
  }

  return [];
}

// =====================================================
// PRIORIDADES E PROJECTOS
// =====================================================

/**
 * Agrupa respostas textuais semelhantes.
 *
 * A frequência representa o número de participantes
 * que mencionaram aquele conteúdo.
 *
 * A percentagem representa a proporção relativamente
 * ao total de inquéritos.
 */
function analisarTextosTematicos(
  ids: readonly string[],
  formularios: RespostaFormulario3HC[],
  respostasPorFormulario: Map<number, MapaRespostas>
): IndicadorTexto[] {
  const frequencias = new Map<
    string,
    {
      texto: string;
      participantes: Set<number>;
    }
  >();

  for (const formulario of formularios) {
    const mapa =
      respostasPorFormulario.get(formulario.id);

    if (!mapa) continue;

    for (const id of ids) {
      const resposta = mapa.get(id);
      const definicao = PERGUNTAS_POR_ID.get(id);

      if (
        !resposta ||
        !definicao ||
        !temConteudo(resposta.valorOriginal) ||
        !perguntaEstaAplicavel(id, mapa)
      ) {
        continue;
      }

      const valores = extrairValoresTextuais(
        resposta.valorOriginal
      );

      for (const valor of valores) {
        const texto = valor.trim();

        if (!texto) continue;

        const chave = normalizarChave(texto);

        if (!chave) continue;

        const existente = frequencias.get(chave);

        if (existente) {
          existente.participantes.add(formulario.id);
        } else {
          frequencias.set(chave, {
            texto,
            participantes: new Set([formulario.id]),
          });
        }
      }
    }
  }

  return Array.from(frequencias.values())
    .map((item) => ({
      texto: item.texto,
      quantidade: item.participantes.size,
      percentagem: calcularPercentagem(
        item.participantes.size,
        formularios.length
      ),
    }))
    .sort(
      (a, b) =>
        b.quantidade - a.quantidade ||
        a.texto.localeCompare(b.texto, "pt")
    );
}

const IDS_PRIORIDADES_ESTRATEGICAS = [
  "prioridadesDesenvolvimento",
  "constrangimentosPrioridades",
  "medidasGestaoFinanceira",
  "melhoriasServicosDigitais",
  "intervencoesPrioritarias",
  "necessidadesImediatas",
  "resultadosDozeMeses",
] as const;

const IDS_PROJETOS_ESTRUTURANTES = [
  "projectosApoio",
  "intervencoesPrioritarias",
] as const;

// =====================================================
// INDICADORES GERAIS
// =====================================================

function contarRespostasAbertas(
  perguntas: RespostaPorPergunta[]
): Record<string, number> {
  const resultado: Record<string, number> = {};

  for (const pergunta of perguntas) {
    if (
      pergunta.tipo === "ABERTA" ||
      pergunta.tipo === "ESTRUTURADA"
    ) {
      resultado[pergunta.pergunta] =
        pergunta.totalParticipantes;
    }
  }

  return resultado;
}

// =====================================================
// FUNÇÃO PRINCIPAL
// =====================================================

export function calcularPontuacao3HC(
  formularios: RespostaFormulario3HC[]
): ResultadoPontuacao3HC {
  const totalInqueritos = formularios.length;

  const respostasPorFormulario =
    new Map<number, MapaRespostas>();

  for (const formulario of formularios) {
    respostasPorFormulario.set(
      formulario.id,
      extrairPerguntas(formulario.respostas)
    );
  }

  // ---------------------------------------------------
  // Participantes
  // ---------------------------------------------------

  const participantes = formularios
    .map((formulario) =>
      analisarParticipante(
        formulario,
        respostasPorFormulario.get(formulario.id) ??
          new Map()
      )
    )
    .sort(
      (a, b) =>
        b.percentagemParticipacao -
          a.percentagemParticipacao ||
        a.nome.localeCompare(b.nome, "pt")
    );

  // ---------------------------------------------------
  // Departamentos e perguntas
  // ---------------------------------------------------

  const departamentos =
    analisarDepartamentos(participantes);

  const perguntas = analisarPerguntas(
    formularios,
    respostasPorFormulario
  );

  // ---------------------------------------------------
  // Participação geral
  // ---------------------------------------------------

  const totalRespostasFeitas = participantes.reduce(
    (total, participante) =>
      total + participante.perguntasRespondidas,
    0
  );

  const totalRespostasPossiveis =
    totalInqueritos * TOTAL_PERGUNTAS;

  const totalRespostasEmBranco =
    totalRespostasPossiveis - totalRespostasFeitas;

  const percentagemGeral = calcularPercentagem(
    totalRespostasFeitas,
    totalRespostasPossiveis
  );

  // ---------------------------------------------------
  // Respostas abertas e de selecção
  // ---------------------------------------------------

  const respostasAbertas =
    contarRespostasAbertas(perguntas);

  const totalRespostasAbertas = perguntas
    .filter(
      (pergunta) =>
        pergunta.tipo === "ABERTA" ||
        pergunta.tipo === "ESTRUTURADA"
    )
    .reduce(
      (total, pergunta) =>
        total + pergunta.totalParticipantes,
      0
    );

  const totalRespostasDeSeleccao = perguntas
    .filter(
      (pergunta) =>
        pergunta.tipo === "ESCOLHA_UNICA" ||
        pergunta.tipo === "MULTIPLA_ESCOLHA"
    )
    .reduce(
      (total, pergunta) =>
        total + pergunta.totalParticipantes,
      0
    );

  const mediaRespostasPorInquerito =
    totalInqueritos > 0
      ? Number(
          (
            totalRespostasFeitas / totalInqueritos
          ).toFixed(2)
        )
      : 0;

  // ---------------------------------------------------
  // Indicadores temáticos
  // ---------------------------------------------------

  const infraestruturas = analisarGrupoTematico(
    GRUPOS_TEMATICOS.infraestruturas,
    formularios,
    respostasPorFormulario
  );

  const setoresEconomicos = analisarGrupoTematico(
    GRUPOS_TEMATICOS.setoresEconomicos,
    formularios,
    respostasPorFormulario
  );

  const ordenamentoTerritorial = analisarGrupoTematico(
    GRUPOS_TEMATICOS.ordenamentoTerritorial,
    formularios,
    respostasPorFormulario
  );

  const necessidadesSociais = analisarGrupoTematico(
    GRUPOS_TEMATICOS.necessidadesSociais,
    formularios,
    respostasPorFormulario
  );

  const prioridadesTecnologicas = analisarGrupoTematico(
    GRUPOS_TEMATICOS.prioridadesTecnologicas,
    formularios,
    respostasPorFormulario
  );

  const parceriasPrioritarias = analisarGrupoTematico(
    GRUPOS_TEMATICOS.parceriasPrioritarias,
    formularios,
    respostasPorFormulario
  );

  // ---------------------------------------------------
  // Prioridades estratégicas e projectos
  // ---------------------------------------------------

  const prioridadesEstrategicas =
    analisarTextosTematicos(
      IDS_PRIORIDADES_ESTRATEGICAS,
      formularios,
      respostasPorFormulario
    );

  const projetosEstruturantes =
    analisarTextosTematicos(
      IDS_PROJETOS_ESTRUTURANTES,
      formularios,
      respostasPorFormulario
    );

  // ---------------------------------------------------
  // Resultado
  // ---------------------------------------------------

  return {
    totalInqueritos,

    participacao: {
      totalParticipantes: totalInqueritos,
      totalDepartamentos: departamentos.length,
      totalPerguntas: TOTAL_PERGUNTAS,
      totalRespostasPossiveis,
      totalRespostasFeitas,
      totalRespostasEmBranco,
      percentagemGeral,
    },

    participantes,
    departamentos,
    perguntas,

    capacidadeInstitucional: {
      distribuicao: [],
      pontuacaoMedia: 0,
      classificacao:
        "Sem escala de pontuação definida no formulário.",
    },

    infraestruturas,
    setoresEconomicos,
    ordenamentoTerritorial,
    necessidadesSociais,
    prioridadesTecnologicas,
    parceriasPrioritarias,

    prioridadesEstrategicas,
    projetosEstruturantes,

    respostasAbertas,

    indicadoresGerais: {
      taxaParticipacao: percentagemGeral,
      respostasAbertas: totalRespostasAbertas,
      respostasDeSeleccao: totalRespostasDeSeleccao,
      mediaRespostasPorInquerito,
    },
  };
}
