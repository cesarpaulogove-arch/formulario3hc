
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  supabaseAdmin,
  DOCUMENTS_BUCKET,
} from "@/lib/supabase-admin";
import {
  COOKIE_NAME,
  validarSessaoPrivada,
} from "@/lib/private-auth";



const TAMANHO_MAXIMO = 10 * 1024 * 1024;
const MAXIMO_DOCUMENTOS_POR_PERGUNTA = 5;
const MAXIMO_DOCUMENTOS_POR_FORMULARIO = 30;


// =====================================================
// PERGUNTAS AUTORIZADAS A RECEBER ANEXOS
// =====================================================

const PERGUNTAS_COM_ANEXOS = new Set<string>([
  "organograma",
  "totalFuncionarios",
  "escolaridadeFuncionarios",
  "planoFormacao",
  "planoEstrategico",
  "planosAnuais",
  "orcamentoAnual",
  "fontesReceitasDespesas",
  "controloReceitas",
  "reclamacoesSugestoes",
  "sistemasInformaticos",
  "carteiraProjectos",
  "parceriasEconomicas",
  "inventarioPatrimonio",
  "planoManutencao",
  "projectosApoio",
  "documentosDisponiveis",
]);

const TIPOS_PERMITIDOS: Record<
  string,
  { extensao: string; assinatura: (bytes: Uint8Array) => boolean }
> = {
  "application/pdf": {
    extensao: "pdf",
    assinatura: (bytes) =>
      bytes.length >= 5 &&
      String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-",
  },

  "image/jpeg": {
    extensao: "jpg",
    assinatura: (bytes) =>
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff,
  },

  "image/png": {
    extensao: "png",
    assinatura: (bytes) =>
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a,
  },
};

// =====================================================
// TIPOS
// =====================================================

interface DocumentoPreparado {
  perguntaId: string;
  ficheiro: File;
  nomeOriginal: string;
  nomeArmazenado: string;
  mimeType: string;
  tamanho: number;
  storageKey: string;
  bytes: Uint8Array;
}

// =====================================================
// RESPOSTAS DE ERRO
// =====================================================

function erro(
  mensagem: string,
  status: number
) {
  return NextResponse.json(
    { error: mensagem },
    { status }
  );
}

// =====================================================
// SANITIZAR NOME ORIGINAL
// =====================================================

function sanitizarNome(nome: string): string {
  const nomeSeguro = nome
    .replace(/\\/g, "/")
    .split("/")
    .pop() ?? "documento";

  return nomeSeguro
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[<>:"|?*]/g, "_")
    .trim()
    .slice(0, 255) || "documento";
}

// =====================================================
// VALIDAR SE A ASSINATURA DO FICHEIRO É VÁLIDA
// =====================================================

function validarConteudo(
  mimeType: string,
  bytes: Uint8Array
): boolean {
  const configuracao = TIPOS_PERMITIDOS[mimeType];

  if (!configuracao) return false;

  return configuracao.assinatura(bytes);
}

// =====================================================
// REMOVER OBJECTOS DO SUPABASE
// =====================================================

async function removerObjectos(
  storageKeys: string[]
) {
  if (storageKeys.length === 0) return;

  try {
    const { error } = await supabaseAdmin.storage
      .from(DOCUMENTS_BUCKET)
      .remove(storageKeys);

    if (error) {
      console.error(
        "Erro ao remover documentos do Supabase:",
        error.message
      );
    }
  } catch (error) {
    console.error(
      "Falha na limpeza dos documentos:",
      error
    );
  }
}

// =====================================================
// POST — ENVIAR DOCUMENTOS
// =====================================================

export async function POST(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  const storageKeysEnviadas: string[] = [];

  try {
    // -----------------------------------------------
    // 1. VALIDAR ID DO FORMULÁRIO
    // -----------------------------------------------

    const { id } = await context.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return erro(
        "Identificador do inquérito inválido.",
        400
      );
    }

    const formularioId = Number(id);

    if (!Number.isSafeInteger(formularioId)) {
      return erro(
        "Identificador do inquérito inválido.",
        400
      );
    }

    // -----------------------------------------------
    // 2. VERIFICAR CONFIGURAÇÃO
    // -----------------------------------------------

    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.SUPABASE_SERVICE_ROLE_KEY
    ) {
      console.error(
        "Configuração do Supabase incompleta."
      );

      return erro(
        "O serviço de armazenamento de documentos não está configurado.",
        500
      );
    }

    // -----------------------------------------------
    // 3. CONFIRMAR EXISTÊNCIA DO INQUÉRITO
    // -----------------------------------------------

    const formulario = await prisma.formulario.findUnique({
      where: {
        id: formularioId,
      },
      select: {
        id: true,
        respostas: true,
      },
    });

    if (!formulario) {
      return erro(
        "O inquérito indicado não foi encontrado.",
        404
      );
    }

    // -----------------------------------------------
    // 4. LER FORM DATA
    // -----------------------------------------------

    let dados: FormData;

    try {
      dados = await request.formData();
    } catch {
      return erro(
        "Não foi possível interpretar os documentos enviados.",
        400
      );
    }

    const formularioIdEnviado = dados.get("formularioId");

    if (
      formularioIdEnviado !== null &&
      formularioIdEnviado !== String(formularioId)
    ) {
      return erro(
        "O identificador do formulário não corresponde ao endereço do pedido.",
        400
      );
    }

    const perguntas = dados.getAll("perguntaId");
    const ficheiros = dados.getAll("ficheiro");

    if (
      ficheiros.length === 0 ||
      perguntas.length === 0
    ) {
      return erro(
        "Seleccione pelo menos um documento.",
        400
      );
    }

    if (ficheiros.length !== perguntas.length) {
      return erro(
        "Os documentos não estão correctamente associados às perguntas.",
        400
      );
    }

    if (
      ficheiros.length >
      MAXIMO_DOCUMENTOS_POR_FORMULARIO
    ) {
      return erro(
        `O limite é de ${MAXIMO_DOCUMENTOS_POR_FORMULARIO} documentos por inquérito.`,
        400
      );
    }

    // -----------------------------------------------
    // 5. VALIDAR PERGUNTAS
    // -----------------------------------------------

    const respostas =
      formulario.respostas &&
      typeof formulario.respostas === "object" &&
      !Array.isArray(formulario.respostas)
        ? formulario.respostas as Record<string, unknown>
        : {};

    const quantidadePorPergunta = new Map<string, number>();

    const documentosPreparados: DocumentoPreparado[] = [];

    // -----------------------------------------------
    // 6. VALIDAR CADA FICHEIRO
    // -----------------------------------------------

    for (let indice = 0; indice < ficheiros.length; indice++) {
      const perguntaEntrada = perguntas[indice];
      const ficheiroEntrada = ficheiros[indice];

      if (
        typeof perguntaEntrada !== "string" ||
        !/^[a-zA-Z0-9_-]{1,120}$/.test(perguntaEntrada)
      ) {
        return erro(
          "Foi identificada uma pergunta inválida.",
          400
        );
      }

      const perguntaId = perguntaEntrada;
// A pergunta tem de estar autorizada a receber anexos.
            if (!PERGUNTAS_COM_ANEXOS.has(perguntaId)) {
            return erro(
                `A pergunta "${perguntaId}" não está autorizada a receber documentos.`,
                400
            );
            }
      if (!(ficheiroEntrada instanceof File)) {
        return erro(
          "Foi enviado um documento inválido.",
          400
        );
      }

      const ficheiro = ficheiroEntrada;

      if (!ficheiro.name || ficheiro.size <= 0) {
        return erro(
          "Foi seleccionado um documento vazio ou inválido.",
          400
        );
      }

      if (ficheiro.size > TAMANHO_MAXIMO) {
        return erro(
          `O documento "${sanitizarNome(ficheiro.name)}" ultrapassa o limite de 10 MB.`,
          400
        );
      }

      const configuracao =
        TIPOS_PERMITIDOS[ficheiro.type];

      if (!configuracao) {
        return erro(
          "Formato não permitido. Utilize PDF, JPG ou PNG.",
          400
        );
      }

      const quantidadeAtual =
        quantidadePorPergunta.get(perguntaId) ?? 0;

      if (
        quantidadeAtual >=
        MAXIMO_DOCUMENTOS_POR_PERGUNTA
      ) {
        return erro(
          `A pergunta "${perguntaId}" permite no máximo ${MAXIMO_DOCUMENTOS_POR_PERGUNTA} documentos.`,
          400
        );
      }

      quantidadePorPergunta.set(
        perguntaId,
        quantidadeAtual + 1
      );

      const bytes = new Uint8Array(
        await ficheiro.arrayBuffer()
      );

      if (!validarConteudo(ficheiro.type, bytes)) {
        return erro(
          `O conteúdo do documento "${sanitizarNome(ficheiro.name)}" não corresponde ao formato declarado.`,
          400
        );
      }

      const nomeOriginal = sanitizarNome(
        ficheiro.name
      );

      const nomeArmazenado =
        `${crypto.randomUUID()}.${configuracao.extensao}`;

      const storageKey =
        `${formularioId}/${perguntaId}/${nomeArmazenado}`;

      documentosPreparados.push({
        perguntaId,
        ficheiro,
        nomeOriginal,
        nomeArmazenado,
        mimeType: ficheiro.type,
        tamanho: ficheiro.size,
        storageKey,
        bytes,
      });
    }

    // -----------------------------------------------
    // 7. ENVIAR DOCUMENTOS PARA SUPABASE
    // -----------------------------------------------

    for (const documento of documentosPreparados) {
      const { error: erroUpload } =
        await supabaseAdmin.storage
          .from(DOCUMENTS_BUCKET)
          .upload(
            documento.storageKey,
            documento.bytes,
            {
              contentType: documento.mimeType,
              cacheControl: "3600",
              upsert: false,
            }
          );

      if (erroUpload) {
        console.error(
          "Erro de upload Supabase:",
          erroUpload.message
        );

        throw new Error(
          `Não foi possível armazenar o documento "${documento.nomeOriginal}".`
        );
      }

      storageKeysEnviadas.push(
        documento.storageKey
      );
    }

    // -----------------------------------------------
    // 8. REGISTAR METADADOS NO PRISMA
    // -----------------------------------------------

    await prisma.documentoFormulario.createMany({
      data: documentosPreparados.map((documento) => ({
        formularioId,
        perguntaId: documento.perguntaId,

        nomeOriginal: documento.nomeOriginal,
        nomeArmazenado: documento.nomeArmazenado,

        categoria: "DOCUMENTO_PERGUNTA",

        mimeType: documento.mimeType,
        tamanho: documento.tamanho,

        storageKey: documento.storageKey,
        storageProvider: "SUPABASE",
      })),
    });

    // -----------------------------------------------
    // 9. RESPOSTA DE SUCESSO
    // -----------------------------------------------

    return NextResponse.json(
      {
        sucesso: true,
        mensagem: "Documentos enviados com sucesso.",
        total: documentosPreparados.length,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error(
      "Erro ao processar documentos do inquérito:",
      error
    );

    // -----------------------------------------------
    // 10. LIMPEZA EM CASO DE FALHA
    // -----------------------------------------------

    await removerObjectos(storageKeysEnviadas);

    return erro(
      error instanceof Error
        ? error.message
        : "Ocorreu um erro ao guardar os documentos.",
      500
    );
  }
}
// =====================================================
// GET — CONSULTAR DOCUMENTOS DE UM INQUÉRITO
// =====================================================

export async function GET(
  request: NextRequest,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    // -----------------------------------------------
    // 1. VALIDAR SESSÃO PRIVADA
    // -----------------------------------------------

    const token = request.cookies.get(COOKIE_NAME)?.value;

    if (!token || !validarSessaoPrivada(token)) {
      return NextResponse.json(
        {
          sucesso: false,
          error: "Acesso não autorizado.",
        },
        {
          status: 401,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    // -----------------------------------------------
    // 2. VALIDAR ID DO INQUÉRITO
    // -----------------------------------------------

    const { id } = await context.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return NextResponse.json(
        {
          sucesso: false,
          error: "Identificador do inquérito inválido.",
        },
        { status: 400 }
      );
    }

    const formularioId = Number(id);

    if (!Number.isSafeInteger(formularioId)) {
      return NextResponse.json(
        {
          sucesso: false,
          error: "Identificador do inquérito inválido.",
        },
        { status: 400 }
      );
    }

    // -----------------------------------------------
    // 3. CONFIRMAR EXISTÊNCIA DO INQUÉRITO
    // -----------------------------------------------

    const formulario = await prisma.formulario.findUnique({
      where: {
        id: formularioId,
      },
      select: {
        id: true,
      },
    });

    if (!formulario) {
      return NextResponse.json(
        {
          sucesso: false,
          error: "O inquérito indicado não foi encontrado.",
        },
        { status: 404 }
      );
    }

    // -----------------------------------------------
    // 4. CONSULTAR APENAS OS DOCUMENTOS DO INQUÉRITO
    // -----------------------------------------------

    const documentos = await prisma.documentoFormulario.findMany({
      where: {
        formularioId,
      },

      orderBy: {
        createdAt: "desc",
      },

      select: {
        id: true,
        formularioId: true,
        perguntaId: true,
        nomeOriginal: true,
        mimeType: true,
        tamanho: true,
        createdAt: true,
      },
    });

    // -----------------------------------------------
    // 5. FORMATAR DOCUMENTOS
    // -----------------------------------------------

    const documentosFormatados = documentos.map((documento) => ({
      id: documento.id,
      formularioId: documento.formularioId,
      perguntaId: documento.perguntaId,
      nomeOriginal: documento.nomeOriginal,
      mimeType: documento.mimeType,
      tamanho: documento.tamanho,
      dataEnvio: documento.createdAt.toISOString(),
    }));

    // -----------------------------------------------
    // 6. DEVOLVER RESULTADO
    // -----------------------------------------------

    return NextResponse.json(
      {
        sucesso: true,
        formularioId,
        totalDocumentos: documentosFormatados.length,
        documentos: documentosFormatados,
      },
      {
        status: 200,
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate, private",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );
  } catch (error) {
    console.error(
      "Erro ao consultar documentos do inquérito:",
      error
    );

    return NextResponse.json(
      {
        sucesso: false,
        error: "Não foi possível consultar os documentos do inquérito.",
        details:
          process.env.NODE_ENV === "development" &&
          error instanceof Error
            ? error.message
            : undefined,
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}