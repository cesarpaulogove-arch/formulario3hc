
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

import {
  COOKIE_NAME,
  validarSessaoPrivada,
} from "@/lib/private-auth";

import { calcularPontuacao3HC } from "@/lib/pontuacao-3hc";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

const headersPrivados = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
  Expires: "0",
};

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // 1. Validar sessão privada
    const token = request.cookies.get(COOKIE_NAME)?.value;

    if (!token || !validarSessaoPrivada(token)) {
      return NextResponse.json(
        {
          sucesso: false,
          error: "Acesso não autorizado.",
        },
        {
          status: 401,
          headers: headersPrivados,
        }
      );
    }

    // 2. Validar identificador
    const { id } = await context.params;

    const formularioId = Number(id);

    if (
      !id ||
      !Number.isSafeInteger(formularioId) ||
      formularioId <= 0
    ) {
      return NextResponse.json(
        {
          sucesso: false,
          error: "Identificador do inquérito inválido.",
        },
        {
          status: 400,
          headers: headersPrivados,
        }
      );
    }

    // 3. Procurar o inquérito
    const formulario = await prisma.formulario.findUnique({
      where: {
        id: formularioId,
      },
    });

    if (!formulario) {
      return NextResponse.json(
        {
          sucesso: false,
          error: "Inquérito não encontrado.",
        },
        {
          status: 404,
          headers: headersPrivados,
        }
      );
    }

    // 4. Calcular diagnóstico individual
    // O cálculo utiliza exclusivamente o inquérito seleccionado.
    // A participação considera as 52 perguntas centrais.
    const pontuacao = calcularPontuacao3HC([formulario]);

    // 5. Devolver resultado
    return NextResponse.json(
      {
        sucesso: true,
        mensagem: "Diagnóstico individual carregado com sucesso.",

        formulario: {
          id: formulario.id,
          nome: formulario.nome,
          cargo: formulario.cargo,
          instituicao: formulario.instituicao,
          departamento: formulario.departamento,
          funcao: formulario.funcao,
          email: formulario.email,
          respostas: formulario.respostas,
          createdAt: formulario.createdAt,
        },

        diagnostico: pontuacao,
      },
      {
        status: 200,
        headers: headersPrivados,
      }
    );
  } catch (error) {
    console.error(
      "ERRO AO CONSULTAR DIAGNÓSTICO INDIVIDUAL 3HC:",
      error
    );

    return NextResponse.json(
      {
        sucesso: false,
        error: "Não foi possível carregar o diagnóstico individual.",

        details:
          process.env.NODE_ENV === "development" &&
          error instanceof Error
            ? error.message
            : undefined,
      },
      {
        status: 500,
        headers: headersPrivados,
      }
    );
  }
}
