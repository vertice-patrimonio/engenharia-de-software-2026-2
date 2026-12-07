import crypto from "crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

export const NOME_COOKIE_SESSAO = "vertice_sessao";
const DURACAO_SESSAO_SEGUNDOS = 60 * 60 * 24 * 7; // 7 dias

export interface DadosSessao {
  usuarioId: string;
  carteiraId: string | null;
  exp: number;
}

function getSecret(): string {
  const segredo = process.env.AUTH_SECRET;
  if (!segredo || segredo.length < 16) {
    throw new Error(
      "AUTH_SECRET não configurado ou muito curto (mínimo 16 caracteres).",
    );
  }
  return segredo;
}

function assinar(payloadBase64: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(payloadBase64)
    .digest("base64url");
}

export function criarTokenSessao(
  usuarioId: string,
  carteiraId: string | null,
): string {
  const payload: DadosSessao = {
    usuarioId,
    carteiraId,
    exp: Math.floor(Date.now() / 1000) + DURACAO_SESSAO_SEGUNDOS,
  };

  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString(
    "base64url",
  );
  const assinatura = assinar(payloadBase64);

  return `${payloadBase64}.${assinatura}`;
}

export function verificarTokenSessao(
  token: string | undefined | null,
): DadosSessao | null {
  if (!token || typeof token !== "string") return null;

  const partes = token.split(".");
  if (partes.length !== 2) return null;

  const [payloadBase64, assinaturaRecebida] = partes;
  if (!payloadBase64 || !assinaturaRecebida) return null;

  try {
    const assinaturaEsperada = assinar(payloadBase64);
    const bufRecebida = Buffer.from(assinaturaRecebida);
    const bufEsperada = Buffer.from(assinaturaEsperada);

    if (
      bufRecebida.length !== bufEsperada.length ||
      !crypto.timingSafeEqual(bufRecebida, bufEsperada)
    ) {
      return null;
    }

    const json = Buffer.from(payloadBase64, "base64url").toString("utf8");
    const dados = JSON.parse(json) as DadosSessao;

    if (!dados.usuarioId || typeof dados.exp !== "number") {
      return null;
    }

    if (dados.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return {
      usuarioId: dados.usuarioId,
      carteiraId: dados.carteiraId ?? null,
      exp: dados.exp,
    };
  } catch {
    return null;
  }
}

export async function obterSessaoAtual(
  request?: NextRequest,
): Promise<DadosSessao | null> {
  if (request) {
    const token = request.cookies.get(NOME_COOKIE_SESSAO)?.value;
    return verificarTokenSessao(token);
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(NOME_COOKIE_SESSAO)?.value;
  return verificarTokenSessao(token);
}

export const OPCOES_COOKIE_SESSAO = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: DURACAO_SESSAO_SEGUNDOS,
};
