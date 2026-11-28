-- CreateTable
CREATE TABLE "DocumentoFormulario" (
    "id" SERIAL NOT NULL,
    "formularioId" INTEGER NOT NULL,
    "nomeOriginal" TEXT NOT NULL,
    "nomeArmazenado" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "descricao" TEXT,
    "mimeType" TEXT NOT NULL,
    "tamanho" INTEGER NOT NULL,
    "storageKey" TEXT NOT NULL,
    "storageProvider" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DocumentoFormulario_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DocumentoFormulario_storageKey_key" ON "DocumentoFormulario"("storageKey");

-- CreateIndex
CREATE INDEX "DocumentoFormulario_formularioId_idx" ON "DocumentoFormulario"("formularioId");

-- CreateIndex
CREATE INDEX "DocumentoFormulario_categoria_idx" ON "DocumentoFormulario"("categoria");

-- CreateIndex
CREATE INDEX "DocumentoFormulario_createdAt_idx" ON "DocumentoFormulario"("createdAt");

-- AddForeignKey
ALTER TABLE "DocumentoFormulario" ADD CONSTRAINT "DocumentoFormulario_formularioId_fkey" FOREIGN KEY ("formularioId") REFERENCES "Formulario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
