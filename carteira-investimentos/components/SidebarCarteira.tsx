"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Wallet,
  ArrowLeftRight,
  User,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from "lucide-react";

const ITENS_MENU = [
  { href: "/dashboard", label: "Página Inicial", icone: Home },
  { href: "/carteira", label: "Minha Carteira", icone: Wallet },
  { href: "/transacoes", label: "Transações", icone: ArrowLeftRight },
  { href: "/perfil", label: "Meu Perfil", icone: User },
];

export default function SidebarCarteira() {
  const pathname = usePathname();
  const [recolhida, setRecolhida] = useState(false);
  const [menuMobileAberto, setMenuMobileAberto] = useState(false);
  const [saindo, setSaindo] = useState(false);

  async function handleSair() {
    if (saindo) return;
    setSaindo(true);

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      });
    } finally {
      window.location.assign("/");
    }
  }

  return (
    <>
      {/* Barra Superior Exclusiva para Celular (< md) */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-[#070B14] px-4 py-3 text-white md:hidden border-b border-slate-800/80">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5"
          onClick={() => setMenuMobileAberto(false)}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 font-bold text-slate-950">
            V
          </div>
          <span className="text-sm font-bold tracking-wider">VÉRTICE</span>
        </Link>

        <button
          type="button"
          onClick={() => setMenuMobileAberto((prev) => !prev)}
          aria-label={menuMobileAberto ? "Fechar menu" : "Abrir menu"}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800"
        >
          {menuMobileAberto ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Gaveta Deslizante Mobile */}
      {menuMobileAberto && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMenuMobileAberto(false)}
          />
          <div className="relative z-50 flex h-full w-72 max-w-[82vw] flex-col justify-between bg-[#070B14] px-4 py-6 text-slate-300 shadow-2xl">
            <div>
              <div className="mb-8 flex items-center justify-between px-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 font-bold text-slate-950">
                    V
                  </div>
                  <span className="text-base font-bold tracking-wider text-white">
                    VÉRTICE
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setMenuMobileAberto(false)}
                  aria-label="Fechar menu"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <nav className="space-y-1.5">
                {ITENS_MENU.map((item) => {
                  const Icone = item.icone;
                  const ativo =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuMobileAberto(false)}
                      className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition ${
                        ativo
                          ? "bg-slate-800/80 text-emerald-400"
                          : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
                      }`}
                    >
                      <Icone size={18} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <button
              type="button"
              onClick={handleSair}
              disabled={saindo}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-50"
            >
              <LogOut size={18} />
              <span>{saindo ? "Saindo..." : "Sair"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Coluna Lateral Retrátil para Tablet/Desktop (>= md) */}
      <aside
        className={`hidden md:flex shrink-0 flex-col justify-between bg-[#070B14] py-6 text-slate-300 transition-all duration-200 ${
          recolhida ? "w-20 px-2.5" : "w-64 px-4"
        }`}
      >
        <div>
          <div
            className={`mb-8 flex items-center ${
              recolhida ? "flex-col gap-3" : "justify-between px-2"
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 font-bold text-slate-950">
                V
              </div>
              {!recolhida && (
                <span className="truncate text-base font-bold tracking-wider text-white">
                  VÉRTICE
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setRecolhida((prev) => !prev)}
              title={recolhida ? "Expandir menu" : "Recolher menu"}
              aria-label={recolhida ? "Expandir menu" : "Recolher menu"}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-800 bg-slate-900/80 text-slate-400 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white"
            >
              {recolhida ? (
                <PanelLeftOpen size={16} />
              ) : (
                <PanelLeftClose size={16} />
              )}
            </button>
          </div>

          <nav className="space-y-1.5">
            {ITENS_MENU.map((item) => {
              const Icone = item.icone;
              const ativo =
                pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={recolhida ? item.label : undefined}
                  className={`flex items-center rounded-xl py-2.5 text-sm font-medium transition ${
                    recolhida ? "justify-center px-2" : "gap-3 px-3.5"
                  } ${
                    ativo
                      ? "bg-slate-800/80 text-emerald-400"
                      : "text-slate-400 hover:bg-slate-800/40 hover:text-white"
                  }`}
                >
                  <Icone size={18} className="shrink-0" />
                  {!recolhida && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleSair}
          disabled={saindo}
          title={recolhida ? "Sair" : undefined}
          className={`flex w-full cursor-pointer items-center rounded-xl py-2.5 text-sm font-medium text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-50 ${
            recolhida ? "justify-center px-2" : "gap-3 px-3.5"
          }`}
        >
          <LogOut size={18} className="shrink-0" />
          {!recolhida && (
            <span className="truncate">{saindo ? "Saindo..." : "Sair"}</span>
          )}
        </button>
      </aside>
    </>
  );
}
