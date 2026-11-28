/*
  Warnings:

  - You are about to drop the column `empresa` on the `Formulario` table. All the data in the column will be lost.
  - You are about to drop the `FormularioConfig` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `FormularioVersao` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `OpcaoPergunta` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PerguntaFormulario` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RespostaFormulario` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RespostaPergunta` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "FormularioVersao" DROP CONSTRAINT "FormularioVersao_formularioId_fkey";

-- DropForeignKey
ALTER TABLE "OpcaoPergunta" DROP CONSTRAINT "OpcaoPergunta_perguntaId_fkey";

-- DropForeignKey
ALTER TABLE "PerguntaFormulario" DROP CONSTRAINT "PerguntaFormulario_versaoId_fkey";

-- DropForeignKey
ALTER TABLE "RespostaFormulario" DROP CONSTRAINT "RespostaFormulario_formularioId_fkey";

-- DropForeignKey
ALTER TABLE "RespostaFormulario" DROP CONSTRAINT "RespostaFormulario_versaoId_fkey";

-- DropForeignKey
ALTER TABLE "RespostaPergunta" DROP CONSTRAINT "RespostaPergunta_perguntaId_fkey";

-- DropForeignKey
ALTER TABLE "RespostaPergunta" DROP CONSTRAINT "RespostaPergunta_respostaId_fkey";

-- AlterTable
ALTER TABLE "Formulario" DROP COLUMN "empresa",
ADD COLUMN     "areasInfraestruturas" JSONB,
ADD COLUMN     "areasTecnologicas" JSONB,
ADD COLUMN     "assinatura" TEXT,
ADD COLUMN     "capacidadeInstitucional" TEXT,
ADD COLUMN     "cargoValidador" TEXT,
ADD COLUMN     "dataValidacao" TIMESTAMP(3),
ADD COLUMN     "departamento" TEXT,
ADD COLUMN     "desafiosGestao" TEXT,
ADD COLUMN     "desafiosOrdenamento" JSONB,
ADD COLUMN     "desafiosRecursos" TEXT,
ADD COLUMN     "instituicao" TEXT,
ADD COLUMN     "intervencoesUrbanas" TEXT,
ADD COLUMN     "necessidadesSociais" JSONB,
ADD COLUMN     "nomeValidador" TEXT,
ADD COLUMN     "obstaculosInvestimento" TEXT,
ADD COLUMN     "oportunidadesInvestimento" TEXT,
ADD COLUMN     "outrasInfraestruturas" TEXT,
ADD COLUMN     "outrasNecessidadesSociais" TEXT,
ADD COLUMN     "outrosDesafiosOrdenamento" TEXT,
ADD COLUMN     "outrosSetoresEconomicos" TEXT,
ADD COLUMN     "parceriasPrioritarias" JSONB,
ADD COLUMN     "prioridadesEstrategicas" JSONB,
ADD COLUMN     "projetosEstruturantes" JSONB,
ADD COLUMN     "projetosInfraestruturas" TEXT,
ADD COLUMN     "recomendacoes" TEXT,
ADD COLUMN     "setoresEconomicos" JSONB,
ADD COLUMN     "solucoesTecnologicas" TEXT,
ALTER COLUMN "responsavel" DROP NOT NULL;

-- DropTable
DROP TABLE "FormularioConfig";

-- DropTable
DROP TABLE "FormularioVersao";

-- DropTable
DROP TABLE "OpcaoPergunta";

-- DropTable
DROP TABLE "PerguntaFormulario";

-- DropTable
DROP TABLE "RespostaFormulario";

-- DropTable
DROP TABLE "RespostaPergunta";

-- DropEnum
DROP TYPE "EstadoFormulario";

-- DropEnum
DROP TYPE "EstadoVersao";

-- DropEnum
DROP TYPE "TipoCampo";

-- CreateIndex
CREATE INDEX "Formulario_createdAt_idx" ON "Formulario"("createdAt");

-- CreateIndex
CREATE INDEX "Formulario_nome_idx" ON "Formulario"("nome");

-- CreateIndex
CREATE INDEX "Visita_createdAt_idx" ON "Visita"("createdAt");
