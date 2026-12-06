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
    const nome = String(body?.nome || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const senha = String(body?.senha || "");
    const perfilInvestidor = String(
      body?.perfil_investidor || body?.perfilInvestidor || "moderado",
    )
      .trim()
      .toLowerCase();

    if (!nome || !email || !senha) {
      return NextResponse.json(
        { erro: "Preencha nome, e-mail e senha." },
        { status: 400 },
      );
    }

    if (senha.length < 6) {
      return NextResponse.json(
        { erro: "A senha deve ter pelo menos 6 caracteres." },
        { status: 400 },
      );
    }

    const supabaseAdmin = getSupabaseAdmin();

    const { data: usuarioExistente, error: erroBusca } = await supabaseAdmin
      .from("usuarios")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (erroBusca) {
      console.error("Erro ao verificar e-mail no cadastro:", erroBusca);
      return NextResponse.json(
        { erro: "Erro interno ao verificar cadastro." },
        { status: 500 },
      );
    }

    if (usuarioExistente) {
      return NextResponse.json(
        { erro: "Já existe uma conta cadastrada com este e-mail." },
        { status: 409 },
      );
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const { data: novoUsuario, error: erroInserirUsuario } = await supabaseAdmin
      .from("usuarios")
      .insert({
        nome,
        email,
        senha_hash: senhaHash,
        perfil_investidor: perfilInvestidor,
      })
      .select("id, nome, email, perfil_investidor")
      .single();

    if (erroInserirUsuario || !novoUsuario) {
      console.error("Erro ao criar usuário:", erroInserirUsuario);
      return NextResponse.json(
        { erro: "Não foi possível concluir o cadastro." },
        { status: 500 },
      );
    }

    const { data: novaCarteira, error: erroCarteira } = await supabaseAdmin
      .from("carteiras")
      .insert({
        usuario_id: novoUsuario.id,
        nome: "Carteira Principal",
      })
      .select("id")
      .single();

    if (erroCarteira) {
      console.error("Erro ao criar carteira inicial:", erroCarteira);
    }

    const carteiraId = novaCarteira?.id ?? null;
    const tokenSessao = criarTokenSessao(novoUsuario.id, carteiraId);

    const resposta = NextResponse.json(
      {
        usuario: {
          id: novoUsuario.id,
          nome: novoUsuario.nome,
          email: novoUsuario.email,
          perfil_investidor: novoUsuario.perfil_investidor,
        },
        carteiraId,
      },
      { status: 201 },
    );

    resposta.cookies.set(
      NOME_COOKIE_SESSAO,
      tokenSessao,
      OPCOES_COOKIE_SESSAO,
    );

    return resposta;
  } catch (erro) {
    console.error("Erro em POST /api/auth/cadastro:", erro);
    return NextResponse.json(
      { erro: "Erro interno ao cadastrar usuário." },
      { status: 500 },
    );
  }
}
