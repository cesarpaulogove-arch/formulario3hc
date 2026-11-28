
"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  AlertCircle,
  BarChart3,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  FileDown,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  TrendingUp,
  Users,
} from "lucide-react";

import {
  SECOES,
  type Pergunta,
  type Secao,
} from "@/lib/estrutura-formulario-3hc";

// =====================================================
// TIPOS
// =====================================================

type RespostaValor =
  | string
  | string[]
  | number
  | boolean
  | Record<string, unknown>
  | null
  | undefined;

interface Participante {
  id: number;
  nome?: string | null;
  cargo?: string | null;
  instituicao?: string | null;
  departamento?: string | null;
  createdAt?: string;
  respostas?: Record<string, RespostaValor> | string | null;
  [key: string]: unknown;
}

interface Evidencia {
  id: number;
  nome: string;
  departamento: string;
  resposta: string;
}

interface Tendencia {
  nome: string;
  total: number;
  percentagem: number;
  participantes: Evidencia[];
}

interface DocumentoFormulario {
  id: number;
  formularioId: number;
  perguntaId: string;
  nomeOriginal: string;
  mimeType: string;
  tamanho: number;
  dataEnvio: string;
  participante?: {
    id: number;
    nome?: string | null;
    departamento?: string | null;
    cargo?: string | null;
  };
}

interface ResultadoPergunta {
  pergunta: Pergunta;
  secao: Secao;
  totalParticipantes: number;
  responderam: number;
  percentagemPreenchimento: number;
  tendencias: Tendencia[];
  termosRecorrentes: Tendencia[];
  respostasExemplo: Evidencia[];
  documentos: DocumentoFormulario[];
}

interface RespostaAPI {
  sucesso?: boolean;
  formularios?: Participante[];
  documentos?: DocumentoFormulario[];
  totalDocumentos?: number;
  error?: string;
}

// =====================================================
// CONSTANTES
// =====================================================

const STOP_WORDS = new Set([
  "a",
  "as",
  "o",
  "os",
  "um",
  "uma",
  "uns",
  "umas",
  "de",
  "da",
  "do",
  "das",
  "dos",
  "em",
  "no",
  "na",
  "nos",
  "nas",
  "para",
  "por",
  "com",
  "sem",
  "que",
  "se",
  "ao",
  "aos",
  "à",
  "às",
  "e",
  "ou",
  "mas",
  "como",
  "mais",
  "menos",
  "muito",
  "muita",
  "muitos",
  "muitas",
  "ser",
  "estar",
  "ter",
  "tem",
  "têm",
  "foi",
  "são",
  "é",
  "não",
  "sim",
  "também",
  "já",
  "dos",
  "das",
  "este",
  "esta",
  "estes",
  "estas",
  "esse",
  "essa",
  "isso",
  "ainda",
  "sobre",
  "entre",
  "cada",
  "todo",
  "toda",
  "todos",
  "todas",
  "pela",
  "pelo",
  "pelas",
  "pelos",
  "sua",
  "seu",
  "suas",
  "seus",
  "nosso",
  "nossa",
  "será",
  "podem",
  "pode",
  "deve",
  "devem",
  "caso",
  "indique",
  "indicar",
  "quais",
  "qual",
  "principal",
  "principais",
  "necessário",
  "necessária",
  "necessidade",
]);

const LIMITE_EXEMPLOS = 5;

// =====================================================
// FUNÇÕES AUXILIARES
// =====================================================

function normalizarTexto(valor: string): string {
  return valor
    .trim()
    .replace(/\s+/g, " ");
}

function obterRespostas(
  participante: Participante
): Record<string, RespostaValor> {
  const valor = participante.respostas;

  if (valor && typeof valor === "object" && !Array.isArray(valor)) {
    return valor as Record<string, RespostaValor>;
  }

  if (typeof valor === "string") {
    try {
      const convertido = JSON.parse(valor);

      if (
        convertido &&
        typeof convertido === "object" &&
        !Array.isArray(convertido)
      ) {
        return convertido as Record<string, RespostaValor>;
      }
    } catch {
      // Mantém o fallback para campos directos.
    }
  }

  return {};
}

function obterResposta(
  participante: Participante,
  pergunta: Pergunta
): RespostaValor {
  const respostas = obterRespostas(participante);

  if (
    Object.prototype.hasOwnProperty.call(
      respostas,
      pergunta.id
    )
  ) {
    return respostas[pergunta.id];
  }

  // Compatibilidade com registos antigos que guardavam
  // respostas directamente no objecto do formulário.
  return participante[pergunta.id] as RespostaValor;
}

function converterValorParaTexto(
  valor: RespostaValor
): string {
  if (valor === null || valor === undefined) {
    return "";
  }

  if (typeof valor === "string") {
    const texto = normalizarTexto(valor);

    // Tabelas são armazenadas como JSON.
    if (
      texto.startsWith("{") ||
      texto.startsWith("[")
    ) {
      try {
        const convertido = JSON.parse(texto);
        return converterValorParaTexto(
          convertido as RespostaValor
        );
      } catch {
        return texto;
      }
    }

    return texto;
  }

  if (typeof valor === "number" || typeof valor === "boolean") {
    return String(valor);
  }

  if (Array.isArray(valor)) {
    return valor
      .map((item) =>
        converterValorParaTexto(item as RespostaValor)
      )
      .filter(Boolean)
      .join("; ");
  }

  if (typeof valor === "object") {
    return Object.entries(valor)
      .map(([chave, item]) => {
        const texto = converterValorParaTexto(
          item as RespostaValor
        );

        return texto ? `${chave}: ${texto}` : "";
      })
      .filter(Boolean)
      .join(" | ");
  }

  return "";
}

function obterEvidencia(
  participante: Participante,
  resposta: string
): Evidencia {
  return {
    id: participante.id,
    nome:
      participante.nome ||
      participante.instituicao ||
      `Participante ${participante.id}`,
    departamento:
      participante.departamento ||
      "Não identificado",
    resposta,
  };
}

function obterPercentagem(
  quantidade: number,
  total: number
): number {
  if (!total) return 0;

  return Math.round((quantidade / total) * 100);
}

function extrairTermos(texto: string): string[] {
  return texto
    .toLocaleLowerCase("pt-PT")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .map((termo) => termo.trim())
    .filter(
      (termo) =>
        termo.length >= 4 &&
        !STOP_WORDS.has(termo)
    );
}

function analisarTermos(
  evidencias: Evidencia[],
  totalParticipantes: number
): Tendencia[] {
  const contagem = new Map<
    string,
    {
      total: number;
      participantes: Evidencia[];
    }
  >();

  evidencias.forEach((evidencia) => {
    const termosUnicos = new Set(
      extrairTermos(evidencia.resposta)
    );

    termosUnicos.forEach((termo) => {
      const actual = contagem.get(termo) || {
        total: 0,
        participantes: [],
      };

      actual.total += 1;
      actual.participantes.push(evidencia);

      contagem.set(termo, actual);
    });
  });

  return Array.from(contagem.entries())
    .map(([nome, dados]) => ({
      nome,
      total: dados.total,
      percentagem: obterPercentagem(
        dados.total,
        totalParticipantes
      ),
      participantes: dados.participantes.slice(
        0,
        LIMITE_EXEMPLOS
      ),
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);
}

function analisarOpcoes(
  evidencias: Evidencia[],
  totalParticipantes: number
): Tendencia[] {
  const contagem = new Map<
    string,
    {
      total: number;
      participantes: Evidencia[];
    }
  >();

  evidencias.forEach((evidencia) => {
    const opcoes = evidencia.resposta
      .split(";")
      .map(normalizarTexto)
      .filter(Boolean);

    const unicas = new Set(opcoes);

    unicas.forEach((opcao) => {
      const actual = contagem.get(opcao) || {
        total: 0,
        participantes: [],
      };

      actual.total += 1;
      actual.participantes.push(evidencia);

      contagem.set(opcao, actual);
    });
  });

  return Array.from(contagem.entries())
    .map(([nome, dados]) => ({
      nome,
      total: dados.total,
      percentagem: obterPercentagem(
        dados.total,
        totalParticipantes
      ),
      participantes: dados.participantes.slice(
        0,
        LIMITE_EXEMPLOS
      ),
    }))
    .sort((a, b) => b.total - a.total);
}

function analisarPergunta(
  pergunta: Pergunta,
  secao: Secao,
  participantes: Participante[],
  documentos: DocumentoFormulario[]
): ResultadoPergunta {
  const evidencias: Evidencia[] = [];

  participantes.forEach((participante) => {
    const valor = obterResposta(participante, pergunta);
    const resposta = converterValorParaTexto(valor);

    if (!resposta.trim()) return;

    evidencias.push(
      obterEvidencia(participante, resposta)
    );
  });

  const total = participantes.length;
  const responderam = evidencias.length;

  const documentosPergunta = documentos.filter(
    (documento) =>
      documento.perguntaId === pergunta.id
  );

  const tipoSeleccao =
    pergunta.tipo === "radio" ||
    pergunta.tipo === "checkbox";

  const tendencias = tipoSeleccao
    ? analisarOpcoes(evidencias, total)
    : [];

  const termosRecorrentes =
    pergunta.tipo === "textarea" ||
    pergunta.tipo === "text" ||
    pergunta.tipo === "table"
      ? analisarTermos(evidencias, total)
      : [];

  return {
    pergunta,
    secao,
    totalParticipantes: total,
    responderam,
    percentagemPreenchimento: obterPercentagem(
      responderam,
      total
    ),
    tendencias,
    termosRecorrentes,
    respostasExemplo: evidencias.slice(
      0,
      LIMITE_EXEMPLOS
    ),
    documentos: documentosPergunta,
  };
}

function formatarTamanho(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "Tamanho desconhecido";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatarData(data: string): string {
  if (!data) return "";

  const valor = new Date(data);

  if (Number.isNaN(valor.getTime())) return "";

  return valor.toLocaleDateString("pt-MZ", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// =====================================================
// COMPONENTES
// =====================================================

function BarraPercentagem({
  percentagem,
}: {
  percentagem: number;
}) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <div
        className="h-full rounded-full bg-cyan-600 transition-all"
        style={{
          width: `${Math.min(100, Math.max(0, percentagem))}%`,
        }}
      />
    </div>
  );
}

function CartaoTendencia({
  tendencia,
}: {
  tendencia: Tendencia;
}) {
  const [expandido, setExpandido] = useState(false);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-slate-800">
            {tendencia.nome}
          </p>

          <div className="mt-2">
            <BarraPercentagem
              percentagem={tendencia.percentagem}
            />
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-sm font-semibold text-slate-900">
            {tendencia.total}
          </p>
          <p className="text-xs text-slate-500">
            {tendencia.percentagem}%
          </p>
        </div>
      </div>

      {tendencia.participantes.length > 0 && (
        <div className="mt-2">
          <button
            type="button"
            onClick={() => setExpandido(!expandido)}
            className="inline-flex items-center gap-1 text-xs font-medium text-cyan-700 hover:text-cyan-900"
          >
            {expandido
              ? "Ocultar participantes"
              : "Ver participantes"}

            {expandido ? (
              <ChevronUp size={14} />
            ) : (
              <ChevronDown size={14} />
            )}
          </button>

          {expandido && (
            <div className="mt-2 space-y-2 border-t border-slate-100 pt-2">
              {tendencia.participantes.map(
                (participante, index) => (
                  <div
                    key={`${participante.id}-${index}`}
                    className="text-xs"
                  >
                    <p className="font-medium text-slate-700">
                      {participante.nome}
                    </p>
                    <p className="text-slate-500">
                      {participante.departamento}
                    </p>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ListaRespostas({
  respostas,
}: {
  respostas: Evidencia[];
}) {
  const [expandido, setExpandido] = useState(false);

  if (!respostas.length) {
    return (
      <p className="text-sm text-slate-400">
        Ainda não existem respostas registadas.
      </p>
    );
  }

  const visiveis = expandido
    ? respostas
    : respostas.slice(0, 3);

  return (
    <div className="space-y-3">
      {visiveis.map((item, index) => (
        <div
          key={`${item.id}-${index}`}
          className="rounded-lg bg-slate-50 p-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-slate-800">
              {item.nome}
            </p>

            <span className="text-xs text-slate-500">
              {item.departamento}
            </span>
          </div>

          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {item.resposta}
          </p>
        </div>
      ))}

      {respostas.length > 3 && (
        <button
          type="button"
          onClick={() => setExpandido(!expandido)}
          className="text-xs font-medium text-cyan-700 hover:text-cyan-900"
        >
          {expandido
            ? "Mostrar menos"
            : `Ver todas as ${respostas.length} respostas`}
        </button>
      )}
    </div>
  );
}

function AnexosPergunta({
  documentos,
}: {
  documentos: DocumentoFormulario[];
}) {
  const [expandido, setExpandido] = useState(false);

  if (!documentos.length) return null;

  const visiveis = expandido
    ? documentos
    : documentos.slice(0, 3);

  return (
    <div className="mt-4 rounded-xl border border-cyan-100 bg-cyan-50/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileText size={17} className="text-cyan-700" />

          <h4 className="text-sm font-semibold text-slate-800">
            Documentos anexados
          </h4>
        </div>

        <span className="rounded-full bg-cyan-100 px-2.5 py-1 text-xs font-semibold text-cyan-800">
          {documentos.length} documento(s)
        </span>
      </div>

      <div className="mt-3 space-y-2">
        {visiveis.map((documento) => (
          <div
            key={documento.id}
            className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-start gap-2">
              <FileText
                size={18}
                className="mt-0.5 shrink-0 text-slate-500"
              />

              <div className="min-w-0">
                <p className="break-all text-sm font-medium text-slate-800">
                  {documento.nomeOriginal}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {documento.participante?.nome ||
                    `Inquérito #${documento.formularioId}`}
                  {" · "}
                  {documento.participante?.departamento ||
                    "Departamento não identificado"}
                </p>

                <p className="text-xs text-slate-400">
                  {formatarTamanho(documento.tamanho)}
                  {" · "}
                  {formatarData(documento.dataEnvio)}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 gap-2">
              <a
                href={`/api/documentos/${documento.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <FileText size={14} />
                Abrir
              </a>

              <a
                href={`/api/documentos/${documento.id}?download=1`}
                className="inline-flex items-center gap-1 rounded-lg bg-cyan-700 px-3 py-2 text-xs font-medium text-white hover:bg-cyan-800"
              >
                <FileDown size={14} />
                Baixar
              </a>
            </div>
          </div>
        ))}
      </div>

      {documentos.length > 3 && (
        <button
          type="button"
          onClick={() => setExpandido(!expandido)}
          className="mt-3 text-xs font-medium text-cyan-800 hover:underline"
        >
          {expandido
            ? "Mostrar menos documentos"
            : `Ver os restantes ${documentos.length - 3} documentos`}
        </button>
      )}
    </div>
  );
}

function CartaoPergunta({
  resultado,
}: {
  resultado: ResultadoPergunta;
}) {
  const [expandido, setExpandido] = useState(true);

  const pergunta = resultado.pergunta;

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-cyan-700">
              {resultado.secao.titulo}
            </p>

            <h3 className="mt-1 text-sm font-semibold leading-relaxed text-slate-900 sm:text-base">
              {pergunta.titulo}
            </h3>

            <p className="mt-2 text-xs text-slate-500">
              ID: {pergunta.id}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="rounded-lg bg-slate-100 px-3 py-2 text-center">
              <span className="block text-lg font-bold text-slate-900">
                {resultado.responderam}
              </span>
              <span className="text-xs text-slate-500">
                respostas
              </span>
            </span>

            {resultado.documentos.length > 0 && (
              <span className="rounded-lg bg-cyan-50 px-3 py-2 text-center">
                <span className="block text-lg font-bold text-cyan-800">
                  {resultado.documentos.length}
                </span>
                <span className="text-xs text-cyan-700">
                  anexos
                </span>
              </span>
            )}
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-2 flex justify-between text-xs">
            <span className="text-slate-500">
              Taxa de preenchimento
            </span>

            <span className="font-semibold text-slate-700">
              {resultado.percentagemPreenchimento}%
            </span>
          </div>

          <BarraPercentagem
            percentagem={resultado.percentagemPreenchimento}
          />
        </div>

        <button
          type="button"
          onClick={() => setExpandido(!expandido)}
          className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-cyan-700 hover:text-cyan-900"
        >
          {expandido
            ? "Recolher análise"
            : "Ver análise completa"}

          {expandido ? (
            <ChevronUp size={15} />
          ) : (
            <ChevronDown size={15} />
          )}
        </button>

        {expandido && (
          <div className="mt-4 space-y-5 border-t border-slate-100 pt-4">
            {resultado.tendencias.length > 0 && (
              <section>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <BarChart3
                    size={17}
                    className="text-cyan-700"
                  />
                  Distribuição das respostas
                </h4>

                <div className="grid gap-2 md:grid-cols-2">
                  {resultado.tendencias.map((tendencia) => (
                    <CartaoTendencia
                      key={tendencia.nome}
                      tendencia={tendencia}
                    />
                  ))}
                </div>
              </section>
            )}

            {resultado.termosRecorrentes.length > 0 && (
              <section>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <TrendingUp
                    size={17}
                    className="text-cyan-700"
                  />
                  Temas e termos recorrentes
                </h4>

                <div className="flex flex-wrap gap-2">
                  {resultado.termosRecorrentes.map((termo) => (
                    <span
                      key={termo.nome}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700"
                    >
                      <strong>{termo.nome}</strong>
                      {" · "}
                      {termo.total}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {resultado.respostasExemplo.length > 0 && (
              <section>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <ClipboardList
                    size={17}
                    className="text-cyan-700"
                  />
                  Respostas dos participantes
                </h4>

                <ListaRespostas
                  respostas={resultado.respostasExemplo}
                />
              </section>
            )}

            {resultado.documentos.length > 0 && (
              <AnexosPergunta
                documentos={resultado.documentos}
              />
            )}

            {resultado.responderam === 0 &&
              resultado.documentos.length === 0 && (
                <p className="text-sm text-slate-400">
                  Ainda não existem respostas nem documentos
                  associados a esta pergunta.
                </p>
              )}
          </div>
        )}
      </div>
    </article>
  );
}

// =====================================================
// COMPONENTE PRINCIPAL
// =====================================================

export default function ComparacaoRespostas() {
  const [participantes, setParticipantes] = useState<
    Participante[]
  >([]);

  const [documentos, setDocumentos] = useState<
    DocumentoFormulario[]
  >([]);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [pesquisa, setPesquisa] = useState("");
  const [secaoSelecionada, setSecaoSelecionada] =
    useState("todas");

  const [departamentoSelecionado, setDepartamentoSelecionado] =
    useState("todos");

  const [mostrarTodas, setMostrarTodas] = useState(false);

  // ---------------------------------------------------
  // CARREGAMENTO DOS DADOS
  // ---------------------------------------------------

  const carregarDados = useCallback(async () => {
    setCarregando(true);
    setErro("");

    try {
      const respostaFormularios = await fetch(
        "/api/formularios",
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!respostaFormularios.ok) {
        throw new Error(
          "Não foi possível carregar os inquéritos."
        );
      }

      const dadosFormularios =
        await respostaFormularios.json();

      const listaFormularios: Participante[] =
        Array.isArray(dadosFormularios)
          ? dadosFormularios
          : Array.isArray(dadosFormularios.formularios)
            ? dadosFormularios.formularios
            : Array.isArray(dadosFormularios.data)
              ? dadosFormularios.data
              : [];

      setParticipantes(listaFormularios);

      // A consulta de documentos é independente.
      // Se falhar, a análise estatística continua disponível.
      try {
        const respostaDocumentos = await fetch(
          "/api/diagnostico",
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        if (respostaDocumentos.ok) {
          const dadosDocumentos: RespostaAPI =
            await respostaDocumentos.json();

          setDocumentos(
            Array.isArray(dadosDocumentos.documentos)
              ? dadosDocumentos.documentos
              : []
          );
        } else {
          setDocumentos([]);
        }
      } catch {
        setDocumentos([]);
      }
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Ocorreu um erro ao carregar os dados."
      );

      setParticipantes([]);
      setDocumentos([]);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  // ---------------------------------------------------
  // DEPARTAMENTOS
  // ---------------------------------------------------

  const departamentos = useMemo(() => {
    return Array.from(
      new Set(
        participantes
          .map((participante) =>
            participante.departamento?.trim()
          )
          .filter(
            (departamento): departamento is string =>
              Boolean(departamento)
          )
      )
    ).sort((a, b) => a.localeCompare(b, "pt"));
  }, [participantes]);

  // ---------------------------------------------------
  // FILTRO DE PARTICIPANTES
  // ---------------------------------------------------

  const participantesFiltrados = useMemo(() => {
    const termo = pesquisa
      .trim()
      .toLocaleLowerCase("pt-PT");

    return participantes.filter((participante) => {
      const correspondePesquisa =
        !termo ||
        [
          participante.nome,
          participante.departamento,
          participante.cargo,
          participante.instituicao,
        ]
          .filter(Boolean)
          .some((valor) =>
            String(valor)
              .toLocaleLowerCase("pt-PT")
              .includes(termo)
          );

      const correspondeDepartamento =
        departamentoSelecionado === "todos" ||
        participante.departamento ===
          departamentoSelecionado;

      return (
        correspondePesquisa &&
        correspondeDepartamento
      );
    });
  }, [
    participantes,
    pesquisa,
    departamentoSelecionado,
  ]);

  // ---------------------------------------------------
  // FILTRO DE DOCUMENTOS
  // ---------------------------------------------------

  const documentosFiltrados = useMemo(() => {
    const ids = new Set(
      participantesFiltrados.map((item) => item.id)
    );

    return documentos.filter((documento) =>
      ids.has(documento.formularioId)
    );
  }, [documentos, participantesFiltrados]);

  // ---------------------------------------------------
  // RESULTADOS POR PERGUNTA OFICIAL
  // ---------------------------------------------------

  const resultados = useMemo(() => {
    return SECOES.flatMap((secao) =>
      secao.perguntas.map((pergunta) =>
        analisarPergunta(
          pergunta,
          secao,
          participantesFiltrados,
          documentosFiltrados
        )
      )
    );
  }, [participantesFiltrados, documentosFiltrados]);

  const resultadosFiltrados = useMemo(() => {
    const termo = pesquisa
      .trim()
      .toLocaleLowerCase("pt-PT");

    return resultados.filter((resultado) => {
      const correspondeSecao =
        secaoSelecionada === "todas" ||
        resultado.secao.id === secaoSelecionada;

      const correspondePesquisa =
        !termo ||
        resultado.pergunta.titulo
          .toLocaleLowerCase("pt-PT")
          .includes(termo) ||
        resultado.pergunta.id
          .toLocaleLowerCase("pt-PT")
          .includes(termo);

      return correspondeSecao && correspondePesquisa;
    });
  }, [resultados, secaoSelecionada, pesquisa]);

  // ---------------------------------------------------
  // MÉTRICAS GERAIS
  // ---------------------------------------------------

  const totalRespostas = useMemo(
    () =>
      resultados.reduce(
        (total, resultado) =>
          total + resultado.responderam,
        0
      ),
    [resultados]
  );

  const totalPerguntas = useMemo(
    () =>
      SECOES.reduce(
        (total, secao) =>
          total + secao.perguntas.length,
        0
      ),
    []
  );

  const perguntasRespondidas = useMemo(
    () =>
      resultados.filter(
        (resultado) => resultado.responderam > 0
      ).length,
    [resultados]
  );

  const taxaMedia = useMemo(
    () =>
      totalPerguntas
        ? Math.round(
            resultados.reduce(
              (total, resultado) =>
                total + resultado.percentagemPreenchimento,
              0
            ) / totalPerguntas
          )
        : 0,
    [resultados, totalPerguntas]
  );

  // ---------------------------------------------------
  // RENDERIZAÇÃO
  // ---------------------------------------------------

  if (carregando) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="text-center">
          <Loader2
            size={32}
            className="mx-auto animate-spin text-cyan-700"
          />

          <p className="mt-3 text-sm text-slate-500">
            A carregar análise institucional...
          </p>
        </div>
      </div>
    );
  }

  if (erro) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5">
        <div className="flex items-start gap-3">
          <AlertCircle
            size={22}
            className="shrink-0 text-red-600"
          />

          <div>
            <h3 className="font-semibold text-red-800">
              Não foi possível carregar a análise
            </h3>

            <p className="mt-1 text-sm text-red-700">
              {erro}
            </p>

            <button
              type="button"
              onClick={carregarDados}
              className="mt-3 inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
            >
              <RefreshCw size={15} />
              Tentar novamente
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* CABEÇALHO */}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Comparação e análise das respostas
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Análise consolidada das respostas do diagnóstico
            institucional.
          </p>
        </div>

        <button
          type="button"
          onClick={carregarDados}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Actualizar
        </button>
      </div>

      {/* INDICADORES */}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-slate-500">
            <Users size={18} />
            <span className="text-xs font-medium">
              Participantes
            </span>
          </div>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {participantesFiltrados.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-slate-500">
            <ClipboardList size={18} />
            <span className="text-xs font-medium">
              Perguntas
            </span>
          </div>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {totalPerguntas}
          </p>

          <p className="text-xs text-slate-500">
            {SECOES.length} secções oficiais
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-slate-500">
            <CheckCircle2 size={18} />
            <span className="text-xs font-medium">
              Perguntas respondidas
            </span>
          </div>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {perguntasRespondidas}
          </p>

          <p className="text-xs text-slate-500">
            De {totalPerguntas} perguntas
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-slate-500">
            <FileText size={18} />
            <span className="text-xs font-medium">
              Documentos anexados
            </span>
          </div>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {documentosFiltrados.length}
          </p>
        </div>
      </div>

      {/* RESUMO DE PREENCHIMENTO */}

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Preenchimento geral do inquérito
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Média de preenchimento das perguntas oficiais.
            </p>
          </div>

          <span className="text-xl font-bold text-cyan-800">
            {taxaMedia}%
          </span>
        </div>

        <div className="mt-3">
          <BarraPercentagem percentagem={taxaMedia} />
        </div>
      </div>

      {/* FILTROS */}

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Pesquisar participante ou pergunta
            </label>

            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={pesquisa}
                onChange={(event) =>
                  setPesquisa(event.target.value)
                }
                placeholder="Nome, departamento ou pergunta..."
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Secção do inquérito
            </label>

            <select
              value={secaoSelecionada}
              onChange={(event) =>
                setSecaoSelecionada(event.target.value)
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-600"
            >
              <option value="todas">
                Todas as secções
              </option>

              {SECOES.map((secao) => (
                <option
                  key={secao.id}
                  value={secao.id}
                >
                  {secao.titulo}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Departamento
            </label>

            <select
              value={departamentoSelecionado}
              onChange={(event) =>
                setDepartamentoSelecionado(
                  event.target.value
                )
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-600"
            >
              <option value="todos">
                Todos os departamentos
              </option>

              {departamentos.map((departamento) => (
                <option
                  key={departamento}
                  value={departamento}
                >
                  {departamento}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <p className="text-xs text-slate-500">
            {resultadosFiltrados.length} pergunta(s)
            {" · "}
            {participantesFiltrados.length} participante(s)
            {" · "}
            {documentosFiltrados.length} documento(s)
          </p>

          <button
            type="button"
            onClick={() => {
              setPesquisa("");
              setSecaoSelecionada("todas");
              setDepartamentoSelecionado("todos");
              setMostrarTodas(false);
            }}
            className="text-xs font-semibold text-cyan-700 hover:underline"
          >
            Limpar filtros
          </button>
        </div>
      </div>

      {/* RESUMO POR DEPARTAMENTO */}

      {participantesFiltrados.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Building2 size={17} className="text-cyan-700" />
            Participação por departamento
          </h3>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {departamentos
              .filter((departamento) =>
                departamentoSelecionado === "todos"
                  ? true
                  : departamento === departamentoSelecionado
              )
              .map((departamento) => {
                const quantidade =
                  participantesFiltrados.filter(
                    (participante) =>
                      participante.departamento === departamento
                  ).length;

                return (
                  <div
                    key={departamento}
                    className="flex items-center justify-between rounded-lg bg-slate-50 p-3"
                  >
                    <p className="min-w-0 text-sm text-slate-700">
                      {departamento}
                    </p>

                    <span className="ml-2 shrink-0 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {quantidade}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* ANÁLISE POR PERGUNTA */}

      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Análise por pergunta
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Perguntas, respostas, tendências e documentos
              associados.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMostrarTodas(!mostrarTodas)}
            className="text-xs font-semibold text-cyan-700 hover:underline"
          >
            {mostrarTodas
              ? "Recolher todas"
              : "Expandir todas"}
          </button>
        </div>

        {resultadosFiltrados.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <Search
              size={28}
              className="mx-auto text-slate-300"
            />

            <p className="mt-3 text-sm font-medium text-slate-700">
              Nenhuma pergunta encontrada.
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Altere os filtros ou a pesquisa.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {resultadosFiltrados.map((resultado) => (
              <CartaoPergunta
                key={resultado.pergunta.id}
                resultado={resultado}
              />
            ))}
          </div>
        )}
      </div>

      {/* RODAPÉ */}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
        <p className="text-xs text-slate-400">
          Estrutura oficial do Inquérito Corporativo de
          Diagnóstico Estratégico — 3HC.
        </p>

        <p className="text-xs text-slate-400">
          {totalRespostas} respostas analisadas
        </p>
      </div>
    </div>
  );
}
