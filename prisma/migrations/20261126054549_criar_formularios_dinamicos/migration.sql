-- CreateEnum
CREATE TYPE "EstadoFormulario" AS ENUM ('RASCUNHO', 'PUBLICADO', 'ENCERRADO');

-- CreateEnum
CREATE TYPE "TipoCampo" AS ENUM ('TEXTO_CURTO', 'TEXTO_LONGO', 'EMAIL', 'TELEFONE', 'NUMERO', 'DATA', 'ESCOLHA_UNICA', 'MULTIPLA_ESCOLHA', 'LISTA_SUSPENSA', 'AVALIACAO', 'TITULO_SECCAO', 'TEXTO_INFORMATIVO');

-- CreateEnum
CREATE TYPE "EstadoVersao" AS ENUM ('RASCUNHO', 'PUBLICADA', 'ARQUIVADA');

-- CreateTable
CREATE TABLE "FormularioConfig" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "descricao" TEXT,
    "instituicao" TEXT,
    "entidadeResponsavel" TEXT,
    "local" TEXT,
    "idiomaPadrao" TEXT NOT NULL DEFAULT 'pt',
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
    "titulo" TEXT NOT NULL,
    "descricao" TEXT,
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
    "secao" TEXT,
    "textoPergunta" TEXT NOT NULL,
    "descricao" TEXT,
    "tipoCampo" "TipoCampo" NOT NULL,
    "obrigatoria" BOOLEAN NOT NULL DEFAULT false,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "placeholder" TEXT,
    "ajuda" TEXT,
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
    "valor" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "ativa" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OpcaoPergunta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RespostaFormulario" (
    "id" TEXT NOT NULL,
    "formularioId" TEXT NOT NULL,
    "versaoId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT,
    "telefone" TEXT,
    "empresa" TEXT,
    "cargo" TEXT,
    "departamento" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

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

-- CreateIndex
CREATE UNIQUE INDEX "FormularioConfig_slug_key" ON "FormularioConfig"("slug");

-- CreateIndex
CREATE INDEX "FormularioConfig_estado_idx" ON "FormularioConfig"("estado");

-- CreateIndex
CREATE INDEX "FormularioConfig_ativo_idx" ON "FormularioConfig"("ativo");

-- CreateIndex
CREATE INDEX "FormularioVersao_formularioId_idx" ON "FormularioVersao"("formularioId");

-- CreateIndex
CREATE INDEX "FormularioVersao_estado_idx" ON "FormularioVersao"("estado");

-- CreateIndex
CREATE UNIQUE INDEX "FormularioVersao_formularioId_numero_key" ON "FormularioVersao"("formularioId", "numero");

-- CreateIndex
CREATE INDEX "PerguntaFormulario_versaoId_idx" ON "PerguntaFormulario"("versaoId");

-- CreateIndex
CREATE INDEX "PerguntaFormulario_versaoId_ordem_idx" ON "PerguntaFormulario"("versaoId", "ordem");

-- CreateIndex
CREATE INDEX "OpcaoPergunta_perguntaId_idx" ON "OpcaoPergunta"("perguntaId");

-- CreateIndex
CREATE INDEX "OpcaoPergunta_perguntaId_ordem_idx" ON "OpcaoPergunta"("perguntaId", "ordem");

-- CreateIndex
CREATE INDEX "RespostaFormulario_formularioId_idx" ON "RespostaFormulario"("formularioId");

-- CreateIndex
CREATE INDEX "RespostaFormulario_versaoId_idx" ON "RespostaFormulario"("versaoId");

-- CreateIndex
CREATE INDEX "RespostaFormulario_createdAt_idx" ON "RespostaFormulario"("createdAt");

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
ALTER TABLE "RespostaFormulario" ADD CONSTRAINT "RespostaFormulario_formularioId_fkey" FOREIGN KEY ("formularioId") REFERENCES "FormularioConfig"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RespostaFormulario" ADD CONSTRAINT "RespostaFormulario_versaoId_fkey" FOREIGN KEY ("versaoId") REFERENCES "FormularioVersao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RespostaPergunta" ADD CONSTRAINT "RespostaPergunta_respostaId_fkey" FOREIGN KEY ("respostaId") REFERENCES "RespostaFormulario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RespostaPergunta" ADD CONSTRAINT "RespostaPergunta_perguntaId_fkey" FOREIGN KEY ("perguntaId") REFERENCES "PerguntaFormulario"("id") ON DELETE SET NULL ON UPDATE CASCADE;
