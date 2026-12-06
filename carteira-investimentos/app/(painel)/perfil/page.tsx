"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ShieldCheck,
  TrendingUp,
  PieChart,
  BarChart3,
  Save,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

interface Usuario {
  id: string;
  nome: string;
  email: string;
  perfil_investidor: string | null;
  criado_em?: string;
}

interface Investimento {
  ativo_id: string;
  quantidade: string | number;
  valor_investido: string | number;
}

interface Ativo {
  id: string;
  ticker: string;
  nome: string;
  tipo?: string;
  tipo_ativo?: string;
}

interface Operacao {
  id: string;
  tipo_operacao?: string;
  tipo?: string;
  valor_total?: string | number;
  quantidade?: string | number;
  preco_unitario?: string | number;
  data_operacao?: string;
  criado_em?: string;
}

const METAS_PERFIL: Record<
  string,
  {
    titulo: string;
    descricao: string;
    metas: Record<string, number>;
  }
> = {
  conservador: {
    titulo: "Conservador",
    descricao:
      "Prioriza preservação de capital, liquidez e baixa volatilidade.",
    metas: {
      "Renda Fixa": 70,
      FIIs: 20,
      Ações: 10,
    },
  },
  moderado: {
    titulo: "Moderado",
    descricao:
      "Equilibra segurança da renda fixa com geração de renda e crescimento.",
    metas: {
      "Renda Fixa": 45,
      FIIs: 30,
      Ações: 25,
    },
  },
  arrojado: {
    titulo: "Arrojado",
    descricao:
      "Foco em valorização no longo prazo com maior exposição à renda variável.",
    metas: {
      "Renda Fixa": 20,
      FIIs: 30,
      Ações: 50,
    },
  },
};

const formatarMoeda = (valor: number) =>
  valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

function normalizarClasse(raw?: string): "Ações" | "FIIs" | "Renda Fixa" {
  const txt = (raw || "").toLowerCase();
  if (txt.includes("fii") || txt.includes("imobili")) return "FIIs";
  if (
    txt.includes("fixa") ||
    txt.includes("tesouro") ||
    txt.includes("cdb") ||
    txt.includes("lci") ||
    txt.includes("lca")
  ) {
    return "Renda Fixa";
  }
  return "Ações";
}

export default function PerfilPage() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [nomeEdicao, setNomeEdicao] = useState("");
  const [perfilEdicao, setPerfilEdicao] = useState("moderado");

  const [investimentos, setInvestimentos] = useState<Investimento[]>([]);
  const [ativos, setAtivos] = useState<Ativo[]>([]);
  const [operacoes, setOperacoes] = useState<Operacao[]>([]);
  const [totalInvestido, setTotalInvestido] = useState(0);

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState("");
  const [mensagemErro, setMensagemErro] = useState("");

  // Modal de exclusão de conta
  const [modalExcluirAberto, setModalExcluirAberto] = useState(false);
  const [textoConfirmacao, setTextoConfirmacao] = useState("");
  const [excluindoConta, setExcluindoConta] = useState(false);
  const [erroExclusao, setErroExclusao] = useState("");

  useEffect(() => {
    async function carregarTudo() {
      try {
        const [resUser, resInv, resAtivos, resOps] = await Promise.all([
          fetch("/api/usuarios", { cache: "no-store" }),
          fetch("/api/investimentos", { cache: "no-store" }),
          fetch("/api/ativos", { cache: "no-store" }),
          fetch("/api/operacoes", { cache: "no-store" }),
        ]);

        if (resUser.ok) {
          const u: Usuario = await resUser.json();
          setUsuario(u);
          setNomeEdicao(u.nome || "");
          setPerfilEdicao((u.perfil_investidor || "moderado").toLowerCase());
        }

        if (resInv.ok) {
          const dadosInv = await resInv.json();
          setInvestimentos(dadosInv.investimentos || []);
          setTotalInvestido(Number(dadosInv.totalInvestido || 0));
        }

        if (resAtivos.ok) {
          setAtivos(await resAtivos.json());
        }

        if (resOps.ok) {
          const dadosOps = await resOps.json();
          setOperacoes(
            Array.isArray(dadosOps) ? dadosOps : dadosOps.operacoes || [],
          );
        }
      } catch (erro) {
        console.error("Erro ao carregar perfil:", erro);
      } finally {
        setCarregando(false);
      }
    }

    carregarTudo();
  }, []);

  const mapaAtivos = useMemo(() => {
    const mapa = new Map<string, Ativo>();
    ativos.forEach((a) => mapa.set(a.id, a));
    return mapa;
  }, [ativos]);

  // Distribuição atual da carteira por classe (%)
  const alocacaoAtual = useMemo(() => {
    const totais: Record<"Ações" | "FIIs" | "Renda Fixa", number> = {
      "Renda Fixa": 0,
      FIIs: 0,
      Ações: 0,
    };

    for (const inv of investimentos) {
      const valor = Number(inv.valor_investido || 0);
      if (valor <= 0) continue;
      const ativo = mapaAtivos.get(inv.ativo_id);
      const classe = normalizarClasse(ativo?.tipo_ativo || ativo?.tipo);
      totais[classe] += valor;
    }

    const soma = Object.values(totais).reduce((acc, v) => acc + v, 0);

    return (["Renda Fixa", "FIIs", "Ações"] as const).map((classe) => ({
      classe,
      valor: totais[classe],
      percentualAtual: soma > 0 ? (totais[classe] / soma) * 100 : 0,
    }));
  }, [investimentos, mapaAtivos]);

  // Evolução mensal das movimentações (últimos 6 meses com dados)
  const serieMensal = useMemo(() => {
    const grupos = new Map<string, { compras: number; vendas: number }>();

    for (const op of operacoes) {
      const dataStr = op.data_operacao || op.criado_em;
      if (!dataStr) continue;
      const d = new Date(dataStr);
      if (Number.isNaN(d.getTime())) continue;

      const chave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const atual = grupos.get(chave) || { compras: 0, vendas: 0 };

      const valor =
        Number(op.valor_total) ||
        Number(op.quantidade || 0) * Number(op.preco_unitario || 0);

      const tipo = (op.tipo_operacao || op.tipo || "compra").toLowerCase();
      if (tipo.includes("vend")) {
        atual.vendas += valor;
      } else {
        atual.compras += valor;
      }
      grupos.set(chave, atual);
    }

    const ordenado = Array.from(grupos.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([chave, vals]) => {
        const [ano, mes] = chave.split("-");
        const dataLabel = new Date(Number(ano), Number(mes) - 1, 1);
        const rotulo = dataLabel
          .toLocaleDateString("pt-BR", { month: "short" })
          .replace(".", "")
          .toUpperCase();
        return {
          chave,
          rotulo,
          ...vals,
        };
      });

    return ordenado;
  }, [operacoes]);

  const maxValorMensal = useMemo(() => {
    if (serieMensal.length === 0) return 1;
    return Math.max(
      1,
      ...serieMensal.map((item) => Math.max(item.compras, item.vendas)),
    );
  }, [serieMensal]);

  const configPerfil = METAS_PERFIL[perfilEdicao] || METAS_PERFIL.moderado;

  const iniciais = useMemo(() => {
    const partes = (usuario?.nome || "Investidor").trim().split(/\s+/);
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
  }, [usuario?.nome]);

  async function handleSalvarPerfil(e: React.FormEvent) {
    e.preventDefault();
    setMensagemSucesso("");
    setMensagemErro("");

    try {
      setSalvando(true);
      const res = await fetch("/api/usuarios", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: nomeEdicao,
          perfil_investidor: perfilEdicao,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMensagemErro(json.erro || "Não foi possível salvar as alterações.");
        return;
      }

      setUsuario(json);
      setMensagemSucesso("Perfil atualizado com sucesso!");
    } catch {
      setMensagemErro("Erro de conexão ao salvar perfil.");
    } finally {
      setSalvando(false);
    }
  }

  async function handleExcluirConta() {
    if (textoConfirmacao.trim().toUpperCase() !== "EXCLUIR") return;

    try {
      setExcluindoConta(true);
      setErroExclusao("");

      const res = await fetch("/api/usuarios", {
        method: "DELETE",
        credentials: "include",
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErroExclusao(json.erro || "Erro ao excluir a conta.");
        return;
      }

      window.location.assign("/");
    } catch {
      setErroExclusao("Não foi possível conectar ao servidor.");
    } finally {
      setExcluindoConta(false);
    }
  }

  if (carregando) {
    return (
      <div className="max-w-6xl mx-auto space-y-6 animate-pulse">
        <div className="h-28 rounded-2xl bg-white border border-slate-200/80" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 rounded-2xl bg-white border border-slate-200/80" />
          <div className="h-72 rounded-2xl bg-white border border-slate-200/80" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8 min-w-0">
      {/* Banner Superior do Investidor */}
      <section className="relative overflow-hidden rounded-2xl bg-[#070B14] p-6 sm:p-8 text-white shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-xl font-bold text-slate-950 shadow-md">
              {iniciais}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold truncate">
                  {usuario?.nome || "Investidor"}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-0.5 text-xs font-semibold text-emerald-400 border border-emerald-500/30 capitalize">
                  <Sparkles size={12} />
                  Perfil {configPerfil.titulo}
                </span>
              </div>
              <p className="text-sm text-slate-400 truncate mt-1">
                {usuario?.email}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {configPerfil.descricao}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 shrink-0">
            <div className="rounded-xl bg-slate-900/90 border border-slate-800 px-4 py-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Patrimônio
              </p>
              <p className="text-base sm:text-lg font-bold text-emerald-400 mt-0.5">
                {formatarMoeda(totalInvestido)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-900/90 border border-slate-800 px-4 py-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Ativos
              </p>
              <p className="text-base sm:text-lg font-bold text-white mt-0.5">
                {
                  investimentos.filter((i) => Number(i.quantidade || 0) > 0)
                    .length
                }
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-xl bg-slate-900/90 border border-slate-800 px-4 py-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Movimentações
              </p>
              <p className="text-base sm:text-lg font-bold text-white mt-0.5">
                {operacoes.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Seção de Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico 1: Alocação Atual vs. Meta do Perfil */}
        <div className="bg-white border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2">
                <PieChart size={18} className="text-emerald-600" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Alocação Atual × Meta ({configPerfil.titulo})
                </h2>
              </div>
            </div>
            <p className="text-xs text-slate-500 mb-6">
              Comparativo entre a distribuição atual da sua carteira e a meta
              sugerida para o seu perfil.
            </p>

            <div className="space-y-5">
              {alocacaoAtual.map((item) => {
                const meta = configPerfil.metas[item.classe] || 0;
                return (
                  <div key={item.classe} className="space-y-2">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-semibold text-slate-800">
                        {item.classe}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-500">
                          Atual:{" "}
                          <strong className="text-slate-900">
                            {item.percentualAtual.toFixed(1)}%
                          </strong>
                        </span>
                        <span className="text-emerald-700 font-medium">
                          Meta: {meta}%
                        </span>
                      </div>
                    </div>

                    {/* Barra dupla comparativa */}
                    <div className="space-y-1.5">
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-slate-900 transition-all duration-500"
                          style={{
                            width: `${Math.min(100, item.percentualAtual)}%`,
                          }}
                        />
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-emerald-50 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                          style={{ width: `${Math.min(100, meta)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-5 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-900" />
              Carteira Atual
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Meta do Perfil
            </span>
          </div>
        </div>

        {/* Gráfico 2: Volume de Aportes e Resgates por Mês */}
        <div className="bg-white border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 size={18} className="text-emerald-600" />
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Fluxo Mensal de Movimentações
              </h2>
            </div>
            <p className="text-xs text-slate-500 mb-6">
              Volume financeiro de compras e vendas registradas nos últimos
              meses.
            </p>

            {serieMensal.length === 0 ? (
              <div className="h-48 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-4">
                <TrendingUp size={24} className="text-slate-300 mb-2" />
                <p className="text-sm font-medium text-slate-600">
                  Sem movimentações registradas ainda
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Suas compras e vendas aparecerão aqui em gráfico mensal.
                </p>
              </div>
            ) : (
              <div className="h-48 flex items-end justify-between gap-3 pt-4 px-2">
                {serieMensal.map((mes) => {
                  const altCompra = Math.max(
                    8,
                    Math.round((mes.compras / maxValorMensal) * 140),
                  );
                  const altVenda =
                    mes.vendas > 0
                      ? Math.max(
                          8,
                          Math.round((mes.vendas / maxValorMensal) * 140),
                        )
                      : 0;

                  return (
                    <div
                      key={mes.chave}
                      className="flex-1 flex flex-col items-center gap-2 group"
                    >
                      <div className="w-full flex items-end justify-center gap-1.5 h-36">
                        <div
                          title={`Compras: ${formatarMoeda(mes.compras)}`}
                          className="w-4 sm:w-5 rounded-t-md bg-emerald-500 transition-all duration-500 group-hover:bg-emerald-600"
                          style={{ height: `${altCompra}px` }}
                        />
                        {altVenda > 0 && (
                          <div
                            title={`Vendas: ${formatarMoeda(mes.vendas)}`}
                            className="w-4 sm:w-5 rounded-t-md bg-rose-400 transition-all duration-500 group-hover:bg-rose-500"
                            style={{ height: `${altVenda}px` }}
                          />
                        )}
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {mes.rotulo}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Aportes / Compras
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                Resgates / Vendas
              </span>
            </div>
            <span>Últimos 6 meses</span>
          </div>
        </div>
      </div>

      {/* Edição de Dados e Perfil de Investidor */}
      <form
        onSubmit={handleSalvarPerfil}
        className="bg-white border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] rounded-2xl p-5 sm:p-6 space-y-6"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Dados Pessoais e Estratégia
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Personalize como seu nome e seu perfil de risco são exibidos.
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
            <ShieldCheck size={14} className="text-emerald-600" />
            Dados protegidos
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Nome Completo
            </label>
            <input
              type="text"
              value={nomeEdicao}
              onChange={(e) => setNomeEdicao(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              E-mail de Acesso
            </label>
            <input
              type="email"
              value={usuario?.email || ""}
              disabled
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500 cursor-not-allowed"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Perfil de Investidor
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(["conservador", "moderado", "arrojado"] as const).map((chave) => {
              const info = METAS_PERFIL[chave];
              const selecionado = perfilEdicao === chave;
              return (
                <button
                  key={chave}
                  type="button"
                  onClick={() => setPerfilEdicao(chave)}
                  className={`text-left rounded-xl border p-4 transition cursor-pointer ${
                    selecionado
                      ? "border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">
                      {info.titulo}
                    </span>
                    {selecionado && (
                      <CheckCircle2 size={16} className="text-emerald-600" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    {info.descricao}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {mensagemSucesso && (
          <p className="text-xs sm:text-sm font-medium text-emerald-600">
            {mensagemSucesso}
          </p>
        )}
        {mensagemErro && (
          <p className="text-xs sm:text-sm font-medium text-rose-600">
            {mensagemErro}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={salvando}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-50"
          >
            <Save size={16} />
            {salvando ? "Salvando..." : "Salvar Alterações"}
          </button>
        </div>
      </form>

      {/* Zona de Perigo: Excluir Conta */}
      <section className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-rose-700 font-bold text-sm sm:text-base">
            <AlertTriangle size={18} />
            <h2>Excluir Conta Permanentemente</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Esta ação apaga definitivamente seu cadastro, sua carteira, seus
            investimentos e todo o histórico de transações. Não é possível
            desfazer.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setTextoConfirmacao("");
            setErroExclusao("");
            setModalExcluirAberto(true);
          }}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-300 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-600 hover:text-white"
        >
          <Trash2 size={16} />
          Excluir minha conta
        </button>
      </section>

      {/* Modal de Confirmação de Exclusão */}
      {modalExcluirAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => !excluindoConta && setModalExcluirAberto(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Confirmar exclusão de conta
                </h3>
                <p className="text-xs text-slate-500">
                  Todos os dados serão removidos permanentemente.
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-600">
              Para confirmar que deseja apagar sua conta{" "}
              <strong className="text-slate-900">{usuario?.email}</strong> e
              todas as posições vinculadas, digite{" "}
              <strong className="text-rose-600">EXCLUIR</strong> abaixo:
            </p>

            <input
              type="text"
              placeholder="Digite EXCLUIR"
              value={textoConfirmacao}
              onChange={(e) => setTextoConfirmacao(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase tracking-wider outline-none focus:border-rose-500"
            />

            {erroExclusao && (
              <p className="text-xs font-medium text-rose-600">
                {erroExclusao}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={excluindoConta}
                onClick={() => setModalExcluirAberto(false)}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={
                  excluindoConta ||
                  textoConfirmacao.trim().toUpperCase() !== "EXCLUIR"
                }
                onClick={handleExcluirConta}
                className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-40"
              >
                {excluindoConta ? "Excluindo..." : "Excluir definitivamente"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
