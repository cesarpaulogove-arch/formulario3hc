-- CreateEnum
CREATE TYPE "EstadoFormulario" AS ENUM ('RASCUNHO', 'PUBLICADO', 'ENCERRADO');

-- CreateEnum
CREATE TYPE "TipoCampo" AS ENUM ('TEXTO_CURTO', 'TEXTO_LONGO', 'EMAIL', 'TELEFONE', 'NUMERO', 'DATA', 'ESCOLHA_UNICA', 'MULTIPLA_ESCOLHA', 'LISTA_SUSPENSA', 'AVALIACAO', 'TITULO_SECCAO', 'TEXTO_INFORMATIVO');

-- CreateEnum
CREATE TYPE "EstadoVersao" AS ENUM ('RASCUNHO', 'PUBLICADA', 'ARQUIVADA');

-- CreateTable
CREATE TABLE "FormularioConfig" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "descricao" TEXT,
    "titulo" TEXT,
    "subtitulo" TEXT,
    "imagemFundo" TEXT,
    "logotipo" TEXT,
    "idioma" TEXT NOT NULL DEFAULT 'pt',
    "idiomas" JSONB,
    "localizacao" TEXT,
    "mensagemSucesso" TEXT,
    "estado" "EstadoFormulario" NOT NULL DEFAULT 'RASCUNHO',
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FormularioConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FormularioVersao" (
    "id" TEXT NOT NULL,
    "formularioId" TEXT NOT NULL,
    "numero" INTEGER NOT NULL,
    "estado" "EstadoVersao" NOT NULL DEFAULT 'RASCUNHO',
    "publicadaEm" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FormularioVersao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PerguntaFormulario" (
    "id" TEXT NOT NULL,
    "versaoId" TEXT NOT NULL,
    "pergunta" TEXT NOT NULL,
    "descricao" TEXT,
    "tipo" "TipoCampo" NOT NULL,
    "obrigatoria" BOOLEAN NOT NULL DEFAULT false,
    "ativa" BOOLEAN NOT NULL DEFAULT true,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "configuracao" JSONB,
    "condicao" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PerguntaFormulario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OpcaoPergunta" (
    "id" TEXT NOT NULL,
    "perguntaId" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "valor" TEXT,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "ativa" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OpcaoPergunta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RespostaFormulario" (
    "id" TEXT NOT NULL,
    "versaoId" TEXT NOT NULL,
    "nome" TEXT,
    "email" TEXT,
    "telefone" TEXT,
    "empresa" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RespostaFormulario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RespostaPergunta" (
    "id" TEXT NOT NULL,
    "respostaId" TEXT NOT NULL,
    "perguntaId" TEXT,
    "textoPergunta" TEXT NOT NULL,
    "tipoCampo" "TipoCampo" NOT NULL,
    "valor" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RespostaPergunta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Formulario" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT,
    "telefone" TEXT,
    "empresa" TEXT,
    "cargo" TEXT,
    "responsavel" TEXT NOT NULL,
    "primeiraImpressao" TEXT,
    "areasCriticas" TEXT,
    "maiorDesafio" TEXT,
    "servicosInteresse" TEXT,
    "proximoPasso" TEXT,
    "mensagem" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Formulario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Visita" (
    "id" SERIAL NOT NULL,
    "visitante" TEXT,
    "pagina" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Visita_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FormularioConfig_slug_key" ON "FormularioConfig"("slug");

-- CreateIndex
CREATE INDEX "FormularioConfig_estado_ativo_idx" ON "FormularioConfig"("estado", "ativo");

-- CreateIndex
CREATE INDEX "FormularioConfig_createdAt_idx" ON "FormularioConfig"("createdAt");

-- CreateIndex
CREATE INDEX "FormularioVersao_formularioId_estado_idx" ON "FormularioVersao"("formularioId", "estado");

-- CreateIndex
CREATE UNIQUE INDEX "FormularioVersao_formularioId_numero_key" ON "FormularioVersao"("formularioId", "numero");

-- CreateIndex
CREATE INDEX "PerguntaFormulario_versaoId_ordem_idx" ON "PerguntaFormulario"("versaoId", "ordem");

-- CreateIndex
CREATE INDEX "PerguntaFormulario_tipo_idx" ON "PerguntaFormulario"("tipo");

-- CreateIndex
CREATE INDEX "OpcaoPergunta_perguntaId_ordem_idx" ON "OpcaoPergunta"("perguntaId", "ordem");

-- CreateIndex
CREATE INDEX "RespostaFormulario_versaoId_createdAt_idx" ON "RespostaFormulario"("versaoId", "createdAt");

-- CreateIndex
CREATE INDEX "RespostaFormulario_email_idx" ON "RespostaFormulario"("email");

-- CreateIndex
CREATE INDEX "RespostaFormulario_telefone_idx" ON "RespostaFormulario"("telefone");

-- CreateIndex
CREATE INDEX "RespostaPergunta_respostaId_idx" ON "RespostaPergunta"("respostaId");

-- CreateIndex
CREATE INDEX "RespostaPergunta_perguntaId_idx" ON "RespostaPergunta"("perguntaId");

-- AddForeignKey
ALTER TABLE "FormularioVersao" ADD CONSTRAINT "FormularioVersao_formularioId_fkey" FOREIGN KEY ("formularioId") REFERENCES "FormularioConfig"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PerguntaFormulario" ADD CONSTRAINT "PerguntaFormulario_versaoId_fkey" FOREIGN KEY ("versaoId") REFERENCES "FormularioVersao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OpcaoPergunta" ADD CONSTRAINT "OpcaoPergunta_perguntaId_fkey" FOREIGN KEY ("perguntaId") REFERENCES "PerguntaFormulario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RespostaFormulario" ADD CONSTRAINT "RespostaFormulario_versaoId_fkey" FOREIGN KEY ("versaoId") REFERENCES "FormularioVersao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RespostaPergunta" ADD CONSTRAINT "RespostaPergunta_respostaId_fkey" FOREIGN KEY ("respostaId") REFERENCES "RespostaFormulario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RespostaPergunta" ADD CONSTRAINT "RespostaPergunta_perguntaId_fkey" FOREIGN KEY ("perguntaId") REFERENCES "PerguntaFormulario"("id") ON DELETE SET NULL ON UPDATE CASCADE;
