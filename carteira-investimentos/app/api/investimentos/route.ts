import { NextRequest, NextResponse } from "next/server";
import { obterSessaoAtual } from "@/lib/sessao";
import { getSupabaseAdmin } from "@/lib/supabase";

function isNextPrerenderError(erro: unknown): boolean {
  if (!erro || typeof erro !== "object") return false;
  const digest = (erro as { digest?: unknown }).digest;
  return (
    typeof digest === "string" &&
    (digest.startsWith("NEXT_") || digest === "HANGING_PROMISE_REJECTION")
  );
}

async function resolverCarteiraId(
  usuarioId: string,
  carteiraIdSessao: string | null,
) {
  const supabaseAdmin = getSupabaseAdmin();

  if (carteiraIdSessao) {
    const { data } = await supabaseAdmin
      .from("carteiras")
      .select("id")
      .eq("id", carteiraIdSessao)
      .eq("usuario_id", usuarioId)
      .maybeSingle();

    if (data?.id) return data.id;
  }

  const { data: carteira } = await supabaseAdmin
    .from("carteiras")
    .select("id")
    .eq("usuario_id", usuarioId)
    .order("criado_em", { ascending: true })
    .limit(1)
    .maybeSingle();

  return carteira?.id ?? null;
}

export async function GET(request: NextRequest) {
  try {
    const sessao = await obterSessaoAtual(request);

    if (!sessao) {
      return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });
    }

    const carteiraId = await resolverCarteiraId(
      sessao.usuarioId,
      sessao.carteiraId,
    );

    if (!carteiraId) {
      return NextResponse.json({
        investimentos: [],
        totalInvestido: 0,
        quantidadeAtivos: 0,
      });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data, error } = await supabaseAdmin
      .from("investimentos")
      .select("*")
      .eq("carteira_id", carteiraId)
      .order("atualizado_em", { ascending: false });

    if (error) {
      console.error("Erro ao buscar investimentos:", error);
      return NextResponse.json(
        { erro: "Erro ao carregar investimentos." },
        { status: 500 },
      );
    }

    const investimentos = Array.isArray(data) ? data : [];
    const ativosEmCustodia = investimentos.filter(
      (item) => Number(item.quantidade || 0) > 0,
    );

    const totalInvestido = ativosEmCustodia.reduce(
      (acc, item) => acc + Number(item.valor_investido || 0),
      0,
    );

    return NextResponse.json({
      investimentos,
      totalInvestido,
      quantidadeAtivos: ativosEmCustodia.length,
    });
  } catch (erro) {
    if (isNextPrerenderError(erro)) {
      throw erro;
    }

    console.error("Erro interno em GET /api/investimentos:", erro);
    return NextResponse.json(
      { erro: "Erro interno ao carregar investimentos." },
      { status: 500 },
    );
  }
}
