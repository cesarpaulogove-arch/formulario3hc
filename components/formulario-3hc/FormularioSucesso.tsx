
"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";

interface Props {
  onReset: () => void;
  language?: "pt" | "en";
}

export default function FormularioSucesso({
  onReset,
  language = "pt",
}: Props) {
  const content = {
    pt: {
      titulo: "Respostas submetidas com sucesso!",
      descricao:
        "Agradecemos a sua participação no Inquérito Corporativo de Diagnóstico Estratégico do Município da Vila de Namaacha. As informações partilhadas contribuirão para identificar desafios, definir prioridades e apoiar a elaboração de propostas e projectos estratégicos para o desenvolvimento do Município.",
      entidade: "3HC Soluções Inteligentes",
      novo: "Novo Preenchimento",
    },

    en: {
      titulo: "Responses submitted successfully!",
      descricao:
        "Thank you for participating in the Corporate Strategic Diagnostic Survey of the Municipality of Vila de Namaacha. The information provided will help identify challenges, define priorities and support the development of strategic proposals and projects for the Municipality's development.",
      entidade: "3HC Smart Solutions",
      novo: "New Submission",
    },
  };

  const t = content[language];

  return (
    <main className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 text-center border border-emerald-500/20">

        <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto mb-4" />

        <h2 className="text-2xl font-bold text-slate-900 mb-3">
          {t.titulo}
        </h2>

        <p className="text-slate-600 mb-6 text-sm leading-relaxed">
          {t.descricao}
        </p>

        <div className="border-t border-slate-200 pt-4 mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t.entidade}
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="
            w-full
            py-3.5
            bg-emerald-600
            hover:bg-emerald-700
            text-white
            font-semibold
            rounded-xl
            transition
            shadow-lg
            shadow-emerald-600/20
            focus:outline-none
            focus:ring-4
            focus:ring-emerald-500/30
          "
        >
          {t.novo}
        </button>
      </div>
    </main>
  );
}
