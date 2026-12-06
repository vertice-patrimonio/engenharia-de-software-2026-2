import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSupabaseAdmin } from "@/lib/supabase";
import {
  criarTokenSessao,
  NOME_COOKIE_SESSAO,
  OPCOES_COOKIE_SESSAO,
} from "@/lib/sessao";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const email = String(body?.email || "").trim().toLowerCase();
    const senha = String(body?.senha || "");

    if (!email || !senha) {
      return NextResponse.json(
        { erro: "Informe e-mail e senha." },
        { status: 400 },
      );
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data: usuario, error } = await supabaseAdmin
      .from("usuarios")
      .select("id, nome, email, senha_hash, perfil_investidor")
      .eq("email", email)
      .maybeSingle();

    if (error) {
      console.error("Erro ao buscar usuário no login:", error);
      return NextResponse.json(
        { erro: "Erro interno ao autenticar." },
        { status: 500 },
      );
    }

    if (!usuario || !usuario.senha_hash) {
      return NextResponse.json(
        { erro: "E-mail ou senha inválidos." },
        { status: 401 },
      );
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha_hash);
    if (!senhaValida) {
      return NextResponse.json(
        { erro: "E-mail ou senha inválidos." },
        { status: 401 },
      );
    }

    const { data: carteira } = await supabaseAdmin
      .from("carteiras")
      .select("id")
      .eq("usuario_id", usuario.id)
      .order("criado_em", { ascending: true })
      .limit(1)
      .maybeSingle();

    const tokenSessao = criarTokenSessao(usuario.id, carteira?.id ?? null);

    const resposta = NextResponse.json({
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        perfil_investidor: usuario.perfil_investidor,
      },
    });

    resposta.cookies.set(
      NOME_COOKIE_SESSAO,
      tokenSessao,
      OPCOES_COOKIE_SESSAO,
    );

    return resposta;
  } catch (erro) {
    console.error("Erro em POST /api/auth/login:", erro);
    return NextResponse.json(
      { erro: "Erro interno ao realizar login." },
      { status: 500 },
    );
  }
}
