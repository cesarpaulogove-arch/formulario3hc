
import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";

import {
  criarSessaoPrivada,
  COOKIE_NAME,
  PRIVATE_COOKIE_OPTIONS,
} from "@/lib/private-auth";

const PRIVATE_EMAIL = process.env.PRIVATE_EMAIL || "";
const PRIVATE_PASSWORD = process.env.PRIVATE_PASSWORD || "";

export const runtime = "nodejs";

function safeCompare(a: string, b: string): boolean {
  const bufferA = Buffer.from(a, "utf8");
  const bufferB = Buffer.from(b, "utf8");

  if (bufferA.length !== bufferB.length) {
    return false;
  }

  return crypto.timingSafeEqual(bufferA, bufferB);
}

export async function POST(request: NextRequest) {
  try {
    if (!PRIVATE_EMAIL || !PRIVATE_PASSWORD) {
      console.error(
        "PRIVATE_EMAIL ou PRIVATE_PASSWORD não configurados."
      );

      return NextResponse.json(
        {
          success: false,
          error: "Autenticação não configurada no servidor.",
        },
        { status: 500 }
      );
    }

    let body: {
      email?: unknown;
      senha?: unknown;
    };

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "Pedido inválido.",
        },
        { status: 400 }
      );
    }

    if (
      typeof body?.email !== "string" ||
      typeof body?.senha !== "string"
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Informe o e-mail e a palavra-passe.",
        },
        { status: 400 }
      );
    }

    const email = body.email.trim().toLowerCase();
    const senha = body.senha;

    if (!email || !senha) {
      return NextResponse.json(
        {
          success: false,
          error: "Informe o e-mail e a palavra-passe.",
        },
        { status: 400 }
      );
    }

    const emailConfigurado = PRIVATE_EMAIL.trim().toLowerCase();

    const emailValido = safeCompare(
      email,
      emailConfigurado
    );

    const senhaValida = safeCompare(
      senha,
      PRIVATE_PASSWORD
    );

    if (!emailValido || !senhaValida) {
      return NextResponse.json(
        {
          success: false,
          error: "E-mail ou palavra-passe inválidos.",
        },
        { status: 401 }
      );
    }

    // Criar sessão privada assinada
    const token = criarSessaoPrivada();

    const response = NextResponse.json({
      success: true,
      message: "Acesso autorizado.",
    });

    response.cookies.set(
      COOKIE_NAME,
      token,
      PRIVATE_COOKIE_OPTIONS
    );

    return response;
  } catch (error) {
    console.error("Erro no login privado:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Erro interno de autenticação.",
      },
      { status: 500 }
    );
  }
}
