/*
  Warnings:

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
ALTER TABLE "RespostaFormulario" DROP CONSTRAINT "RespostaFormulario_versaoId_fkey";

-- DropForeignKey
ALTER TABLE "RespostaPergunta" DROP CONSTRAINT "RespostaPergunta_perguntaId_fkey";

-- DropForeignKey
ALTER TABLE "RespostaPergunta" DROP CONSTRAINT "RespostaPergunta_respostaId_fkey";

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
