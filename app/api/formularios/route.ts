
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  COOKIE_NAME,
  validarSessaoPrivada,
} from "@/lib/private-auth";

// =====================================================
// FUNÇÕES AUXILIARES
// =====================================================

function textoOpcional(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const resultado = value.trim();
  return resultado || null;
}

function objetoOpcional(
  value: unknown
): Record<string, unknown> | null {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    return null;
  }

  return value as Record<string, unknown>;
}

function listaOpcional(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;

  const itens = value
    .filter(
      (item): item is string => typeof item === "string"
    )
    .map((item) => item.trim())
    .filter(Boolean);

  return itens.length > 0 ? itens : undefined;
}

interface PrioridadeEstrategica {
  [key: string]: string;
  prioridade: string;
  areaIntervencao: string;
}

function converterPrioridades(
  value: unknown
): PrioridadeEstrategica[] | undefined {
  if (!Array.isArray(value)) return undefined;

  const prioridades = value
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" &&
        item !== null &&
        !Array.isArray(item)
    )
    .map((item) => ({
      prioridade: textoOpcional(item.prioridade) ?? "",
      areaIntervencao:
        textoOpcional(item.areaIntervencao ?? item.area) ?? "",
    }))
    .filter(
      (item) =>
        item.prioridade || item.areaIntervencao
    )
    .slice(0, 5);

  return prioridades.length > 0
    ? prioridades
    : undefined;
}

function converterProjetos(
  value: unknown,
  dados: Record<string, unknown>
): string[] | undefined {
  let projetos: unknown[] = [];

  if (Array.isArray(value)) {
    projetos = value;
  } else {
    projetos = [
      dados.projeto1,
      dados.projeto2,
      dados.projeto3,
    ];
  }

  const resultado = projetos
    .filter(
      (item): item is string => typeof item === "string"
    )
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 3);

  return resultado.length > 0 ? resultado : undefined;
}

// Aceita YYYY-MM-DD e datas ISO completas.
function converterData(value: unknown): Date | null {
  const data = textoOpcional(value);

  if (!data) return null;

  const corresponde =
    /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/.exec(data);

  if (!corresponde) return null;

  const ano = Number(corresponde[1]);
  const mes = Number(corresponde[2]);
  const dia = Number(corresponde[3]);

  const dataVerificacao = new Date(
    Date.UTC(ano, mes - 1, dia)
  );

  if (
    dataVerificacao.getUTCFullYear() !== ano ||
    dataVerificacao.getUTCMonth() !== mes - 1 ||
    dataVerificacao.getUTCDate() !== dia
  ) {
    return null;
  }

  const resultado = new Date(data);

  if (Number.isNaN(resultado.getTime())) {
    return null;
  }

  return resultado;
}

function validarDataRecebida(
  value: unknown,
  nomeCampo: string
): {
  data: Date | null;
  erro: string | null;
} {
  const recebida = textoOpcional(value);

  if (!recebida) {
    return { data: null, erro: null };
  }

  const data = converterData(recebida);

  if (!data) {
    return {
      data: null,
      erro: `${nomeCampo} não é válida.`,
    };
  }

  return { data, erro: null };
}

function respostaErro(
  error: unknown,
  mensagem: string,
  status: number
) {
  return NextResponse.json(
    {
      sucesso: false,
      error: mensagem,
      details:
        process.env.NODE_ENV === "development" &&
        error instanceof Error
          ? error.message
          : undefined,
    },
    { status }
  );
}

// =====================================================
// POST - REGISTAR INQUÉRITO INSTITUCIONAL
// =====================================================

export async function POST(request: NextRequest) {
  try {
    // -------------------------------------------------
    // 1. LER E VALIDAR JSON
    // -------------------------------------------------

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          sucesso: false,
          error: "O conteúdo enviado não é um JSON válido.",
        },
        { status: 400 }
      );
    }

    const dados = objetoOpcional(body);

    if (!dados) {
      return NextResponse.json(
        {
          sucesso: false,
          error: "Dados do inquérito inválidos.",
        },
        { status: 400 }
      );
    }

    // -------------------------------------------------
    // 2. RESPOSTAS DO FORMULÁRIO
    // -------------------------------------------------

    const respostas = objetoOpcional(dados.respostas);

    if (!respostas) {
      return NextResponse.json(
        {
          sucesso: false,
          error:
            "As respostas do inquérito não foram enviadas no formato esperado.",
        },
        { status: 400 }
      );
    }

    // -------------------------------------------------
    // 3. IDENTIFICAÇÃO INSTITUCIONAL
    // -------------------------------------------------

    // Campos pessoais antigos mantidos apenas
    // para compatibilidade com o modelo Prisma.

    const nome = textoOpcional(dados.nome);

    const cargo = textoOpcional(
      dados.cargo ?? dados.funcao
    );

    const funcao = textoOpcional(
      dados.funcao ?? dados.cargo
    );

    const instituicao = textoOpcional(
      dados.instituicao ??
      dados.empresa ??
      respostas.nomeOficialInstituicao
    );

    const departamento = textoOpcional(
      dados.departamento ??
      respostas.departamento
    );

    const email = textoOpcional(
      dados.email ??
      respostas.emailInstitucional
    );

    const telefone = textoOpcional(
      dados.telefone ??
      dados.contacto ??
      respostas.contactoInstitucional
    );

    // Apenas a instituição é obrigatória.
    if (!instituicao) {
      return NextResponse.json(
        {
          sucesso: false,
          error:
            "O nome oficial da instituição é obrigatório.",
        },
        { status: 400 }
      );
    }

    // Validar email institucional, quando preenchido.
    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        {
          sucesso: false,
          error:
            "O endereço de correio electrónico institucional não é válido.",
        },
        { status: 400 }
      );
    }

    // -------------------------------------------------
    // 4. DATA DE PREENCHIMENTO
    // -------------------------------------------------

    const resultadoDataPreenchimento =
      validarDataRecebida(
        dados.dataPreenchimento,
        "A data de preenchimento"
      );

    if (resultadoDataPreenchimento.erro) {
      return NextResponse.json(
        {
          sucesso: false,
          error: resultadoDataPreenchimento.erro,
        },
        { status: 400 }
      );
    }

    const dataPreenchimento =
      resultadoDataPreenchimento.data;

    const assinaturaResponsavel = textoOpcional(
      dados.assinaturaResponsavel
    );

    // -------------------------------------------------
    // 5. VALIDAÇÃO PELO MUNICÍPIO
    // -------------------------------------------------

    const nomeValidador = textoOpcional(
      dados.nomeValidador
    );

    const cargoValidador = textoOpcional(
      dados.cargoValidador
    );

    const assinatura = textoOpcional(
      dados.assinatura
    );

    const resultadoDataValidacao =
      validarDataRecebida(
        dados.dataValidacao,
        "A data de validação do Município"
      );

    if (resultadoDataValidacao.erro) {
      return NextResponse.json(
        {
          sucesso: false,
          error: resultadoDataValidacao.erro,
        },
        { status: 400 }
      );
    }

    const dataValidacao =
      resultadoDataValidacao.data;

    // -------------------------------------------------
    // 6. VALIDAÇÃO PELA 3HC
    // -------------------------------------------------

    const nomeConsultor = textoOpcional(
      dados.nomeConsultor
    );

    const cargoConsultor = textoOpcional(
      dados.cargoConsultor
    );

    const assinaturaConsultor = textoOpcional(
      dados.assinaturaConsultor
    );

    const resultadoDataValidacaoConsultor =
      validarDataRecebida(
        dados.dataValidacaoConsultor,
        "A data de validação da 3HC"
      );

    if (resultadoDataValidacaoConsultor.erro) {
      return NextResponse.json(
        {
          sucesso: false,
          error:
            resultadoDataValidacaoConsultor.erro,
        },
        { status: 400 }
      );
    }

    const dataValidacaoConsultor =
      resultadoDataValidacaoConsultor.data;

    // -------------------------------------------------
    // 7. COMPATIBILIDADE COM OS CAMPOS ANTIGOS
    // -------------------------------------------------

    const capacidadeInstitucional = textoOpcional(
      dados.capacidadeInstitucional
    );

    const desafiosGestao = textoOpcional(
      dados.desafiosGestao
    );

    const areasInfraestruturas = listaOpcional(
      dados.areasInfraestruturas
    );

    const outrasInfraestruturas = textoOpcional(
      dados.outrasInfraestruturas
    );

    const projetosInfraestruturas = textoOpcional(
      dados.projetosInfraestruturas
    );

    const setoresEconomicos = listaOpcional(
      dados.setoresEconomicos
    );

    const outrosSetoresEconomicos = textoOpcional(
      dados.outrosSetoresEconomicos
    );

    const obstaculosInvestimento = textoOpcional(
      dados.obstaculosInvestimento
    );

    const oportunidadesInvestimento = textoOpcional(
      dados.oportunidadesInvestimento
    );

    const desafiosOrdenamento = listaOpcional(
      dados.desafiosOrdenamento
    );

    const outrosDesafiosOrdenamento = textoOpcional(
      dados.outrosDesafiosOrdenamento
    );

    const intervencoesUrbanas = textoOpcional(
      dados.intervencoesUrbanas
    );

    const necessidadesSociais = listaOpcional(
      dados.necessidadesSociais
    );

    const outrasNecessidadesSociais = textoOpcional(
      dados.outrasNecessidadesSociais
    );

    const areasTecnologicas = listaOpcional(
      dados.areasTecnologicas
    );

    const solucoesTecnologicas = textoOpcional(
      dados.solucoesTecnologicas
    );

    const desafiosRecursos = textoOpcional(
      dados.desafiosRecursos
    );

    const parceriasPrioritarias = listaOpcional(
      dados.parceriasPrioritarias
    );

    const prioridadesEstrategicas =
      converterPrioridades(
        dados.prioridadesEstrategicas
      );

    const projetosEstruturantes =
      converterProjetos(
        dados.projetosEstruturantes,
        dados
      );

    const recomendacoes = textoOpcional(
      dados.recomendacoes
    );

    // -------------------------------------------------
    // 8. REGISTAR NA BASE DE DADOS
    // -------------------------------------------------

    const formulario = await prisma.formulario.create({
      data: {
        // Identificação institucional
        nome: nome ?? "Não aplicável",
        cargo: cargo ?? "Não aplicável",
        funcao: funcao ?? "Não aplicável",

        instituicao,
        departamento,
        email,
        telefone,

        // Compatibilidade com o campo antigo
        responsavel: nome ?? "Não aplicável",

        // Respostas das 12 secções
        respostas: respostas as never,

        // Assinatura do responsável
        assinaturaResponsavel,
        dataPreenchimento,

        // Validação pelo Município
        nomeValidador,
        cargoValidador,
        assinatura,
        dataValidacao,

        // Validação pela 3HC
        nomeConsultor,
        cargoConsultor,
        assinaturaConsultor,
        dataValidacaoConsultor,

        // Campos antigos preservados
        capacidadeInstitucional,
        desafiosGestao,

        areasInfraestruturas,
        outrasInfraestruturas,
        projetosInfraestruturas,

        setoresEconomicos,
        outrosSetoresEconomicos,
        obstaculosInvestimento,
        oportunidadesInvestimento,

        desafiosOrdenamento,
        outrosDesafiosOrdenamento,
        intervencoesUrbanas,

        necessidadesSociais,
        outrasNecessidadesSociais,

        areasTecnologicas,
        solucoesTecnologicas,

        desafiosRecursos,
        parceriasPrioritarias,

        prioridadesEstrategicas,
        projetosEstruturantes,
        recomendacoes,
      },
    });

    console.log(
      "Inquérito institucional de Namaacha registado:",
      formulario.id
    );

    return NextResponse.json(
      {
        sucesso: true,
        mensagem: "Inquérito registado com sucesso.",
        formulario,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "ERRO AO REGISTAR INQUÉRITO DE NAMAACHA:",
      error
    );

    return respostaErro(
      error,
      "Erro ao guardar o inquérito na base de dados.",
      500
    );
  }
}

// =====================================================
// GET - LISTAR INQUÉRITOS
// =====================================================

export async function GET(request: NextRequest) {
  try {
    // -------------------------------------------------
    // 1. VALIDAR SESSÃO PRIVADA
    // -------------------------------------------------

    const session = request.cookies.get(COOKIE_NAME)?.value;

    if (
      !session ||
      !validarSessaoPrivada(session)
    ) {
      return NextResponse.json(
        {
          sucesso: false,
          error: "Acesso não autorizado.",
        },
        { status: 401 }
      );
    }

    // -------------------------------------------------
    // 2. CONSULTAR REGISTOS
    // -------------------------------------------------

    const formularios = await prisma.formulario.findMany({
  orderBy: {
    createdAt: "desc",
  },
  include: {
    documentos: {
      select: {
        id: true,
        formularioId: true,
        perguntaId: true,
        nomeOriginal: true,
        nomeArmazenado: true,
        categoria: true,
        descricao: true,
        mimeType: true,
        tamanho: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    },
  },
});
    // -------------------------------------------------
    // 3. DEVOLVER RESULTADO
    // -------------------------------------------------

    return NextResponse.json(
      {
        sucesso: true,
        mensagem: "Inquéritos carregados com sucesso.",
        formularios,
        total: formularios.length,
      },
      {
        status: 200,
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate",
          Pragma: "no-cache",
        },
      }
    );
  } catch (error) {
    console.error(
      "ERRO AO BUSCAR INQUÉRITOS DE NAMAACHA:",
      error
    );

    return respostaErro(
      error,
      "Erro ao buscar os inquéritos.",
      500
    );
  }
}
