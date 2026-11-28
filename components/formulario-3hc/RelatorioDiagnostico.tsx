
"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  BarChart3,
  Building2,
  CalendarDays,
  ClipboardList,
  Loader2,
  Printer,
  RefreshCw,
  Target,
  Users,
} from "lucide-react";

// =====================================================
// TIPOS
// =====================================================

interface Participante {
  id: number;
  nome: string;
  cargo?: string | null;
  departamento?: string | null;
  totalPerguntas: number;
  perguntasRespondidas: number;
  perguntasEmBranco: number;
  percentagemParticipacao: number;
}

interface Departamento {
  departamento: string;
  totalParticipantes: number;
  totalPerguntasPossiveis: number;
  perguntasRespondidas: number;
  perguntasEmBranco: number;
  percentagemParticipacao: number;
}

interface RespostaPrincipal {
  nome: string;
  quantidade: number;
  percentagem: number;
}

interface RespostaPergunta {
  numero: number;
  pergunta: string;
  tipo: string;
  totalParticipantes: number;
  respostasPossiveis: number;
  percentagemPreenchimento: number;
  pontuacaoMedia?: number;
  escalaPontuacao?: number;
  principaisRespostas: RespostaPrincipal[];
}

interface Participacao {
  totalParticipantes: number;
  totalDepartamentos: number;
  totalPerguntas: number;
  totalRespostasPossiveis: number;
  totalRespostasFeitas: number;
  totalRespostasEmBranco: number;
  percentagemGeral: number;
}

interface Pontuacao {
  totalInqueritos: number;
  participacao: Participacao;
  participantes: Participante[];
  departamentos: Departamento[];
  perguntas: RespostaPergunta[];
  capacidadeInstitucional: Record<string, unknown>;
  infraestruturas: Record<string, unknown>;
  setoresEconomicos: Record<string, unknown>;
  ordenamentoTerritorial: Record<string, unknown>;
  necessidadesSociais: Record<string, unknown>;
  prioridadesTecnologicas: Record<string, unknown>;
  parceriasPrioritarias: Record<string, unknown>;
  prioridadesEstrategicas: unknown[];
  projetosEstruturantes: unknown[];
  respostasAbertas?: unknown[];
  indicadoresGerais: Record<string, unknown>;
  [key: string]: unknown;
}

interface Diagnostico {
  identificacao: {
    titulo: string;
    instituicao: string;
    entidadeResponsavel: string;
    localizacao: string;
    dataGeracao: string;
  };

  resumoExecutivo: {
    totalInqueritos: number;
    totalPerguntas: number;
    totalRespostas: number;
    principalPrioridade: string;
    principalAreaEconomica: string;
    principalSolucaoTecnologica: string;
    principalNecessidadeInfraestrutural: string;
  };

  pontuacao: Pontuacao;
  comparacao: Record<string, unknown>;

  rankings: {
    perguntas: unknown[];
    prioridadesEstrategicas: unknown[];
    projetosEstruturantes: unknown[];
  };

  insights: unknown[];
  recomendacoes: unknown[];
  conclusao: string;
  limitacoes: string[];
}

interface DiagnosticoResponse {
  sucesso: boolean;
  mensagem?: string;
  error?: string;
  diagnostico?: Diagnostico;
}

// =====================================================
// FUNÇÕES AUXILIARES
// =====================================================

function formatarTitulo(chave: string): string {
  return chave
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (letra) => letra.toUpperCase());
}

function formatarNumero(valor: unknown): string {
  const numero = Number(valor);

  if (!Number.isFinite(numero)) return "0";

  return numero.toLocaleString("pt-MZ", {
    maximumFractionDigits: 2,
  });
}

function formatarPercentagem(valor: unknown): string {
  return `${formatarNumero(valor)}%`;
}

function formatarData(valor?: string): string {
  if (!valor) return "Não disponível";

  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) return valor;

  return data.toLocaleString("pt-MZ", {
    dateStyle: "long",
    timeStyle: "short",
  });
}

function obterValor(
  valor: unknown,
  alternativa = "Não disponível"
): string {
  if (valor === null || valor === undefined || valor === "") {
    return alternativa;
  }

  if (typeof valor === "boolean") {
    return valor ? "Sim" : "Não";
  }

  if (typeof valor === "number") {
    return formatarNumero(valor);
  }

  if (typeof valor === "string") {
    return valor;
  }

  return alternativa;
}

// =====================================================
// CONTEÚDO GENÉRICO
// =====================================================

function ConteudoRelatorio({
  valor,
  profundidade = 0,
}: {
  valor: unknown;
  profundidade?: number;
}) {
  if (
    valor === null ||
    valor === undefined ||
    valor === ""
  ) {
    return (
      <p className="text-sm italic text-slate-400">
        Informação não disponível.
      </p>
    );
  }

  if (
    typeof valor === "string" ||
    typeof valor === "number" ||
    typeof valor === "boolean"
  ) {
    return (
      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
        {obterValor(valor)}
      </p>
    );
  }

  if (Array.isArray(valor)) {
    if (valor.length === 0) {
      return (
        <p className="text-sm italic text-slate-400">
          Não existem registos disponíveis.
        </p>
      );
    }

    return (
      <ul className="space-y-2">
        {valor.map((item, index) => (
          <li
            key={index}
            className="break-inside-avoid rounded-lg border border-slate-100 bg-slate-50 p-3"
          >
            <ConteudoRelatorio
              valor={item}
              profundidade={profundidade + 1}
            />
          </li>
        ))}
      </ul>
    );
  }

  if (typeof valor === "object") {
    const entradas = Object.entries(
      valor as Record<string, unknown>
    );

    if (entradas.length === 0) {
      return (
        <p className="text-sm italic text-slate-400">
          Sem informação disponível.
        </p>
      );
    }

    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {entradas.map(([chave, conteudo]) => (
          <div
            key={chave}
            className="min-w-0 break-inside-avoid rounded-lg border border-slate-100 bg-slate-50 p-3"
          >
            <p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">
              {formatarTitulo(chave)}
            </p>

            <ConteudoRelatorio
              valor={conteudo}
              profundidade={profundidade + 1}
            />
          </div>
        ))}
      </div>
    );
  }

  return null;
}

// =====================================================
// CARTÃO DE INDICADOR
// =====================================================

function CartaoResumo({
  titulo,
  valor,
  descricao,
  icon: Icon,
}: {
  titulo: string;
  valor: string;
  descricao: string;
  icon: React.ElementType;
}) {
  return (
    <div className="break-inside-avoid rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {titulo}
          </p>

          <p className="mt-2 text-2xl font-bold text-[#071B2D]">
            {valor}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {descricao}
          </p>
        </div>

        <Icon
          size={20}
          className="shrink-0 text-cyan-700 print:hidden"
        />
      </div>
    </div>
  );
}

// =====================================================
// TABELA DE PARTICIPANTES
// =====================================================

function TabelaParticipantes({
  participantes,
}: {
  participantes: Participante[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[580px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            <th className="px-3 py-3">Participante</th>
            <th className="px-3 py-3">Departamento</th>
            <th className="px-3 py-3 text-center">Respostas</th>
            <th className="px-3 py-3 text-right">Participação</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {participantes.map((p) => (
            <tr key={p.id}>
              <td className="px-3 py-3 font-medium text-slate-800">
                {p.nome}
                {p.cargo && (
                  <span className="block text-xs font-normal text-slate-400">
                    {p.cargo}
                  </span>
                )}
              </td>

              <td className="px-3 py-3 text-slate-600">
                {p.departamento || "Não indicado"}
              </td>

              <td className="px-3 py-3 text-center tabular-nums">
                {p.perguntasRespondidas}/{p.totalPerguntas}
              </td>

              <td className="px-3 py-3 text-right font-semibold tabular-nums">
                {formatarPercentagem(p.percentagemParticipacao)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// =====================================================
// TABELA DE DEPARTAMENTOS
// =====================================================

function TabelaDepartamentos({
  departamentos,
}: {
  departamentos: Departamento[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[500px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            <th className="px-3 py-3">Departamento</th>
            <th className="px-3 py-3 text-center">Participantes</th>
            <th className="px-3 py-3 text-center">Respostas</th>
            <th className="px-3 py-3 text-right">Participação</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {departamentos.map((d, index) => (
            <tr key={`${d.departamento}-${index}`}>
              <td className="px-3 py-3 font-medium text-slate-800">
                {d.departamento}
              </td>

              <td className="px-3 py-3 text-center">
                {formatarNumero(d.totalParticipantes)}
              </td>

              <td className="px-3 py-3 text-center">
                {formatarNumero(d.perguntasRespondidas)}
              </td>

              <td className="px-3 py-3 text-right font-semibold">
                {formatarPercentagem(d.percentagemParticipacao)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// =====================================================
// TABELA DE PERGUNTAS
// =====================================================

function TabelaPerguntas({
  perguntas,
}: {
  perguntas: RespostaPergunta[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            <th className="px-3 py-3">N.º</th>
            <th className="px-3 py-3">Pergunta</th>
            <th className="px-3 py-3 text-center">Respostas</th>
            <th className="px-3 py-3 text-right">Preenchimento</th>
            <th className="px-3 py-3 text-right">Pontuação</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {perguntas.map((p) => (
            <tr key={p.numero} className="align-top">
              <td className="px-3 py-3 font-bold text-cyan-700">
                {p.numero}
              </td>

              <td className="max-w-md px-3 py-3">
                <p className="font-medium text-slate-800">
                  {p.pergunta}
                </p>

                {p.principaisRespostas?.length > 0 && (
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {p.principaisRespostas
                      .slice(0, 3)
                      .map(
                        (r) =>
                          `${r.nome} (${r.quantidade}; ${r.percentagem}%)`
                      )
                      .join(" · ")}
                  </p>
                )}
              </td>

              <td className="px-3 py-3 text-center tabular-nums">
                {formatarNumero(p.totalParticipantes)}
              </td>

              <td className="px-3 py-3 text-right tabular-nums">
                {formatarPercentagem(p.percentagemPreenchimento)}
              </td>

              <td className="px-3 py-3 text-right font-semibold tabular-nums">
                {p.pontuacaoMedia !== undefined
                  ? `${formatarNumero(p.pontuacaoMedia)}/${p.escalaPontuacao ?? "—"}`
                  : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// =====================================================
// SECÇÃO GENÉRICA
// =====================================================

function SecaoResultados({
  numero,
  titulo,
  descricao,
  dados,
}: {
  numero: string;
  titulo: string;
  descricao?: string;
  dados: unknown;
}) {
  return (
    <section className="break-inside-avoid">
      <h3 className="mb-2 border-b border-slate-200 pb-2 text-base font-bold text-[#071B2D]">
        {numero}. {titulo}
      </h3>

      {descricao && (
        <p className="mb-3 text-sm text-slate-500">
          {descricao}
        </p>
      )}

      <ConteudoRelatorio valor={dados} />
    </section>
  );
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function RelatorioDiagnostico() {
  const [diagnostico, setDiagnostico] =
    useState<Diagnostico | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [erro, setErro] = useState("");

  // ===================================================
  // CARREGAR DADOS
  // ===================================================

  const carregarRelatorio = useCallback(
    async (actualizacao = false) => {
      if (actualizacao) {
        setActualizando(true);
      } else {
        setCarregando(true);
      }

      setErro("");

      try {
        const response = await fetch("/api/diagnostico", {
          method: "GET",
          cache: "no-store",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        });

        const resultado =
          (await response.json()) as DiagnosticoResponse;

        if (!response.ok || !resultado.sucesso) {
          throw new Error(
            resultado.error ||
              "Não foi possível gerar o relatório."
          );
        }

        if (!resultado.diagnostico) {
          throw new Error(
            "Não foram recebidos dados para o relatório."
          );
        }

        setDiagnostico(resultado.diagnostico);
      } catch (error) {
        console.error("Erro no relatório 3HC:", error);

        setErro(
          error instanceof Error
            ? error.message
            : "Ocorreu um erro inesperado."
        );
      } finally {
        setCarregando(false);
        setActualizando(false);
      }
    },
    []
  );

  useEffect(() => {
    void carregarRelatorio();
  }, [carregarRelatorio]);

  // ===================================================
  // DADOS — ESTRUTURA CORRECTA
  // ===================================================

  const pontuacao = diagnostico?.pontuacao;

  const participacao = pontuacao?.participacao;

  const participantes = pontuacao?.participantes ?? [];

  const departamentos = pontuacao?.departamentos ?? [];

  const perguntas = pontuacao?.perguntas ?? [];

  const resumo = diagnostico?.resumoExecutivo;

  const totalInqueritos =
    resumo?.totalInqueritos ??
    pontuacao?.totalInqueritos ??
    0;

  const totalRespostas =
    participacao?.totalRespostasFeitas ?? 0;

  const percentagemGeral =
    participacao?.percentagemGeral ?? 0;

  const dataGeracao =
    diagnostico?.identificacao?.dataGeracao;

  const imprimirRelatorio = () => {
    window.print();
  };

  // ===================================================
  // CARREGAMENTO
  // ===================================================

  if (carregando) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
        <Loader2
          size={32}
          className="animate-spin text-cyan-600"
        />

        <p className="text-sm text-slate-500">
          A preparar o relatório estratégico...
        </p>
      </div>
    );
  }

  // ===================================================
  // ERRO
  // ===================================================

  if (erro && !diagnostico) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-start gap-3">
          <AlertCircle className="shrink-0 text-red-600" />

          <div>
            <h3 className="font-semibold text-red-800">
              Não foi possível gerar o relatório
            </h3>

            <p className="mt-1 text-sm text-red-700">
              {erro}
            </p>

            <button
              type="button"
              onClick={() => void carregarRelatorio()}
              className="mt-3 rounded-lg bg-[#071B2D] px-4 py-2 text-sm font-semibold text-white"
            >
              Tentar novamente
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!diagnostico || !pontuacao) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
        Não existem dados suficientes para apresentar o relatório.
      </div>
    );
  }

  // ===================================================
  // RELATÓRIO
  // ===================================================

  return (
    <div className="space-y-6">

      {/* ACÇÕES */}

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center print:hidden">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-700">
            3HC Soluções Inteligentes
          </span>

          <h2 className="mt-1 text-2xl font-bold text-[#071B2D]">
            Relatório de Diagnóstico
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Município da Vila de Namaacha
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void carregarRelatorio(true)}
            disabled={actualizando}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#071B2D] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={actualizando ? "animate-spin" : ""}
            />
            Actualizar
          </button>

          <button
            type="button"
            onClick={imprimirRelatorio}
            className="inline-flex items-center gap-2 rounded-lg bg-[#071B2D] px-4 py-2.5 text-sm font-semibold text-white"
          >
            <Printer size={16} />
            Imprimir / PDF
          </button>
        </div>
      </div>

      {erro && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 print:hidden">
          {erro}
        </div>
      )}

      {/* DOCUMENTO */}

      <article
        id="relatorio-diagnostico-3hc"
        className="space-y-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-9 print:space-y-6 print:border-0 print:p-0 print:shadow-none"
      >

        {/* CAPA */}

        <header className="border-b-2 border-[#071B2D] pb-7 text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-700">
            {diagnostico.identificacao.entidadeResponsavel}
          </p>

          <div className="mx-auto my-5 h-1 w-20 rounded-full bg-cyan-600" />

          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
            {diagnostico.identificacao.instituicao}
          </p>

          <h1 className="mx-auto mt-5 max-w-3xl text-2xl font-extrabold uppercase leading-tight text-[#071B2D] md:text-3xl">
            Relatório de Diagnóstico Estratégico Municipal
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600">
            Análise institucional, económica, social, tecnológica e territorial
            do Município da Vila de Namaacha.
          </p>

          <p className="mt-5 text-xs text-slate-500">
            {diagnostico.identificacao.localizacao}
          </p>

          <p className="mt-5 text-xs text-slate-400">
            Data de geração: {formatarData(dataGeracao)}
          </p>
        </header>

        {/* ENQUADRAMENTO */}

        <section className="break-inside-avoid">
          <h2 className="mb-3 text-lg font-bold text-[#071B2D]">
            1. Enquadramento
          </h2>

          <p className="text-sm leading-7 text-slate-700">
            O presente relatório sistematiza os resultados do Inquérito
            Corporativo de Diagnóstico Estratégico do Município da Vila
            de Namaacha, desenvolvido no âmbito da colaboração entre o
            Conselho Municipal da Vila de Namaacha e a 3HC Soluções
            Inteligentes.
          </p>

          <p className="mt-3 text-sm leading-7 text-slate-700">
            O diagnóstico procura identificar desafios institucionais,
            necessidades de infra-estruturas, oportunidades de
            desenvolvimento económico, prioridades sociais,
            necessidades de modernização tecnológica e possibilidades
            de mobilização de recursos e parcerias.
          </p>
        </section>

        {/* OBJECTIVOS */}

        <section className="break-inside-avoid">
          <h2 className="mb-3 text-lg font-bold text-[#071B2D]">
            2. Objectivos
          </h2>

          <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
            <li>Identificar os principais desafios da gestão municipal.</li>
            <li>Reconhecer prioridades de infra-estruturas e serviços básicos.</li>
            <li>Identificar sectores económicos e oportunidades de investimento.</li>
            <li>Analisar necessidades de ordenamento territorial e desenvolvimento social.</li>
            <li>Identificar oportunidades de modernização tecnológica.</li>
            <li>Reconhecer prioridades estratégicas, projectos e parcerias.</li>
          </ul>
        </section>

        {/* RESUMO EXECUTIVO */}

        <section>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#071B2D]">
            <Activity size={19} className="text-cyan-700 print:hidden" />
            3. Resumo executivo
          </h2>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-2">
            <CartaoResumo
              titulo="Inquéritos analisados"
              valor={formatarNumero(totalInqueritos)}
              descricao="Participantes registados"
              icon={ClipboardList}
            />

            <CartaoResumo
              titulo="Participação geral"
              valor={formatarPercentagem(percentagemGeral)}
              descricao="Preenchimento das 52 perguntas centrais"
              icon={Users}
            />

            <CartaoResumo
              titulo="Respostas registadas"
              valor={formatarNumero(totalRespostas)}
              descricao="Respostas às perguntas centrais"
              icon={BarChart3}
            />

            <CartaoResumo
              titulo="Perguntas centrais"
              valor={formatarNumero(resumo?.totalPerguntas ?? perguntas.length)}
              descricao="Estrutura oficial do inquérito"
              icon={Target}
            />
          </div>

          <div className="mt-5 rounded-xl border border-slate-200 p-4">
            <h3 className="mb-3 text-sm font-bold text-[#071B2D]">
              Síntese dos principais resultados
            </h3>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Principal prioridade
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {obterValor(resumo?.principalPrioridade)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Principal área económica
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {obterValor(resumo?.principalAreaEconomica)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Principal solução tecnológica
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {obterValor(resumo?.principalSolucaoTecnologica)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Principal necessidade infraestrutural
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {obterValor(resumo?.principalNecessidadeInfraestrutural)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* PARTICIPAÇÃO INDIVIDUAL */}

        <section>
          <h2 className="mb-3 text-lg font-bold text-[#071B2D]">
            4. Participação individual
          </h2>

          <p className="mb-4 text-sm text-slate-500">
            Resumo das respostas submetidas por cada participante,
            considerando exclusivamente as perguntas centrais.
          </p>

          {participantes.length > 0 ? (
            <TabelaParticipantes participantes={participantes} />
          ) : (
            <p className="text-sm italic text-slate-400">
              Não existem participantes disponíveis.
            </p>
          )}
        </section>

        {/* DEPARTAMENTOS */}

        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#071B2D]">
            <Building2 size={19} className="text-cyan-700 print:hidden" />
            5. Participação por departamento
          </h2>

          {departamentos.length > 0 ? (
            <TabelaDepartamentos departamentos={departamentos} />
          ) : (
            <p className="text-sm italic text-slate-400">
              Não existem dados por departamento.
            </p>
          )}
        </section>

        {/* PERGUNTAS CENTRAIS */}

        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#071B2D]">
            <ClipboardList size={19} className="text-cyan-700 print:hidden" />
            6. Análise das perguntas centrais
          </h2>

          <p className="mb-4 text-sm text-slate-500">
            Resultados das 52 perguntas centrais, incluindo frequência
            das respostas e percentagem de preenchimento.
          </p>

          {perguntas.length > 0 ? (
            <TabelaPerguntas perguntas={perguntas} />
          ) : (
            <p className="text-sm italic text-slate-400">
              Não existem resultados por pergunta.
            </p>
          )}
        </section>

        {/* RESULTADOS TEMÁTICOS */}

        <section>
          <h2 className="mb-4 text-lg font-bold text-[#071B2D]">
            7. Resultados temáticos
          </h2>

          <div className="space-y-6">
            <SecaoResultados
              numero="7.1"
              titulo="Capacidade institucional"
              descricao="Resultados relacionados com a organização, recursos humanos, gestão e funcionamento institucional."
              dados={pontuacao.capacidadeInstitucional}
            />

            <SecaoResultados
              numero="7.2"
              titulo="Infra-estruturas e serviços urbanos"
              dados={pontuacao.infraestruturas}
            />

            <SecaoResultados
              numero="7.3"
              titulo="Desenvolvimento económico e investimento"
              dados={pontuacao.setoresEconomicos}
            />

            <SecaoResultados
              numero="7.4"
              titulo="Ordenamento territorial"
              dados={pontuacao.ordenamentoTerritorial}
            />

            <SecaoResultados
              numero="7.5"
              titulo="Necessidades sociais e serviços municipais"
              dados={pontuacao.necessidadesSociais}
            />

            <SecaoResultados
              numero="7.6"
              titulo="Tecnologia e digitalização"
              dados={pontuacao.prioridadesTecnologicas}
            />

            <SecaoResultados
              numero="7.7"
              titulo="Parcerias prioritárias"
              dados={pontuacao.parceriasPrioritarias}
            />

            <SecaoResultados
              numero="7.8"
              titulo="Prioridades estratégicas"
              dados={pontuacao.prioridadesEstrategicas}
            />

            <SecaoResultados
              numero="7.9"
              titulo="Projectos estruturantes"
              dados={pontuacao.projetosEstruturantes}
            />

            <SecaoResultados
              numero="7.10"
              titulo="Respostas abertas"
              dados={pontuacao.respostasAbertas ?? []}
            />
          </div>
        </section>

        {/* COMPARAÇÃO */}

        <section>
          <h2 className="mb-4 text-lg font-bold text-[#071B2D]">
            8. Análise comparativa
          </h2>

          <p className="mb-3 text-sm leading-6 text-slate-600">
            Comparação dos resultados e das respostas dos participantes,
            de acordo com os indicadores calculados pelo módulo de comparação.
          </p>

          <ConteudoRelatorio valor={diagnostico.comparacao} />
        </section>

        {/* RANKINGS */}

        <section>
          <h2 className="mb-4 text-lg font-bold text-[#071B2D]">
            9. Rankings dos resultados
          </h2>

          <div className="space-y-6">
            <SecaoResultados
              numero="9.1"
              titulo="Resultados por pergunta"
              dados={diagnostico.rankings.perguntas}
            />

            <SecaoResultados
              numero="9.2"
              titulo="Prioridades estratégicas"
              dados={diagnostico.rankings.prioridadesEstrategicas}
            />

            <SecaoResultados
              numero="9.3"
              titulo="Projectos estruturantes"
              dados={diagnostico.rankings.projetosEstruturantes}
            />
          </div>
        </section>

        {/* INSIGHTS */}

        <section>
          <h2 className="mb-4 text-lg font-bold text-[#071B2D]">
            10. Principais constatações
          </h2>

          <p className="mb-3 text-sm text-slate-500">
            Síntese dos padrões e das respostas mais recorrentes
            identificadas na análise.
          </p>

          <ConteudoRelatorio valor={diagnostico.insights} />
        </section>

        {/* RECOMENDAÇÕES */}

        <section>
          <h2 className="mb-4 text-lg font-bold text-[#071B2D]">
            11. Recomendações estratégicas
          </h2>

          <p className="mb-3 text-sm text-slate-500">
            Recomendações preliminares resultantes das tendências
            identificadas no inquérito.
          </p>

          <ConteudoRelatorio valor={diagnostico.recomendacoes} />
        </section>

        {/* METODOLOGIA */}

        <section className="break-inside-avoid">
          <h2 className="mb-3 text-lg font-bold text-[#071B2D]">
            12. Considerações metodológicas
          </h2>

          <p className="text-sm leading-7 text-slate-700">
            A análise apresentada resulta da sistematização das respostas
            efectivamente submetidas ao inquérito. A participação geral
            considera exclusivamente as 52 perguntas centrais do formulário.
          </p>

          <p className="mt-3 text-sm leading-7 text-slate-700">
            As percentagens por pergunta são calculadas com base nos
            participantes que responderam à respectiva pergunta. Nos
            indicadores temáticos, o universo de referência depende
            das perguntas que integram cada domínio.
          </p>

          <p className="mt-3 text-sm leading-7 text-slate-700">
            As respostas de escolha múltipla podem incluir várias
            selecções por participante. Por essa razão, as frequências
            de opções não devem ser interpretadas necessariamente como
            número de participantes distintos.
          </p>

          <p className="mt-3 text-sm leading-7 text-slate-700">
            As classificações ALTA, MEDIA e BAIXA representam níveis
            de recorrência estatística. Não correspondem a classificações
            técnicas de gravidade, urgência ou desempenho institucional.
          </p>

          <p className="mt-3 text-sm leading-7 text-slate-700">
            As respostas abertas devem ser interpretadas considerando
            o seu contexto. As recomendações e prioridades apresentadas
            constituem elementos preliminares de apoio à decisão e
            deverão ser apreciadas pelas entidades competentes.
          </p>
        </section>

        {/* CONCLUSÃO */}

        <section className="break-inside-avoid rounded-xl border border-cyan-100 bg-cyan-50 p-5 print:border-slate-300 print:bg-white">
          <h2 className="mb-3 text-lg font-bold text-[#071B2D]">
            13. Considerações finais
          </h2>

          <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
            {diagnostico.conclusao}
          </p>
        </section>

        {/* LIMITAÇÕES */}

        <section className="break-inside-avoid">
          <h2 className="mb-3 text-lg font-bold text-[#071B2D]">
            14. Limitações do diagnóstico
          </h2>

          <ConteudoRelatorio valor={diagnostico.limitacoes} />
        </section>

        {/* ASSINATURAS */}

        <footer className="break-inside-avoid border-t border-slate-200 pt-7">
          <p className="mb-8 text-center text-sm font-bold text-slate-700">
            3HC SOLUÇÕES INTELIGENTES
          </p>

          <div className="grid gap-10 sm:grid-cols-2">
            <div className="border-t border-slate-400 pt-3 text-center">
              <p className="text-sm font-semibold text-slate-700">
                Pela 3HC Soluções Inteligentes
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Responsável pelo diagnóstico
              </p>
            </div>

            <div className="border-t border-slate-400 pt-3 text-center">
              <p className="text-sm font-semibold text-slate-700">
                Pelo Conselho Municipal
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Validação institucional
              </p>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
            <CalendarDays size={14} />

            <span>
              Relatório gerado em {formatarData(dataGeracao)}
            </span>
          </div>
        </footer>
      </article>

      {/* IMPRESSÃO */}

      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 15mm;
          }

          html,
          body {
            background: white !important;
            color: #1e293b !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          body * {
            visibility: hidden;
          }

          #relatorio-diagnostico-3hc,
          #relatorio-diagnostico-3hc * {
            visibility: visible;
          }

          #relatorio-diagnostico-3hc {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            border: 0 !important;
            box-shadow: none !important;
          }

          .print\\:hidden {
            display: none !important;
          }

          .break-inside-avoid {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          h1,
          h2,
          h3,
          h4 {
            break-after: avoid;
            page-break-after: avoid;
          }

          table {
            width: 100%;
            border-collapse: collapse;
          }

          thead {
            display: table-header-group;
          }

          tr {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}
