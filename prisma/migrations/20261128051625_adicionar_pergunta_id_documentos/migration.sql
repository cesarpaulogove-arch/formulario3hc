/*
  Warnings:

  - Added the required column `perguntaId` to the `DocumentoFormulario` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "DocumentoFormulario" ADD COLUMN     "perguntaId" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "DocumentoFormulario_formularioId_perguntaId_idx" ON "DocumentoFormulario"("formularioId", "perguntaId");
