-- CreateEnum
CREATE TYPE "ClientType" AS ENUM ('ENTREPRISE', 'PARTICULIER');

-- CreateEnum
CREATE TYPE "PipelineStage" AS ENUM ('PROSPECTION', 'QUALIFICATION', 'PROPOSITION', 'NEGOCIATION', 'GAGNEE', 'PERDUE');

-- CreateTable
CREATE TABLE "Client" (
    "id" TEXT NOT NULL,
    "type" "ClientType" NOT NULL,
    "email" TEXT,
    "telephone" TEXT,
    "adresse" TEXT,
    "raisonSociale" TEXT,
    "siret" TEXT,
    "secteur" TEXT,
    "prenom" TEXT,
    "nom" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Client_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Opportunite" (
    "id" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "montant" DECIMAL(12,2) NOT NULL,
    "dateSignaturePrevue" TIMESTAMP(3) NOT NULL,
    "etape" "PipelineStage" NOT NULL DEFAULT 'PROSPECTION',
    "clientId" TEXT NOT NULL,
    "derniereActivite" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Opportunite_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Client_type_idx" ON "Client"("type");

-- CreateIndex
CREATE INDEX "Opportunite_etape_idx" ON "Opportunite"("etape");

-- CreateIndex
CREATE INDEX "Opportunite_clientId_idx" ON "Opportunite"("clientId");

-- CreateIndex
CREATE INDEX "Opportunite_dateSignaturePrevue_idx" ON "Opportunite"("dateSignaturePrevue");

-- AddForeignKey
ALTER TABLE "Opportunite" ADD CONSTRAINT "Opportunite_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("id") ON DELETE CASCADE ON UPDATE CASCADE;
