import { NextRequest, NextResponse } from "next/server";

interface EntradaCache {
  dados: Record<string, unknown>;
  expiraEm: number;
}

const CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutos para poupar cota da Brapi
const cacheCotacoes = new Map<string, EntradaCache>();

function isNextPrerenderError(erro: unknown): boolean {
  if (!erro || typeof erro !== "object") return false;
  const digest = (erro as { digest?: unknown }).digest;
  return (
    typeof digest === "string" &&
    (digest.startsWith("NEXT_") || digest === "HANGING_PROMISE_REJECTION")
  );
}

export async function GET(request: NextRequest) {
  try {
    const rawParam =
      request.nextUrl.searchParams.get("ticker") ||
      request.nextUrl.searchParams.get("tickers") ||
      "";

    const tickers = Array.from(
      new Set(
        rawParam
          .split(",")
          .map((item) => item.toUpperCase().trim())
          .filter(Boolean),
      ),
    ).slice(0, 20);

    if (tickers.length === 0) {
      return NextResponse.json(
        { erro: "Informe pelo menos um ticker em ?ticker=..." },
        { status: 400 },
      );
    }

    const token = process.env.BRAPI_KEY || process.env.BRAPI_TOKEN;
    if (!token) {
      console.error(
        "GET /api/cotacao: BRAPI_KEY / BRAPI_TOKEN não definido no ambiente.",
      );
      return NextResponse.json(
        { erro: "Token da Brapi não configurado no servidor." },
        { status: 500 },
      );
    }

    const agora = Date.now();
    const mapaResultados = new Map<string, Record<string, unknown>>();
    const tickersFaltantes: string[] = [];

    for (const simbolo of tickers) {
      const emCache = cacheCotacoes.get(simbolo);
      if (emCache && emCache.expiraEm > agora) {
        mapaResultados.set(simbolo, emCache.dados);
      } else {
        tickersFaltantes.push(simbolo);
      }
    }

    if (tickersFaltantes.length > 0) {
      try {
        const listaUrl = tickersFaltantes.map(encodeURIComponent).join(",");
        const url = `https://brapi.dev/api/quote/${listaUrl}`;

        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
          signal: AbortSignal.timeout(10000),
        });

        if (!res.ok) {
          const corpo = await res.text().catch(() => "");
          console.warn(
            `Brapi falhou para lote [${tickersFaltantes.join(",")}] (HTTP ${res.status}):`,
            corpo.slice(0, 200),
          );
        } else {
          const json = await res.json();
          const listaResultados = Array.isArray(json?.results)
            ? json.results
            : [];

          for (const item of listaResultados) {
            if (item && typeof item === "object") {
              const registro = item as Record<string, unknown>;
              const sym = String(registro.symbol || "").toUpperCase();
              if (sym) {
                cacheCotacoes.set(sym, {
                  dados: registro,
                  expiraEm: Date.now() + CACHE_TTL_MS,
                });
                mapaResultados.set(sym, registro);
              }
            }
          }
        }
      } catch (errLote) {
        if (isNextPrerenderError(errLote)) throw errLote;
        const msg =
          errLote instanceof Error ? errLote.message : String(errLote);
        console.warn(`Aviso ao consultar lote na Brapi: ${msg}`);
      }
    }

    const results = tickers
      .map((simbolo) => mapaResultados.get(simbolo))
      .filter((item): item is Record<string, unknown> => Boolean(item));

    if (results.length === 0) {
      return NextResponse.json(
        {
          erro: "Nenhuma cotação retornada pela Brapi.",
          results: [],
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      results,
      ticker: results[0]?.symbol,
      precoAtual:
        typeof results[0]?.regularMarketPrice === "number"
          ? results[0].regularMarketPrice
          : null,
      moeda: results[0]?.currency || "BRL",
    });
  } catch (erro) {
    if (isNextPrerenderError(erro)) {
      throw erro;
    }

    console.error("Erro inesperado em GET /api/cotacao:", erro);
    return NextResponse.json(
      {
        erro:
          erro instanceof Error
            ? erro.message
            : "Erro interno ao buscar cotações.",
      },
      { status: 500 },
    );
  }
}
