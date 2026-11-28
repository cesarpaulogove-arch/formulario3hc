
"use client";

import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Activity,
  AlertCircle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  FileText,
  Lightbulb,
  Loader2,
  RefreshCw,
  Target,
  Users,
} from "lucide-react";

// =====================================================
// TIPOS
// =====================================================

interface Indicador {
  nome: string;
  quantidade: number;
  percentagem: number;
  nivel?: string;
}

interface PerguntaDiagnostico {
  numero: number;
  pergunta: string;
  tipo: string;
  totalParticipantes: number;
  respostasPossiveis: number;
  percentagemPreenchimento: number;
  principaisRespostas: Indicador[];
  respostasIndividuais: {
    participanteId: number;
    nome: string;
    departamento: string;
    resposta: string;
  }[];
}

interface Participante {
  id: number;
  nome: string;
  cargo: string;
  instituicao: string;
  departamento: string;
  totalPerguntas: number;
  perguntasRespondidas: number;
  perguntasEmBranco: number;
  percentagemParticipacao: number;
  respostas: {
    numero: number;
    pergunta: string;
    resposta: string;
  }[];
}

interface Insight {
  titulo: string;
  descricao: string;
  categoria: string;
  prioridade: "ALTA" | "MEDIA" | "BAIXA";
  frequencia: number;
  percentagem: number;
}

interface Recomendacao {
  titulo: string;
  descricao: string;
  categoria: string;
  prioridade: "ALTA" | "MEDIA" | "BAIXA";
  fundamento: string;
}

interface Diagnostico {
  identificacao?: {
    titulo?: string;
    instituicao?: string;
    entidadeResponsavel?: string;
    localizacao?: string;
    dataGeracao?: string;
  };

  resumoExecutivo?: {
    totalInqueritos?: number;
    totalPerguntas?: number;
    totalRespostas?: number;
    principalPrioridade?: string;
    principalAreaEconomica?: string;
    principalSolucaoTecnologica?: string;
    principalNecessidadeInfraestrutural?: string;
  };

  pontuacao: {
    totalInqueritos: number;

    participacao: {
      totalParticipantes: number;
      totalDepartamentos: number;
      totalPerguntas: number;
      totalRespostasPossiveis: number;
      totalRespostasFeitas: number;
      totalRespostasEmBranco: number;
      percentagemGeral: number;
    };

    participantes: Participante[];
    perguntas: PerguntaDiagnostico[];

    prioridadesEstrategicas: {
      texto: string;
      quantidade: number;
      percentagem: number;
    }[];

    projetosEstruturantes: {
      texto: string;
      quantidade: number;
      percentagem: number;
    }[];
  };

  insights: Insight[];
  recomendacoes: Recomendacao[];
  conclusao: string;
  limitacoes: string[];
}

interface DocumentoDiagnostico {
  id: number;
  formularioId: number;
  perguntaId: string;
  nomeOriginal: string;
  mimeType: string;
  tamanho: number;
  dataEnvio: string;

  participante: {
    id: number;
    nome: string;
    departamento: string;
    cargo: string;
  };
}

interface DiagnosticoResponse {
  sucesso: boolean;
  mensagem?: string;
  error?: string;
  diagnostico?: Diagnostico;
  documentos?: DocumentoDiagnostico[];
  totalDocumentos?: number;
}

// =====================================================
// FUNÇÕES AUXILIARES
// =====================================================

function numero(valor: unknown): number {
  const convertido = Number(valor);

  return Number.isFinite(convertido)
    ? convertido
    : 0;
}

function limitarPercentagem(valor: unknown): number {
  return Math.min(100, Math.max(0, numero(valor)));
}

function formatarNumero(valor: number): string {
  return numero(valor).toLocaleString("pt-MZ");
}

function formatarPercentagem(valor: number): string {
  return `${numero(valor).toLocaleString("pt-MZ", {
    maximumFractionDigits: 1,
  })}%`;
}

function formatarTamanho(bytes: number): string {
  const tamanho = numero(bytes);

  if (tamanho < 1024) {
    return `${tamanho} B`;
  }

  if (tamanho < 1024 * 1024) {
    return `${(tamanho / 1024).toLocaleString("pt-MZ", {
      maximumFractionDigits: 1,
    })} KB`;
  }

  return `${(tamanho / (1024 * 1024)).toLocaleString("pt-MZ", {
    maximumFractionDigits: 1,
  })} MB`;
}

function formatarDataDocumento(data: string): string {
  const valor = new Date(data);

  if (Number.isNaN(valor.getTime())) {
    return "Data não disponível";
  }

  return valor.toLocaleDateString("pt-MZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function obterTipoDocumento(mimeType: string): string {
  if (mimeType === "application/pdf") return "PDF";
  if (mimeType === "image/jpeg") return "JPEG";
  if (mimeType === "image/png") return "PNG";

  return "Ficheiro";
}

function obterCorPercentagem(valor: number): string {
  if (valor >= 75) return "bg-emerald-500";
  if (valor >= 40) return "bg-amber-500";

  return "bg-red-500";
}

function obterCorPrioridade(prioridade: string): string {
  if (prioridade === "ALTA") {
    return "bg-red-50 text-red-700 border-red-200";
  }

  if (prioridade === "MEDIA") {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }

  return "bg-slate-50 text-slate-600 border-slate-200";
}

// =====================================================
// CARTÃO DE INDICADOR
// =====================================================

function CartaoIndicador({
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
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">
            {titulo}
          </p>

          <p className="mt-1 text-2xl font-bold text-[#071B2D]">
            {valor}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {descricao}
          </p>
        </div>

        <div className="rounded-lg bg-cyan-50 p-3 text-cyan-700">
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

// =====================================================
// BARRA DE PARTICIPAÇÃO
// =====================================================

function BarraParticipacao({
  valor,
}: {
  valor: number;
}) {
  const percentagem = limitarPercentagem(valor);

  return (
    <div className="flex min-w-[110px] items-center gap-2">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${obterCorPercentagem(
            percentagem
          )}`}
          style={{
            width: `${percentagem}%`,
          }}
        />
      </div>

      <span className="w-12 text-right text-xs font-semibold tabular-nums text-slate-600">
        {formatarPercentagem(percentagem)}
      </span>
    </div>
  );
}

// =====================================================
// DOCUMENTOS
// =====================================================

function ListaDocumentos({
  documentos,
}: {
  documentos: DocumentoDiagnostico[];
}) {
  if (documentos.length === 0) {
    return (
      <p className="text-xs text-slate-400">
        Sem documentos anexados.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {documentos.map((documento) => {
        const url = `/api/documentos/${documento.id}`;

        return (
          <div
            key={documento.id}
            className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-start gap-2">
              <div className="rounded-lg bg-cyan-50 p-2 text-cyan-700">
                <FileText size={18} />
              </div>

              <div className="min-w-0">
                <p
                  className="break-all text-xs font-semibold text-slate-800"
                  title={documento.nomeOriginal}
                >
                  {documento.nomeOriginal}
                </p>

                <p className="mt-1 text-[11px] text-slate-400">
                  Pergunta: {documento.perguntaId}
                  {" · "}
                  {obterTipoDocumento(documento.mimeType)}
                  {" · "}
                  {formatarTamanho(documento.tamanho)}
                  {" · "}
                  {formatarDataDocumento(documento.dataEnvio)}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Abrir ${documento.nomeOriginal}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink size={14} />
                Abrir
              </a>

              <a
                href={`${url}?download=1`}
                aria-label={`Descarregar ${documento.nomeOriginal}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#071B2D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0d2c47]"
              >
                <Download size={14} />
                Descarregar
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function PainelDiagnostico() {
  const [diagnostico, setDiagnostico] =
    useState<Diagnostico | null>(null);

  const [documentos, setDocumentos] = useState<
    DocumentoDiagnostico[]
  >([]);

  const [carregando, setCarregando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [erro, setErro] = useState("");

  // ===================================================
  // CARREGAR DIAGNÓSTICO
  // ===================================================

  const carregarDiagnostico = useCallback(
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
              resultado.mensagem ||
              "Não foi possível carregar o diagnóstico."
          );
        }

        if (!resultado.diagnostico) {
          throw new Error(
            "Não foram encontrados dados de diagnóstico."
          );
        }

        setDiagnostico(resultado.diagnostico);

        setDocumentos(
          Array.isArray(resultado.documentos)
            ? resultado.documentos
            : []
        );
      } catch (error) {
        console.error("Erro no painel 3HC:", error);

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
    void carregarDiagnostico();
  }, [carregarDiagnostico]);

  // ===================================================
  // DADOS CONSOLIDADOS
  // ===================================================

  const resumo = diagnostico?.resumoExecutivo;
  const pontuacao = diagnostico?.pontuacao;
  const participacao = pontuacao?.participacao;

  const participantes = Array.isArray(pontuacao?.participantes)
    ? pontuacao.participantes
    : [];

  const perguntas = Array.isArray(pontuacao?.perguntas)
    ? pontuacao.perguntas
    : [];

  const insights = Array.isArray(diagnostico?.insights)
    ? diagnostico.insights
    : [];

  const recomendacoes = Array.isArray(diagnostico?.recomendacoes)
    ? diagnostico.recomendacoes
    : [];

  // Os totais oficiais vêm da estrutura de pontuação.
  const totalParticipantes = numero(
    participacao?.totalParticipantes ??
      pontuacao?.totalInqueritos ??
      resumo?.totalInqueritos
  );

  const totalPerguntas = numero(
    participacao?.totalPerguntas ??
      resumo?.totalPerguntas
  );

  const totalRespostas = numero(
    participacao?.totalRespostasFeitas ??
      resumo?.totalRespostas
  );

  const perguntasComRespostas = perguntas.filter(
    (pergunta) => numero(pergunta.totalParticipantes) > 0
  ).length;

  const percentagemGeral = limitarPercentagem(
    participacao?.percentagemGeral
  );

  // ===================================================
  // CARREGAMENTO INICIAL
  // ===================================================

  if (carregando && !diagnostico) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
        <Loader2
          size={32}
          className="animate-spin text-cyan-600"
        />

        <p className="text-sm text-slate-500">
          A carregar resultados do diagnóstico...
        </p>
      </div>
    );
  }

  // ===================================================
  // ERRO SEM DADOS
  // ===================================================

  if (erro && !diagnostico) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-start gap-3">
          <AlertCircle className="shrink-0 text-red-600" />

          <div>
            <h3 className="font-semibold text-red-800">
              Erro ao carregar o diagnóstico
            </h3>

            <p className="mt-1 text-sm text-red-700">
              {erro}
            </p>

            <button
              type="button"
              onClick={() => void carregarDiagnostico()}
              className="mt-3 rounded-lg bg-[#071B2D] px-4 py-2 text-sm font-semibold text-white"
            >
              Tentar novamente
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ===================================================
  // PAINEL
  // ===================================================

  return (
    <div className="space-y-5">
      {/* CABEÇALHO */}

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-700">
            3HC Soluções Inteligentes
          </span>

          <h2 className="mt-1 text-xl font-bold text-[#071B2D] md:text-2xl">
            Diagnóstico Estratégico
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Município da Vila de Namaacha · Resumo dos resultados
          </p>
        </div>

        <button
          type="button"
          onClick={() => void carregarDiagnostico(true)}
          disabled={actualizando}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#071B2D] hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={actualizando ? "animate-spin" : ""}
          />

          {actualizando ? "A actualizar..." : "Actualizar"}
        </button>
      </div>

      {erro && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          {erro}
        </div>
      )}

      {/* INDICADORES GERAIS */}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <CartaoIndicador
          titulo="Inquéritos"
          valor={formatarNumero(totalParticipantes)}
          descricao="Participantes registados"
          icon={Users}
        />

        <CartaoIndicador
          titulo="Perguntas centrais"
          valor={formatarNumero(totalPerguntas)}
          descricao={`${perguntasComRespostas} com respostas`}
          icon={ClipboardList}
        />

        <CartaoIndicador
          titulo="Respostas"
          valor={formatarNumero(totalRespostas)}
          descricao="Respostas preenchidas"
          icon={Activity}
        />

        <CartaoIndicador
          titulo="Recomendações"
          valor={formatarNumero(recomendacoes.length)}
          descricao="Propostas de intervenção"
          icon={Target}
        />
      </div>

      {/* PARTICIPAÇÃO GERAL */}

      {participacao && (
        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-bold text-[#071B2D]">
                Participação geral
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Preenchimento das 52 perguntas centrais do formulário
              </p>
            </div>

            <span className="text-xl font-bold text-cyan-700">
              {formatarPercentagem(percentagemGeral)}
            </span>
          </div>

          <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-cyan-600 transition-all"
              style={{
                width: `${percentagemGeral}%`,
              }}
            />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <div>
              <p className="text-slate-400">Departamentos</p>
              <p className="mt-1 font-bold text-slate-700">
                {formatarNumero(participacao.totalDepartamentos)}
              </p>
            </div>

            <div>
              <p className="text-slate-400">
                Respostas preenchidas
              </p>
              <p className="mt-1 font-bold text-slate-700">
                {formatarNumero(participacao.totalRespostasFeitas)}
              </p>
            </div>

            <div>
              <p className="text-slate-400">
                Respostas em branco
              </p>
              <p className="mt-1 font-bold text-slate-700">
                {formatarNumero(participacao.totalRespostasEmBranco)}
              </p>
            </div>

            <div>
              <p className="text-slate-400">Total possível</p>
              <p className="mt-1 font-bold text-slate-700">
                {formatarNumero(participacao.totalRespostasPossiveis)}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* PRINCIPAIS RESULTADOS */}

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-4 flex items-center gap-2">
          <BarChart3 size={19} className="text-cyan-700" />

          <h3 className="font-bold text-[#071B2D]">
            Principais resultados
          </h3>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {[
            {
              titulo: "Prioridade estratégica",
              valor: resumo?.principalPrioridade,
            },
            {
              titulo: "Área económica",
              valor: resumo?.principalAreaEconomica,
            },
            {
              titulo: "Solução tecnológica",
              valor: resumo?.principalSolucaoTecnologica,
            },
            {
              titulo: "Necessidade infraestrutural",
              valor: resumo?.principalNecessidadeInfraestrutural,
            },
          ].map((item) => (
            <div
              key={item.titulo}
              className="rounded-lg bg-slate-50 p-3"
            >
              <p className="text-xs font-medium text-slate-500">
                {item.titulo}
              </p>

              <p className="mt-1 text-sm font-semibold text-[#071B2D]">
                {item.valor || "Sem dados suficientes"}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* PARTICIPANTES */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
          <div className="flex items-center gap-2">
            <Users size={19} className="text-cyan-700" />

            <h3 className="font-bold text-[#071B2D]">
              Participantes
            </h3>
          </div>

          <span className="text-xs text-slate-500">
            {formatarNumero(participantes.length)} registos
          </span>
        </div>

        {participantes.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">
            Ainda não existem participantes registados.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Participante</th>
                  <th className="px-4 py-3">Departamento</th>
                  <th className="px-4 py-3 text-center">
                    Respostas
                  </th>
                  <th className="px-4 py-3">Participação</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {participantes.map((participante) => {
                  const documentosParticipante = documentos.filter(
                    (documento) =>
                      documento.formularioId === participante.id
                  );

                  return (
                    <React.Fragment key={participante.id}>
                      <tr className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-800">
                            {participante.nome}
                          </p>

                          {participante.cargo && (
                            <p className="mt-0.5 text-xs text-slate-400">
                              {participante.cargo}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {participante.departamento || "Não indicado"}
                        </td>

                        <td className="px-4 py-3 text-center font-semibold tabular-nums text-slate-700">
                          {formatarNumero(
                            participante.perguntasRespondidas
                          )}

                          <span className="font-normal text-slate-400">
                            {" / "}
                            {formatarNumero(
                              participante.totalPerguntas
                            )}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <BarraParticipacao
                            valor={participante.percentagemParticipacao}
                          />
                        </td>
                      </tr>

                      {documentosParticipante.length > 0 && (
                        <tr>
                          <td
                            colSpan={4}
                            className="bg-slate-50 px-4 py-3"
                          >
                            <div className="mb-2 flex items-center gap-2">
                              <FileText
                                size={15}
                                className="text-cyan-700"
                              />

                              <span className="text-xs font-semibold text-slate-700">
                                Documentos anexados
                              </span>

                              <span className="rounded-full bg-cyan-100 px-2 py-0.5 text-[10px] font-bold text-cyan-800">
                                {documentosParticipante.length}
                              </span>
                            </div>

                            <ListaDocumentos
                              documentos={documentosParticipante}
                            />
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* DOCUMENTOS ANEXADOS */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
          <div className="flex items-center gap-2">
            <FileText size={19} className="text-cyan-700" />

            <h3 className="font-bold text-[#071B2D]">
              Documentos dos inquéritos
            </h3>
          </div>

          <span className="rounded-full bg-cyan-50 px-2.5 py-1 text-xs font-bold text-cyan-700">
            {documentos.length}
          </span>
        </div>

        {documentos.length === 0 ? (
          <div className="p-5 text-center">
            <FileText
              size={25}
              className="mx-auto text-slate-300"
            />

            <p className="mt-2 text-sm text-slate-500">
              Ainda não existem documentos anexados aos inquéritos.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 p-4">
            {documentos.map((documento) => (
              <div
                key={documento.id}
                className="py-3 first:pt-0 last:pb-0"
              >
                <div className="mb-2">
                  <p className="text-sm font-semibold text-[#071B2D]">
                    {documento.participante.nome}
                  </p>

                  <p className="text-xs text-slate-500">
                    {documento.participante.departamento ||
                      "Departamento não indicado"}
                  </p>
                </div>

                <ListaDocumentos documentos={[documento]} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* PERGUNTAS E RESPOSTAS */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
          <div className="flex items-center gap-2">
            <ClipboardList
              size={19}
              className="text-cyan-700"
            />

            <h3 className="font-bold text-[#071B2D]">
              Perguntas e respostas
            </h3>
          </div>

          <span className="text-xs text-slate-500">
            {formatarNumero(perguntas.length)} perguntas
          </span>
        </div>

        {perguntas.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">
            Ainda não existem resultados por pergunta.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {perguntas.map((pergunta) => {
              const principaisRespostas = Array.isArray(
                pergunta.principaisRespostas
              )
                ? pergunta.principaisRespostas
                : [];

              return (
                <div
                  key={pergunta.numero}
                  className="p-4"
                >
                  <div className="flex flex-col justify-between gap-2 sm:flex-row">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-cyan-700">
                        Pergunta {pergunta.numero}
                      </p>

                      <h4 className="mt-1 text-sm font-semibold text-[#071B2D]">
                        {pergunta.pergunta}
                      </h4>
                    </div>

                    <span className="shrink-0 text-xs text-slate-500">
                      {formatarNumero(
                        pergunta.totalParticipantes
                      )}{" "}
                      /{" "}
                      {formatarNumero(
                        pergunta.respostasPossiveis
                      )}{" "}
                      respostas
                    </span>
                  </div>

                  {principaisRespostas.length > 0 ? (
                    <div className="mt-3 space-y-2">
                      {principaisRespostas
                        .slice(0, 5)
                        .map((opcao) => (
                          <div
                            key={opcao.nome}
                            className="flex items-center gap-3"
                          >
                            <p className="w-2/5 min-w-0 truncate text-xs text-slate-600">
                              {opcao.nome}
                            </p>

                            <div className="flex-1">
                              <BarraParticipacao
                                valor={opcao.percentagem}
                              />
                            </div>

                            <span className="w-8 text-right text-xs font-semibold text-slate-600">
                              {formatarNumero(opcao.quantidade)}
                            </span>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs text-slate-400">
                      {pergunta.totalParticipantes > 0
                        ? "Pergunta aberta ou estruturada. As respostas individuais estão disponíveis nos registos."
                        : "Sem respostas registadas."}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* INSIGHTS */}

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-4">
          <Activity size={19} className="text-cyan-700" />

          <h3 className="font-bold text-[#071B2D]">
            Principais constatações
          </h3>
        </div>

        {insights.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">
            Ainda não existem constatações suficientes.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {insights.slice(0, 8).map((insight, index) => (
              <div
                key={`${insight.titulo}-${index}`}
                className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-[#071B2D]">
                    {insight.titulo}
                  </h4>

                  <p className="mt-1 text-sm text-slate-600">
                    {insight.descricao}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {insight.categoria}
                  </p>

                  {numero(insight.frequencia) > 0 && (
                    <p className="mt-1 text-xs text-slate-500">
                      Frequência: {formatarNumero(insight.frequencia)}
                      {" · "}
                      {formatarPercentagem(insight.percentagem)}
                    </p>
                  )}
                </div>

                <span
                  className={`w-fit shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${obterCorPrioridade(
                    insight.prioridade
                  )}`}
                >
                  {insight.prioridade}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* RECOMENDAÇÕES */}

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-4">
          <Lightbulb size={19} className="text-cyan-700" />

          <h3 className="font-bold text-[#071B2D]">
            Recomendações estratégicas
          </h3>
        </div>

        {recomendacoes.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">
            As recomendações serão apresentadas após a recolha de respostas.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recomendacoes.map((recomendacao, index) => (
              <div
                key={`${recomendacao.titulo}-${index}`}
                className="p-4"
              >
                <div className="flex flex-col justify-between gap-2 sm:flex-row">
                  <h4 className="text-sm font-bold text-[#071B2D]">
                    {index + 1}. {recomendacao.titulo}
                  </h4>

                  <span
                    className={`w-fit rounded-full border px-2.5 py-1 text-[10px] font-bold ${obterCorPrioridade(
                      recomendacao.prioridade
                    )}`}
                  >
                    {recomendacao.prioridade}
                  </span>
                </div>

                <p className="mt-2 text-sm text-slate-600">
                  {recomendacao.descricao}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  {recomendacao.categoria}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Fundamento: {recomendacao.fundamento}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CONCLUSÃO */}

      {diagnostico?.conclusao && (
        <section className="rounded-xl border border-cyan-100 bg-cyan-50/50 p-4">
          <h3 className="flex items-center gap-2 font-bold text-[#071B2D]">
            <CheckCircle2
              size={18}
              className="text-cyan-700"
            />

            Síntese do diagnóstico
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-700">
            {diagnostico.conclusao}
          </p>
        </section>
      )}

      {/* LIMITAÇÕES METODOLÓGICAS */}

      {Array.isArray(diagnostico?.limitacoes) &&
        diagnostico.limitacoes.length > 0 && (
          <section className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
            <h3 className="font-bold text-slate-800">
              Notas metodológicas
            </h3>

            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
              {diagnostico.limitacoes.map((limitacao, index) => (
                <li key={`${index}-${limitacao}`}>
                  {limitacao}
                </li>
              ))}
            </ul>
          </section>
        )}

      {/* RODAPÉ */}

      <div className="flex items-center gap-2 border-t border-slate-200 pt-4 text-xs text-slate-400">
        <CheckCircle2
          size={14}
          className="text-emerald-600"
        />

        <span>
          Dados consolidados com base nos inquéritos submetidos.
        </span>
      </div>
    </div>
  );
}
