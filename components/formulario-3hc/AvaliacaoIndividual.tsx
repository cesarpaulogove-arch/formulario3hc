
"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  Loader2,
  Paperclip,
  RefreshCw,
  Search,
  User,
} from "lucide-react";

import {
  SECOES,
  type Pergunta,
  type Secao,
} from "@/lib/estrutura-formulario-3hc";

// =====================================================
// TIPOS
// =====================================================

interface FormularioResumo {
  id: number;
  nome: string;
  cargo?: string | null;
  instituicao?: string | null;
  departamento?: string | null;
  createdAt: string;
}

interface DocumentoFormulario {
  id: number;
  formularioId: number;
  perguntaId: string;
  nomeOriginal: string;
  mimeType: string;
  tamanho: number;
  dataEnvio: string;
}

interface DocumentosResponse {
  sucesso: boolean;
  error?: string;
  totalDocumentos?: number;
  documentos?: DocumentoFormulario[];
}

interface RespostaIndividual {
  sucesso: boolean;
  mensagem?: string;
  error?: string;
  formulario?: Record<string, unknown>;
  diagnostico?: Record<string, unknown>;
}

interface ListaRespostas {
  sucesso?: boolean;
  success?: boolean;
  error?: string;
  mensagem?: string;
  formularios?: unknown[];
  dados?: unknown[];
  data?: unknown[];
}

type Registo = Record<string, unknown>;

// =====================================================
// COMPATIBILIDADE COM REGISTOS ANTIGOS
// =====================================================

const CAMPOS_ANTIGOS: Record<string, string[]> = {
  nomeResponsavel: ["nome"],
  cargoResponsavel: ["cargo"],
  nomeOficialInstituicao: ["instituicao"],
  departamento: ["departamento"],
  contactoInstitucional: ["email", "telefone"],
  sectoresEconomicosPrioritarios: ["setoresEconomicos"],
  outrosSectoresEconomicos: ["outrosSetoresEconomicos"],
  projectosApoio: ["projetosEstruturantes"],
  observacoesRecomendacoes: ["recomendacoes"],
};

const IDENTIFICACAO = {
  nome: ["nomeResponsavel", "nome"],
  cargo: ["cargoResponsavel", "cargo", "funcaoResponsavel"],
  instituicao: ["nomeOficialInstituicao", "instituicao"],
  departamento: ["departamento"],
  contacto: ["contactoInstitucional", "email", "telefone"],
};

// =====================================================
// FUNÇÕES AUXILIARES
// =====================================================

function tituloCampo(chave: string): string {
  return chave
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/^./, (letra) => letra.toUpperCase());
}

function formatarData(valor: unknown): string {
  if (
    typeof valor !== "string" &&
    !(valor instanceof Date)
  ) {
    return "Não indicada";
  }

  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) {
    return String(valor);
  }

  return data.toLocaleString("pt-MZ", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function converterObjecto(valor: unknown): Registo {
  if (
    typeof valor === "string"
  ) {
    try {
      const convertido = JSON.parse(valor);

      if (
        convertido &&
        typeof convertido === "object" &&
        !Array.isArray(convertido)
      ) {
        return convertido as Registo;
      }
    } catch {
      return {};
    }
  }

  if (
    valor &&
    typeof valor === "object" &&
    !Array.isArray(valor)
  ) {
    return valor as Registo;
  }

  return {};
}

function obterRespostas(formulario: Registo): Registo {
  return converterObjecto(formulario.respostas);
}

function estaRespondido(valor: unknown): boolean {
  if (
    valor === null ||
    valor === undefined ||
    valor === ""
  ) {
    return false;
  }

  if (Array.isArray(valor)) {
    return valor.some(estaRespondido);
  }

  if (typeof valor === "object") {
    return Object.values(valor as Registo).some(estaRespondido);
  }

  return true;
}

function obterValor(
  pergunta: Pergunta,
  respostas: Registo,
  formulario: Registo
): unknown {
  // Estrutura actual
  if (
    Object.prototype.hasOwnProperty.call(
      respostas,
      pergunta.id
    )
  ) {
    return respostas[pergunta.id];
  }

  // Alguns registos podem guardar respostas directamente
  // no próprio registo da base de dados.
  if (
    Object.prototype.hasOwnProperty.call(
      formulario,
      pergunta.id
    )
  ) {
    return formulario[pergunta.id];
  }

  // Compatibilidade com identificadores antigos.
  const aliases = CAMPOS_ANTIGOS[pergunta.id] ?? [];

  for (const alias of aliases) {
    if (
      Object.prototype.hasOwnProperty.call(
        respostas,
        alias
      )
    ) {
      return respostas[alias];
    }

    if (
      Object.prototype.hasOwnProperty.call(
        formulario,
        alias
      )
    ) {
      return formulario[alias];
    }
  }

  return undefined;
}

function obterPrimeiroValor(
  formulario: Registo,
  respostas: Registo,
  chaves: string[]
): unknown {
  for (const chave of chaves) {
    const valor =
      respostas[chave] ??
      formulario[chave];

    if (estaRespondido(valor)) {
      return valor;
    }
  }

  return undefined;
}

function formatarValorSimples(valor: unknown): string {
  if (valor === null || valor === undefined) {
    return "";
  }

  if (typeof valor === "string") {
    return valor;
  }

  if (typeof valor === "number") {
    return String(valor);
  }

  if (typeof valor === "boolean") {
    return valor ? "Sim" : "Não";
  }

  if (Array.isArray(valor)) {
    return valor
      .map(formatarValorSimples)
      .filter(Boolean)
      .join(", ");
  }

  return Object.entries(valor as Registo)
    .map(([chave, conteudo]) => {
      return `${tituloCampo(chave)}: ${formatarValorSimples(conteudo)}`;
    })
    .filter(Boolean)
    .join(" | ");
}
function formatarTamanho(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toLocaleString("pt-MZ", {
      maximumFractionDigits: 1,
    })} KB`;
  }

  return `${(bytes / (1024 * 1024)).toLocaleString("pt-MZ", {
    maximumFractionDigits: 1,
  })} MB`;
}
// =====================================================
// APRESENTAÇÃO DAS RESPOSTAS
// =====================================================

function ValorResposta({
  valor,
}: {
  valor: unknown;
}) {
  if (!estaRespondido(valor)) {
    return (
      <span className="text-sm italic text-slate-400">
        Não respondido
      </span>
    );
  }

  if (typeof valor === "boolean") {
    return (
      <span className="text-sm text-slate-700">
        {valor ? "Sim" : "Não"}
      </span>
    );
  }

  if (
    typeof valor === "string" ||
    typeof valor === "number"
  ) {
    return (
      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
        {String(valor)}
      </p>
    );
  }

  if (Array.isArray(valor)) {
    return (
      <ul className="space-y-2">
        {valor.map((item, index) => (
          <li
            key={index}
            className="flex items-start gap-2 text-sm text-slate-700"
          >
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-cyan-600" />

            <span className="min-w-0 break-words">
              {typeof item === "object" && item !== null ? (
                <ValorResposta valor={item} />
              ) : (
                String(item)
              )}
            </span>
          </li>
        ))}
      </ul>
    );
  }

  if (typeof valor === "object") {
    const entradas = Object.entries(valor as Registo);

    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {entradas.map(([chave, conteudo]) => (
          <div
            key={chave}
            className="rounded-xl border border-slate-100 bg-white p-3"
          >
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
              {tituloCampo(chave)}
            </p>

            <ValorResposta valor={conteudo} />
          </div>
        ))}
      </div>
    );
  }

  return null;
}

// =====================================================
// LISTA DE REGISTOS
// =====================================================

function normalizarLista(
  resultado: ListaRespostas | unknown[]
): FormularioResumo[] {
  const lista = Array.isArray(resultado)
    ? resultado
    : resultado.formularios ??
      resultado.dados ??
      resultado.data ??
      [];

  if (!Array.isArray(lista)) {
    return [];
  }

  return lista
    .filter(
      (item): item is Registo =>
        typeof item === "object" && item !== null
    )
    .map((item) => ({
      id: Number(item.id),
      nome: String(
        item.nomeResponsavel ??
        item.nome ??
        "Participante não identificado"
      ),
      cargo: String(
        item.cargoResponsavel ??
        item.cargo ??
        item.funcaoResponsavel ??
        ""
      ),
      instituicao: String(
        item.nomeOficialInstituicao ??
        item.instituicao ??
        ""
      ),
      departamento: String(item.departamento ?? ""),
      createdAt: String(item.createdAt ?? ""),
    }))
    .filter(
      (item) =>
        Number.isSafeInteger(item.id) &&
        item.id > 0
    );
}


function AnexosPergunta({
  documentos,
}: {
  documentos: DocumentoFormulario[];
}) {
  if (documentos.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 rounded-xl border border-cyan-100 bg-cyan-50/40 p-3">
      <div className="mb-2 flex items-center gap-2">
        <Paperclip size={15} className="text-cyan-700" />

        <span className="text-xs font-bold text-cyan-800">
          Documentos anexados ({documentos.length})
        </span>
      </div>

      <div className="space-y-2">
        {documentos.map((documento) => {
          const url = `/api/documentos/${documento.id}`;

          const pdf =
            documento.mimeType === "application/pdf";

          return (
            <div
              key={documento.id}
              className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-2">
                <FileText
                  size={19}
                  className="shrink-0 text-cyan-700"
                />

                <div className="min-w-0">
                  <p className="break-all text-xs font-semibold text-slate-700">
                    {documento.nomeOriginal}
                  </p>

                  <p className="mt-1 text-[11px] text-slate-400">
                    {formatarTamanho(documento.tamanho)}
                    {" · "}
                    {pdf ? "PDF" : "Imagem"}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <FileText size={14} />
                  Abrir
                </a>

                <a
                  href={`${url}?download=1`}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#071B2D] px-3 py-2 text-xs font-semibold text-white transition hover:bg-cyan-800"
                >
                  <Download size={14} />
                  Baixar
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
// =====================================================
// SECÇÕES DINÂMICAS
// =====================================================



function SecaoRespostas({
  secao,
  respostas,
  formulario,
  documentos,
}: {
  secao: Secao;
  respostas: Registo;
  formulario: Registo;
  documentos: DocumentoFormulario[];
}) {
  const perguntasRespondidas = secao.perguntas
    .map((pergunta) => ({
      pergunta,
      valor: obterValor(
        pergunta,
        respostas,
        formulario
      ),
    }))
    .filter(({ valor }) => estaRespondido(valor));

  if (perguntasRespondidas.length === 0) {
    return null;
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-5 py-4">
        <div>
          <h4 className="font-bold text-[#071B2D]">
            {secao.titulo}
          </h4>

          {secao.descricao && (
            <p className="mt-1 text-xs text-slate-500">
              {secao.descricao}
            </p>
          )}
        </div>

        <span className="shrink-0 rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold text-cyan-800">
          {perguntasRespondidas.length} respostas
        </span>
      </div>

      <div className="grid gap-5 p-5 md:grid-cols-2">
        {perguntasRespondidas.map(({ pergunta, valor }) => (
          <div
  key={pergunta.id}
  className="min-w-0"
>
  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
    {pergunta.titulo}
  </p>

  <ValorResposta valor={valor} />

  <AnexosPergunta
    documentos={documentos.filter(
      (documento) =>
        documento.perguntaId === pergunta.id
    )}
  />
</div>
        ))}
      </div>
    </section>
  );
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function AvaliacaoIndividual() {
  const [documentos, setDocumentos] = useState<
  DocumentoFormulario[]
>([]);
  const [formularios, setFormularios] = useState<FormularioResumo[]>([]);

  const [formularioSelecionado, setFormularioSelecionado] =
    useState<RespostaIndividual | null>(null);

  const [pesquisa, setPesquisa] = useState("");
  const [selecionadoId, setSelecionadoId] =
    useState<number | null>(null);

  const [carregandoLista, setCarregandoLista] = useState(true);
  const [carregandoIndividual, setCarregandoIndividual] =
    useState(false);

  const [erro, setErro] = useState("");

  // ---------------------------------------------------
  // CARREGAR LISTA
  // ---------------------------------------------------

  const carregarLista = useCallback(async () => {
    setCarregandoLista(true);
    setErro("");

    try {
      const response = await fetch("/api/formularios", {
        method: "GET",
        cache: "no-store",
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      });

      const resultado = await response.json();

      if (!response.ok) {
        throw new Error(
          resultado?.error ||
          resultado?.mensagem ||
          `Erro HTTP ${response.status} ao carregar os inquéritos.`
        );
      }

      if (
        !Array.isArray(resultado) &&
        (
          resultado.sucesso === false ||
          resultado.success === false
        )
      ) {
        throw new Error(
          resultado.error ||
          resultado.mensagem ||
          "Não foi possível carregar os inquéritos."
        );
      }

      setFormularios(
        normalizarLista(resultado)
      );
    } catch (error) {
      console.error(
        "Erro ao carregar lista de inquéritos:",
        error
      );

      setErro(
        error instanceof Error
          ? error.message
          : "Ocorreu um erro ao carregar os inquéritos."
      );
    } finally {
      setCarregandoLista(false);
    }
  }, []);

  // ---------------------------------------------------
  // CARREGAR REGISTO INDIVIDUAL
  // ---------------------------------------------------

 // ---------------------------------------------------
// CARREGAR REGISTO INDIVIDUAL
// ---------------------------------------------------

const carregarIndividual = useCallback(
  async (id: number) => {
    setCarregandoIndividual(true);
    setErro("");
    setSelecionadoId(id);
    setFormularioSelecionado(null);
    setDocumentos([]);

    try {
      // ==============================================
      // 1. CARREGAR DIAGNÓSTICO INDIVIDUAL
      // ==============================================

      const response = await fetch(
        `/api/diagnostico/individual/${id}`,
        {
          method: "GET",
          cache: "no-store",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        }
      );

      const resultado =
        (await response.json()) as RespostaIndividual;

      if (!response.ok || !resultado.sucesso) {
        throw new Error(
          resultado.error ||
          resultado.mensagem ||
          "Não foi possível carregar o diagnóstico individual."
        );
      }

      if (!resultado.formulario) {
        throw new Error(
          "O servidor não devolveu os dados do inquérito."
        );
      }

      setFormularioSelecionado(resultado);

      // ==============================================
      // 2. CARREGAR DOCUMENTOS DO INQUÉRITO
      // ==============================================

      try {
        const documentosResponse = await fetch(
          `/api/formularios/${id}/documentos`,
          {
            method: "GET",
            cache: "no-store",
            credentials: "include",
            headers: {
              Accept: "application/json",
            },
          }
        );

        const dadosDocumentos =
          (await documentosResponse.json()) as DocumentosResponse;

        if (!documentosResponse.ok || !dadosDocumentos.sucesso) {
          throw new Error(
            dadosDocumentos.error ||
            "Não foi possível carregar os documentos."
          );
        }

        setDocumentos(
          dadosDocumentos.documentos ?? []
        );
      } catch (erroDocumentos) {
        console.error(
          "Erro ao carregar documentos do inquérito:",
          erroDocumentos
        );

        // O diagnóstico continua disponível
        // mesmo quando existe uma falha nos anexos.
        setDocumentos([]);
      }
    } catch (error) {
      console.error(
        "Erro ao consultar inquérito individual:",
        error
      );

      setErro(
        error instanceof Error
          ? error.message
          : "Ocorreu um erro ao consultar o inquérito."
      );

      setFormularioSelecionado(null);
    } finally {
      setCarregandoIndividual(false);
    }
  },
  []
);

  useEffect(() => {
    void carregarLista();
  }, [carregarLista]);

  // ---------------------------------------------------
  // PESQUISA
  // ---------------------------------------------------

  const formulariosFiltrados = useMemo(() => {
    const termo = pesquisa
      .trim()
      .toLocaleLowerCase("pt-MZ");

    if (!termo) {
      return formularios;
    }

    return formularios.filter((formulario) => {
      const texto = [
        formulario.id,
        formulario.nome,
        formulario.cargo,
        formulario.instituicao,
        formulario.departamento,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("pt-MZ");

      return texto.includes(termo);
    });
  }, [formularios, pesquisa]);

  // ---------------------------------------------------
  // DADOS DO REGISTO
  // ---------------------------------------------------

  const dadosFormulario =
    formularioSelecionado?.formulario;

  const diagnostico =
    formularioSelecionado?.diagnostico;

  const respostas = useMemo(
    () =>
      dadosFormulario
        ? obterRespostas(dadosFormulario)
        : {},
    [dadosFormulario]
  );

  const identificacao = useMemo(() => {
    if (!dadosFormulario) {
      return null;
    }

    return {
      nome: obterPrimeiroValor(
        dadosFormulario,
        respostas,
        IDENTIFICACAO.nome
      ),

      cargo: obterPrimeiroValor(
        dadosFormulario,
        respostas,
        IDENTIFICACAO.cargo
      ),

      instituicao: obterPrimeiroValor(
        dadosFormulario,
        respostas,
        IDENTIFICACAO.instituicao
      ),

      departamento: obterPrimeiroValor(
        dadosFormulario,
        respostas,
        IDENTIFICACAO.departamento
      ),

      contacto: obterPrimeiroValor(
        dadosFormulario,
        respostas,
        IDENTIFICACAO.contacto
      ),
    };
  }, [dadosFormulario, respostas]);

  // ---------------------------------------------------
  // RESUMO DE PREENCHIMENTO
  // ---------------------------------------------------

  const resumo = useMemo(() => {
    if (!dadosFormulario) {
      return {
        total: 0,
        respondidas: 0,
        percentagem: 0,
      };
    }

    const perguntas = SECOES.flatMap(
      (secao) => secao.perguntas
    );

    const respondidas = perguntas.filter((pergunta) =>
      estaRespondido(
        obterValor(
          pergunta,
          respostas,
          dadosFormulario
        )
      )
    ).length;

    const total = perguntas.length;

    return {
      total,
      respondidas,
      percentagem:
        total > 0
          ? Math.round((respondidas / total) * 100)
          : 0,
    };
  }, [dadosFormulario, respostas]);

  // ---------------------------------------------------
  // NAVEGAÇÃO
  // ---------------------------------------------------

  const voltarLista = () => {
    setFormularioSelecionado(null);
    setSelecionadoId(null);
    setErro("");
    setDocumentos([]);
  };

  // ===================================================
  // INTERFACE
  // ===================================================

  return (
    <div className="space-y-6">

      {/* CABEÇALHO */}

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <span className="inline-flex rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-cyan-800">
            3HC Soluções Inteligentes
          </span>

          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#071B2D] md:text-3xl">
            Avaliação Individual
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Consulta resumida das respostas de cada participante.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (selecionadoId !== null) {
              void carregarIndividual(selecionadoId);
            } else {
              void carregarLista();
            }
          }}
          disabled={
            carregandoLista ||
            carregandoIndividual
          }
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#071B2D] shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={
              carregandoLista || carregandoIndividual
                ? "animate-spin"
                : ""
            }
          />
          Actualizar
        </button>
      </div>

      {/* ERROS */}

      {erro && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle
            className="mt-0.5 shrink-0 text-red-600"
            size={20}
          />

          <p className="text-sm text-red-700">
            {erro}
          </p>
        </div>
      )}

      {/* LISTA DE INQUÉRITOS */}

      {!formularioSelecionado && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-5 md:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-bold text-[#071B2D]">
                  Inquéritos submetidos
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Seleccione um participante para consultar as suas respostas.
                </p>
              </div>

              <span className="w-fit rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
                {formularios.length} registos
              </span>
            </div>

            <div className="relative mt-5">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={pesquisa}
                onChange={(event) =>
                  setPesquisa(event.target.value)
                }
                placeholder="Pesquisar por nome, instituição ou ID..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-cyan-600 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              />
            </div>
          </div>

          {carregandoLista ? (
            <div className="flex min-h-48 flex-col items-center justify-center gap-3">
              <Loader2
                className="animate-spin text-cyan-600"
                size={30}
              />

              <p className="text-sm text-slate-500">
                A carregar inquéritos...
              </p>
            </div>
          ) : formulariosFiltrados.length === 0 ? (
            <div className="flex min-h-48 flex-col items-center justify-center px-5 text-center">
              <ClipboardList
                size={35}
                className="mb-3 text-slate-300"
              />

              <h4 className="font-semibold text-slate-700">
                Nenhum inquérito encontrado
              </h4>

              <p className="mt-1 text-sm text-slate-500">
                {pesquisa
                  ? "Experimente pesquisar com outros termos."
                  : "Ainda não existem respostas submetidas."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {formulariosFiltrados.map((formulario) => (
                <button
                  key={formulario.id}
                  type="button"
                  onClick={() =>
                    void carregarIndividual(formulario.id)
                  }
                  className="flex w-full flex-col gap-4 p-5 text-left transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between md:px-6"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
                      <User size={20} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#071B2D]">
                        {formulario.nome}
                      </p>

                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                        {formulario.instituicao && (
                          <span className="inline-flex items-center gap-1">
                            <Building2 size={13} />
                            {formulario.instituicao}
                          </span>
                        )}

                        {formulario.cargo && (
                          <span>{formulario.cargo}</span>
                        )}

                        <span className="inline-flex items-center gap-1">
                          <CalendarDays size={13} />
                          {formatarData(formulario.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-cyan-700">
                    Consultar respostas
                    <FileText size={16} />
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* CARREGAMENTO INDIVIDUAL */}

      {carregandoIndividual && (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white">
          <Loader2
            className="animate-spin text-cyan-600"
            size={34}
          />

          <p className="text-sm font-medium text-slate-500">
            A preparar a avaliação individual...
          </p>
        </div>
      )}

      {/* AVALIAÇÃO INDIVIDUAL */}

      {!carregandoIndividual &&
        formularioSelecionado &&
        dadosFormulario &&
        identificacao && (
          <div className="space-y-6">

            <button
              type="button"
              onClick={voltarLista}
              className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-700 transition hover:text-cyan-900"
            >
              <ArrowLeft size={17} />
              Voltar à lista de inquéritos
            </button>

            {/* IDENTIFICAÇÃO */}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="rounded-2xl bg-cyan-50 p-4 text-cyan-700">
                    <User size={25} />
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-cyan-700">
                      Responsável pelo preenchimento
                    </p>

                    <h3 className="mt-1 text-xl font-bold text-[#071B2D]">
                      {formatarValorSimples(
                        identificacao.nome
                      ) || "Participante não identificado"}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {formatarValorSimples(
                        identificacao.cargo
                      ) || "Cargo não indicado"}
                    </p>
                  </div>
                </div>

                <span className="w-fit rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                  <CheckCircle2
                    size={13}
                    className="mr-1 inline"
                  />
                  Registo submetido
                </span>
              </div>

              <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">

                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    ID do inquérito
                  </p>

                  <p className="mt-1 font-semibold text-slate-700">
                    #{String(
                      dadosFormulario.id ?? selecionadoId
                    )}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Instituição
                  </p>

                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {formatarValorSimples(
                      identificacao.instituicao
                    ) || "Não indicada"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Departamento
                  </p>

                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {formatarValorSimples(
                      identificacao.departamento
                    ) || "Não indicado"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Contacto institucional
                  </p>

                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {formatarValorSimples(
                      identificacao.contacto
                    ) || "Não indicado"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Data de submissão
                  </p>

                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {formatarData(
                      dadosFormulario.createdAt
                    )}
                  </p>
                </div>
              </div>
            </section>

            {/* RESUMO DE PREENCHIMENTO */}

            <section className="rounded-2xl border border-cyan-100 bg-white p-5 shadow-sm">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-bold text-[#071B2D]">
                    Resumo do preenchimento
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Perguntas oficiais respondidas neste inquérito.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-2xl font-bold tabular-nums text-cyan-700">
                      {resumo.respondidas}/{resumo.total}
                    </p>

                    <p className="text-xs text-slate-500">
                      Perguntas respondidas
                    </p>
                  </div>

                  <div className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-cyan-100 text-sm font-bold text-cyan-800">
                    {resumo.percentagem}%
                  </div>
                </div>
              </div>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-cyan-600 transition-all"
                  style={{
                    width: `${resumo.percentagem}%`,
                  }}
                />
              </div>
            </section>

            {/* RESPOSTAS OFICIAIS */}

            <div>
              <div className="mb-4">
                <h3 className="text-xl font-bold text-[#071B2D]">
                  Respostas do participante
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Perguntas e respostas organizadas pelas secções do formulário oficial.
                </p>
              </div>

              <div className="space-y-4">
                {SECOES.map((secao) => (
                  <SecaoRespostas
                    key={secao.id}
                    secao={secao}
                    respostas={respostas}
                    formulario={dadosFormulario}
                    documentos={documentos}
                  />
                ))}
              </div>

              {resumo.respondidas === 0 && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
                  Não foram encontradas respostas associadas aos identificadores actuais do formulário.
                  É necessário verificar a estrutura dos dados guardados na base de dados.
                </div>
              )}
            </div>

            {/* INDICADORES CALCULADOS */}

            {diagnostico && (
              <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 bg-slate-50 p-5">
                  <h3 className="text-lg font-bold text-[#071B2D]">
                    Resumo do diagnóstico
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Dados calculados a partir das respostas deste participante.
                  </p>
                </div>

                <div className="space-y-5 p-5">
                  {Object.entries(diagnostico)
                    .filter(([chave]) =>
                      [
                        "participacao",
                        "indicadoresGerais",
                        "capacidadeInstitucional",
                        "infraestruturas",
                        "setoresEconomicos",
                        "ordenamentoTerritorial",
                        "necessidadesSociais",
                        "prioridadesTecnologicas",
                        "parceriasPrioritarias",
                        "prioridadesEstrategicas",
                        "projetosEstruturantes",
                      ].includes(chave)
                    )
                    .filter(([, valor]) =>
                      estaRespondido(valor)
                    )
                    .map(([chave, valor]) => (
                      <div
                        key={chave}
                        className="border-b border-slate-100 pb-5 last:border-0 last:pb-0"
                      >
                        <h4 className="mb-3 font-semibold text-[#071B2D]">
                          {tituloCampo(chave)}
                        </h4>

                        <ValorResposta valor={valor} />
                      </div>
                    ))}
                </div>
              </section>
            )}
          </div>
        )}
    </div>
  );
}
