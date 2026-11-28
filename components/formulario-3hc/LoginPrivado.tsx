
"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  X,
  LockKeyhole,
  Loader2,
  ShieldCheck,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react";

interface LoginPrivadoProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function LoginPrivado({
  onClose,
  onSuccess,
}: LoginPrivadoProps) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [entrando, setEntrando] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const emailRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(true);
  const submittingRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    emailRef.current?.focus();

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleLogin = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (submittingRef.current) return;

    const emailLimpo = email.trim();

    if (!emailLimpo || !senha) {
      setErro("Preencha o e-mail e a palavra-passe.");
      return;
    }

    submittingRef.current = true;
    setErro("");
    setEntrando(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({
          email: emailLimpo,
          senha,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.error ||
            "E-mail ou palavra-passe inválidos."
        );
      }

      if (data?.success === false) {
        throw new Error(
          data?.error ||
            "Não foi possível validar as credenciais."
        );
      }

      if (!mountedRef.current) return;

      setSenha("");
      onSuccess();
    } catch (error) {
      if (!mountedRef.current) return;

      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível efectuar a autenticação. Tente novamente."
      );
    } finally {
      submittingRef.current = false;

      if (mountedRef.current) {
        setEntrando(false);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-title"
      aria-describedby="login-description"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">

        {/* CABEÇALHO */}
        <div className="relative bg-[#071B2D] px-6 py-7 text-white">

          <button
            type="button"
            onClick={onClose}
            disabled={entrando}
            aria-label="Fechar janela de autenticação"
            className="absolute right-4 top-4 rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <X size={20} />
          </button>

          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10">
            <LockKeyhole size={23} />
          </div>

          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
            3HC Soluções Inteligentes
          </p>

          <h2
            id="login-title"
            className="text-2xl font-bold"
          >
            Área Administrativa
          </h2>

          <p
            id="login-description"
            className="mt-2 text-sm leading-relaxed text-slate-300"
          >
            Acesso reservado à gestão, análise e avaliação
            estratégica dos inquéritos municipais.
          </p>
        </div>

        {/* FORMULÁRIO */}
        <form
          onSubmit={handleLogin}
          className="space-y-5 p-6"
        >
          {/* EMAIL */}
          <div>
            <label
              htmlFor="login-email"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              E-mail administrativo
            </label>

            <input
              ref={emailRef}
              id="login-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErro("");
              }}
              placeholder="administrador@3hc.co.mz"
              disabled={entrando}
              maxLength={254}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20 disabled:bg-slate-100"
            />
          </div>

          {/* PALAVRA-PASSE */}
          <div>
            <label
              htmlFor="login-senha"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Palavra-passe
            </label>

            <div className="relative">
              <input
                id="login-senha"
                type={mostrarSenha ? "text" : "password"}
                required
                autoComplete="current-password"
                value={senha}
                onChange={(e) => {
                  setSenha(e.target.value);
                  setErro("");
                }}
                placeholder="Introduza a sua palavra-passe"
                disabled={entrando}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20 disabled:bg-slate-100"
              />

              <button
                type="button"
                onClick={() => setMostrarSenha((anterior) => !anterior)}
                disabled={entrando}
                aria-label={
                  mostrarSenha
                    ? "Ocultar palavra-passe"
                    : "Mostrar palavra-passe"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                {mostrarSenha ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          {/* ERRO */}
          {erro && (
            <div
              role="alert"
              aria-live="assertive"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle
                size={19}
                className="mt-0.5 shrink-0"
              />
              <p>{erro}</p>
            </div>
          )}

          {/* BOTÃO DE ENTRADA */}
          <button
            type="submit"
            disabled={
              entrando ||
              !email.trim() ||
              !senha
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#087E8B] py-3.5 font-semibold text-white shadow-lg shadow-cyan-900/10 transition hover:bg-[#066773] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {entrando ? (
              <>
                <Loader2
                  size={19}
                  className="animate-spin"
                />
                A verificar credenciais...
              </>
            ) : (
              <>
                <LockKeyhole size={18} />
                Entrar na Área Administrativa
              </>
            )}
          </button>

          {/* RODAPÉ */}
          <div className="flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <ShieldCheck
              size={16}
              className="text-emerald-600"
            />
            Acesso privado e protegido
          </div>

          <p className="text-center text-[11px] leading-relaxed text-slate-400">
            3HC SOLUÇÕES INTELIGENTES
            <br />
            Sistema de Diagnóstico Estratégico Municipal
          </p>
        </form>
      </div>
    </div>
  );
}
