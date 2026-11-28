
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

import {
  COOKIE_NAME,
  validarSessaoPrivada,
} from "@/lib/private-auth";

import { gerarDiagnostico3HC } from "@/lib/diagnostico-3hc";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// =====================================================
// GET — DIAGNÓSTICO E DOCUMENTOS
// =====================================================

export async function GET(request: NextRequest) {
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
    // 2. CONSULTAR INQUÉRITOS
    // ================================================

    const formularios = await prisma.formulario.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    // ================================================
    // 3. GERAR DIAGNÓSTICO
    // ================================================

    const diagnostico = gerarDiagnostico3HC(formularios);

    // ================================================
    // 4. CONSULTAR DOCUMENTOS
    // ================================================

    const documentos = await prisma.documentoFormulario.findMany({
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

        formulario: {
          select: {
            id: true,
            nome: true,
            instituicao: true,
            departamento: true,
            cargo: true,
          },
        },
      },
    });

    // ================================================
    // 5. PREPARAR DOCUMENTOS PARA O PAINEL
    // ================================================

    const documentosFormatados = documentos.map((documento) => ({
      id: documento.id,

      formularioId: documento.formularioId,

      perguntaId: documento.perguntaId,

      nomeOriginal: documento.nomeOriginal,

      mimeType: documento.mimeType,

      tamanho: documento.tamanho,

      dataEnvio: documento.createdAt,

      participante: {
        id: documento.formulario.id,

        nome:
          documento.formulario.instituicao ||
          documento.formulario.nome ||
          "Instituição não identificada",

        departamento:
          documento.formulario.departamento || "",

        cargo:
          documento.formulario.cargo || "",
      },
    }));

    // ================================================
    // 6. DEVOLVER RESULTADOS
    // ================================================

    return NextResponse.json(
      {
        sucesso: true,

        mensagem:
          "Diagnóstico estratégico gerado com sucesso.",

        diagnostico,

        documentos: documentosFormatados,

        totalDocumentos: documentosFormatados.length,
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
      "ERRO AO GERAR DIAGNÓSTICO ESTRATÉGICO 3HC:",
      error
    );

    return NextResponse.json(
      {
        sucesso: false,

        error:
          "Não foi possível gerar o diagnóstico estratégico.",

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
