-- AlterTable
ALTER TABLE "Formulario" ADD COLUMN     "assinaturaConsultor" TEXT,
ADD COLUMN     "assinaturaResponsavel" TEXT,
ADD COLUMN     "cargoConsultor" TEXT,
ADD COLUMN     "dataPreenchimento" TIMESTAMP(3),
ADD COLUMN     "dataValidacaoConsultor" TIMESTAMP(3),
ADD COLUMN     "funcao" TEXT,
ADD COLUMN     "nomeConsultor" TEXT,
ADD COLUMN     "respostas" JSONB;

-- CreateIndex
CREATE INDEX "Formulario_instituicao_idx" ON "Formulario"("instituicao");
