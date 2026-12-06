import { NextRequest, NextResponse } from "next/server";
import {
  NOME_COOKIE_SESSAO,
  OPCOES_COOKIE_SESSAO,
  obterSessaoAtual,
} from "@/lib/sessao";
import { getSupabaseAdmin } from "@/lib/supabase";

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
    const sessao = await obterSessaoAtual(request);
    if (!sessao) {
      return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data: usuario, error } = await supabaseAdmin
      .from("usuarios")
      .select("id, nome, email, perfil_investidor, criado_em")
      .eq("id", sessao.usuarioId)
      .maybeSingle();

    if (error || !usuario) {
      return NextResponse.json(
        { erro: "Usuário não encontrado." },
        { status: 404 },
      );
    }

    return NextResponse.json(usuario);
  } catch (erro) {
    if (isNextPrerenderError(erro)) throw erro;
    console.error("Erro em GET /api/usuarios:", erro);
    return NextResponse.json(
      { erro: "Erro interno ao carregar perfil." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const sessao = await obterSessaoAtual(request);
    if (!sessao) {
      return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const nome = String(body?.nome || "").trim();
    const perfilInvestidor = String(
      body?.perfil_investidor || body?.perfilInvestidor || "",
    )
      .trim()
      .toLowerCase();

    if (!nome) {
      return NextResponse.json(
        { erro: "O nome não pode ficar em branco." },
        { status: 400 },
      );
    }

    const supabaseAdmin = getSupabaseAdmin();
    const atualizacao: Record<string, string> = { nome };
    if (perfilInvestidor) {
      atualizacao.perfil_investidor = perfilInvestidor;
    }

    const { data, error } = await supabaseAdmin
      .from("usuarios")
      .update(atualizacao)
      .eq("id", sessao.usuarioId)
      .select("id, nome, email, perfil_investidor, criado_em")
      .single();

    if (error || !data) {
      console.error("Erro ao atualizar usuário:", error);
      return NextResponse.json(
        { erro: "Não foi possível atualizar os dados." },
        { status: 500 },
      );
    }

    return NextResponse.json(data);
  } catch (erro) {
    if (isNextPrerenderError(erro)) throw erro;
    console.error("Erro em PATCH /api/usuarios:", erro);
    return NextResponse.json(
      { erro: "Erro interno ao atualizar perfil." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const sessao = await obterSessaoAtual(request);
    if (!sessao) {
      return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });
    }

    const supabaseAdmin = getSupabaseAdmin();

    // 1. Busca todas as carteiras do usuário
    const { data: carteiras } = await supabaseAdmin
      .from("carteiras")
      .select("id")
      .eq("usuario_id", sessao.usuarioId);

    const idsCarteiras = (carteiras || []).map((c) => c.id);

    // 2. Remove operações, investimentos e carteiras vinculadas
    if (idsCarteiras.length > 0) {
      await supabaseAdmin
        .from("operacoes")
        .delete()
        .in("carteira_id", idsCarteiras);

      await supabaseAdmin
        .from("investimentos")
        .delete()
        .in("carteira_id", idsCarteiras);

      await supabaseAdmin
        .from("carteiras")
        .delete()
        .eq("usuario_id", sessao.usuarioId);
    }

    // 3. Remove o próprio usuário
    const { error: erroExclusao } = await supabaseAdmin
      .from("usuarios")
      .delete()
      .eq("id", sessao.usuarioId);

    if (erroExclusao) {
      console.error("Erro ao excluir usuário:", erroExclusao);
      return NextResponse.json(
        { erro: "Não foi possível excluir a conta no momento." },
        { status: 500 },
      );
    }

    // 4. Limpa o cookie de sessão
    const resposta = NextResponse.json({ ok: true });
    resposta.cookies.set(NOME_COOKIE_SESSAO, "", {
      ...OPCOES_COOKIE_SESSAO,
      maxAge: 0,
    });

    return resposta;
  } catch (erro) {
    if (isNextPrerenderError(erro)) throw erro;
    console.error("Erro em DELETE /api/usuarios:", erro);
    return NextResponse.json(
      { erro: "Erro interno ao excluir conta." },
      { status: 500 },
    );
  }
}
