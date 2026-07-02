import { PrismaClient, ClientType, PipelineStage } from '@prisma/client';

const prisma = new PrismaClient();

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function daysFromNow(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

async function main() {
  await prisma.opportunite.deleteMany();
  await prisma.client.deleteMany();

  const entreprise = await prisma.client.create({
    data: {
      type: ClientType.ENTREPRISE,
      raisonSociale: 'Acme Solutions Inc.',
      siret: '12345678900011',
      secteur: 'Technologie',
      email: 'contact@acme-solutions.com',
      telephone: '514-555-0101',
    },
  });

  const particulier = await prisma.client.create({
    data: {
      type: ClientType.PARTICULIER,
      prenom: 'Julie',
      nom: 'Tremblay',
      email: 'julie.tremblay@example.com',
      telephone: '514-555-0202',
    },
  });

  await prisma.opportunite.createMany({
    data: [
      {
        titre: 'Refonte site e-commerce',
        montant: 25000,
        dateSignaturePrevue: daysFromNow(10),
        etape: PipelineStage.PROPOSITION,
        clientId: entreprise.id,
        derniereActivite: daysAgo(2),
      },
      {
        titre: 'Contrat de maintenance annuel',
        montant: 12000,
        dateSignaturePrevue: daysAgo(5), // en retard
        etape: PipelineStage.NEGOCIATION,
        clientId: entreprise.id,
        derniereActivite: daysAgo(20), // stagnante
      },
      {
        titre: "Installation domotique",
        montant: 4500,
        dateSignaturePrevue: daysFromNow(3),
        etape: PipelineStage.QUALIFICATION,
        clientId: particulier.id,
        derniereActivite: daysAgo(1),
      },
      {
        titre: 'Audit sécurité réseau',
        montant: 8000,
        dateSignaturePrevue: daysAgo(1),
        etape: PipelineStage.GAGNEE,
        clientId: entreprise.id,
        derniereActivite: daysAgo(1),
      },
    ],
  });

  console.log('Seed terminé.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
