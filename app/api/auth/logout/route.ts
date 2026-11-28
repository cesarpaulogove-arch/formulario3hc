
import { NextResponse } from "next/server";

import {
  COOKIE_NAME,
  PRIVATE_COOKIE_OPTIONS,
} from "@/lib/private-auth";

export const runtime = "nodejs";

export async function POST() {
  try {
    const response = NextResponse.json({
      success: true,
      message: "Sessão terminada com sucesso.",
    });

    response.cookies.set(COOKIE_NAME, "", {
      ...PRIVATE_COOKIE_OPTIONS,
      maxAge: 0,
      expires: new Date(0),
    });

    return response;
  } catch (error) {
    console.error("Erro ao terminar sessão privada:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Não foi possível terminar a sessão.",
      },
      { status: 500 }
    );
  }
}
