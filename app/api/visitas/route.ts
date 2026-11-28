
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// =====================================================
// GET - BUSCAR VISITAS (ACESSO PRIVADO)
// =====================================================

export async function GET(request: NextRequest) {
  try {
    // TODO: Validar a sessão 3hc_private_session
    // antes de permitir o acesso aos registos.
    //
    // Não basta verificar se o cookie existe.
    // É necessário validar a sua autenticidade.

    const visitas = await prisma.visita.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(visitas, {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (error) {
    console.error("ERRO AO BUSCAR VISITAS:", error);

    return NextResponse.json(
      {
        sucesso: false,
        error: "Erro ao buscar visitas.",
      },
      {
        status: 500,
      }
    );
  }
}
