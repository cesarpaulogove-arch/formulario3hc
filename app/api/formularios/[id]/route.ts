
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

import {
  COOKIE_NAME,
  validarSessaoPrivada,
} from "@/lib/private-auth";

import {
  supabaseAdmin,
  DOCUMENTS_BUCKET,
} from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// =====================================================
// GET /api/documentos/[id]
//
// Abre ou descarrega um documento privado.
//
// Exemplos:
// GET /api/documentos/12
// GET /api/documentos/12?download=1
// =====================================================

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // ================================================
    // 1. VALIDAR SESSÃO PRIVADA
    // ================================================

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

    // ================================================
    // 2. VALIDAR ID
    // ================================================

    const { id } = await context.params;

    const documentoId = Number(id);

    if (
      !Number.isSafeInteger(documentoId) ||
      documentoId <= 0
    ) {
      return NextResponse.json(
        {
          sucesso: false,
          error: "Identificador do documento inválido.",
        },
        {
          status: 400,
        }
      );
    }

    // ================================================
    // 3. CONSULTAR DOCUMENTO NA BASE DE DADOS
    // ================================================

    const documento = await prisma.documentoFormulario.findUnique({
      where: {
        id: documentoId,
      },

      select: {
        id: true,
        nomeOriginal: true,
        mimeType: true,
        storageKey: true,
        tamanho: true,
      },
    });

    if (!documento) {
      return NextResponse.json(
        {
          sucesso: false,
          error: "Documento não encontrado.",
        },
        {
          status: 404,
        }
      );
    }

    // ================================================
    // 4. VALIDAR FORMATO DO DOCUMENTO
    // ================================================

    const tiposPermitidos = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    if (!tiposPermitidos.includes(documento.mimeType)) {
      return NextResponse.json(
        {
          sucesso: false,
          error: "Formato de documento não permitido.",
        },
        {
          status: 415,
        }
      );
    }

    // ================================================
    // 5. OBTER DOCUMENTO DO SUPABASE PRIVADO
    // ================================================

    const { data, error } = await supabaseAdmin.storage
      .from(DOCUMENTS_BUCKET)
      .download(documento.storageKey);

    if (error || !data) {
      console.error(
        "ERRO AO OBTER DOCUMENTO DO SUPABASE:",
        error
      );

      return NextResponse.json(
        {
          sucesso: false,
          error: "Não foi possível obter o documento.",
        },
        {
          status: 502,
        }
      );
    }

    // ================================================
    // 6. PREPARAR FICHEIRO
    // ================================================

    const ficheiro = await data.arrayBuffer();

    // ================================================
    // 7. DEFINIR ABERTURA OU DESCARGA
    // ================================================

    const descarregar =
      request.nextUrl.searchParams.get("download") === "1";

    const nomeSeguro = documento.nomeOriginal
      .replace(/[\r\n"\\/]/g, "_")
      .trim() || `documento-${documento.id}`;

    const nomeCodificado = encodeURIComponent(nomeSeguro);

    const disposition = descarregar
      ? "attachment"
      : "inline";

    // ================================================
    // 8. DEVOLVER DOCUMENTO
    // ================================================

    return new NextResponse(ficheiro, {
      status: 200,

      headers: {
        "Content-Type": documento.mimeType,

        "Content-Length": String(ficheiro.byteLength),

        "Content-Disposition":
          `${disposition}; filename="documento-${documento.id}"; filename*=UTF-8''${nomeCodificado}`,

        "Cache-Control":
          "private, no-store, no-cache, must-revalidate",

        Pragma: "no-cache",

        Expires: "0",

        "X-Content-Type-Options": "nosniff",

        "Content-Security-Policy":
          "default-src 'none'; sandbox",

        "Referrer-Policy": "no-referrer",
      },
    });
  } catch (error) {
    console.error(
      "ERRO AO ABRIR DOCUMENTO 3HC:",
      error
    );

    return NextResponse.json(
      {
        sucesso: false,

        error: "Não foi possível abrir o documento.",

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
