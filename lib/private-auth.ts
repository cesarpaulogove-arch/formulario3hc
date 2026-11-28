
import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

// =====================================================
// CONFIGURAÇÕES
// =====================================================

export const COOKIE_NAME = "3hc_private_session";

export const SESSION_DURATION = 8 * 60 * 60; // 8 horas

interface SessaoPrivada {
  tipo: "3HC_PRIVATE";
  criadoEm: number;
  expiraEm: number;
}

// =====================================================
// OBTER SEGREDO
// =====================================================

function obterSecret(): string {
  const secret = process.env.AUTH_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET não configurado ou demasiado curto. Deve ter pelo menos 32 caracteres."
    );
  }

  return secret;
}

// =====================================================
// ASSINAR TOKEN
// =====================================================

function assinar(payload: string): string {
  return createHmac("sha256", obterSecret())
    .update(payload)
    .digest("base64url");
}

// =====================================================
// CRIAR SESSÃO PRIVADA
// =====================================================

export function criarSessaoPrivada(): string {
  const agora = Math.floor(Date.now() / 1000);

  const sessao: SessaoPrivada = {
    tipo: "3HC_PRIVATE",
    criadoEm: agora,
    expiraEm: agora + SESSION_DURATION,
  };

  const payload = Buffer.from(
    JSON.stringify(sessao)
  ).toString("base64url");

  const assinatura = assinar(payload);

  return `${payload}.${assinatura}`;
}

// =====================================================
// VALIDAR SESSÃO PRIVADA
// =====================================================

export function validarSessaoPrivada(
  token: string
): boolean {
  try {
    if (
      typeof token !== "string" ||
      !token ||
      token.length > 2048
    ) {
      return false;
    }

    const partes = token.split(".");

    if (partes.length !== 2) {
      return false;
    }

    const [payload, assinaturaRecebida] = partes;

    if (!payload || !assinaturaRecebida) {
      return false;
    }

    // Validar formato da assinatura
    if (!/^[A-Za-z0-9_-]+$/.test(assinaturaRecebida)) {
      return false;
    }

    // Calcular assinatura esperada
    const assinaturaEsperada = assinar(payload);

    const assinaturaBuffer = Buffer.from(
      assinaturaRecebida,
      "base64url"
    );

    const esperadaBuffer = Buffer.from(
      assinaturaEsperada,
      "base64url"
    );

    // Comparação segura
    if (
      assinaturaBuffer.length !== esperadaBuffer.length ||
      !timingSafeEqual(
        assinaturaBuffer,
        esperadaBuffer
      )
    ) {
      return false;
    }

    // Decodificar sessão
    const dados = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as Partial<SessaoPrivada>;

    const agora = Math.floor(Date.now() / 1000);

    // Validar estrutura
    if (
      dados.tipo !== "3HC_PRIVATE" ||
      typeof dados.criadoEm !== "number" ||
      typeof dados.expiraEm !== "number"
    ) {
      return false;
    }

    if (
      !Number.isSafeInteger(dados.criadoEm) ||
      !Number.isSafeInteger(dados.expiraEm)
    ) {
      return false;
    }

    // Validar validade temporal
    if (
      dados.criadoEm > agora ||
      dados.expiraEm <= agora ||
      dados.expiraEm <= dados.criadoEm ||
      dados.expiraEm - dados.criadoEm > SESSION_DURATION
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

// =====================================================
// CONFIGURAÇÕES DO COOKIE
// =====================================================

export const PRIVATE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_DURATION,
};
