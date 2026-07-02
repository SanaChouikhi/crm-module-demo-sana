import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { PipelineStage } from '@prisma/client';
import { OpportunitesService } from './opportunites.service';
import { PrismaService } from '../prisma/prisma.service';

function joursAvant(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function joursApres(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

const clientMock = {
  id: 'client-1',
  type: 'ENTREPRISE',
  raisonSociale: 'Acme Inc.',
};

const prismaMock = {
  opportunite: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
    groupBy: jest.fn(),
  },
  $transaction: jest.fn(),
};

describe('OpportunitesService', () => {
  let service: OpportunitesService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OpportunitesService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<OpportunitesService>(OpportunitesService);
  });

  describe('Règle métier "à problème" (findOne)', () => {
    it('marque une opportunité en retard, étape ouverte, comme "à problème"', async () => {
      prismaMock.opportunite.findUnique.mockResolvedValue({
        id: 'opp-1',
        etape: PipelineStage.NEGOCIATION,
        dateSignaturePrevue: joursAvant(5),
        derniereActivite: joursAvant(1),
        client: clientMock,
      });

      const result = await service.findOne('opp-1');

      expect(result.flags.enRetard).toBe(true);
      expect(result.flags.stagnante).toBe(false);
      expect(result.flags.aProbleme).toBe(true);
    });

    it('marque une opportunité stagnante (>14 jours sans activité) comme "à problème"', async () => {
      prismaMock.opportunite.findUnique.mockResolvedValue({
        id: 'opp-2',
        etape: PipelineStage.PROPOSITION,
        dateSignaturePrevue: joursApres(10),
        derniereActivite: joursAvant(20),
        client: clientMock,
      });

      const result = await service.findOne('opp-2');

      expect(result.flags.enRetard).toBe(false);
      expect(result.flags.stagnante).toBe(true);
      expect(result.flags.aProbleme).toBe(true);
    });

    it('ne marque PAS "à problème" une opportunité ouverte, à jour et dans les temps', async () => {
      prismaMock.opportunite.findUnique.mockResolvedValue({
        id: 'opp-3',
        etape: PipelineStage.QUALIFICATION,
        dateSignaturePrevue: joursApres(10),
        derniereActivite: joursAvant(1),
        client: clientMock,
      });

      const result = await service.findOne('opp-3');

      expect(result.flags.aProbleme).toBe(false);
    });

    it('ne marque JAMAIS "à problème" une opportunité GAGNEE, même en retard et stagnante', async () => {
      prismaMock.opportunite.findUnique.mockResolvedValue({
        id: 'opp-4',
        etape: PipelineStage.GAGNEE,
        dateSignaturePrevue: joursAvant(30),
        derniereActivite: joursAvant(30),
        client: clientMock,
      });

      const result = await service.findOne('opp-4');

      expect(result.flags.enRetard).toBe(false);
      expect(result.flags.stagnante).toBe(false);
      expect(result.flags.aProbleme).toBe(false);
    });

    it('ne marque JAMAIS "à problème" une opportunité PERDUE', async () => {
      prismaMock.opportunite.findUnique.mockResolvedValue({
        id: 'opp-5',
        etape: PipelineStage.PERDUE,
        dateSignaturePrevue: joursAvant(30),
        derniereActivite: joursAvant(30),
        client: clientMock,
      });

      const result = await service.findOne('opp-5');

      expect(result.flags.aProbleme).toBe(false);
    });
  });

  describe('findOne - gestion des erreurs', () => {
    it("lève une NotFoundException si l'opportunité n'existe pas", async () => {
      prismaMock.opportunite.findUnique.mockResolvedValue(null);

      await expect(service.findOne('inexistant')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('supprime une opportunité existante', async () => {
      prismaMock.opportunite.findUnique.mockResolvedValue({
        id: 'opp-1',
        etape: PipelineStage.PROSPECTION,
        dateSignaturePrevue: joursApres(5),
        derniereActivite: new Date(),
        client: clientMock,
      });
      prismaMock.opportunite.delete.mockResolvedValue({});

      const result = await service.remove('opp-1');

      expect(prismaMock.opportunite.delete).toHaveBeenCalledWith({
        where: { id: 'opp-1' },
      });
      expect(result).toEqual({ message: 'Opportunité supprimée' });
    });

    it('lève une NotFoundException si on supprime une opportunité inexistante', async () => {
      prismaMock.opportunite.findUnique.mockResolvedValue(null);

      await expect(service.remove('inexistant')).rejects.toThrow(
        NotFoundException,
      );
      expect(prismaMock.opportunite.delete).not.toHaveBeenCalled();
    });
  });

  describe('recapPipeline', () => {
    it('calcule correctement la valeur totale et le nombre par étape', async () => {
      prismaMock.opportunite.groupBy.mockResolvedValue([
        { etape: PipelineStage.PROPOSITION, _sum: { montant: 25000 }, _count: { _all: 1 } },
        { etape: PipelineStage.GAGNEE, _sum: { montant: 8000 }, _count: { _all: 1 } },
      ]);
      prismaMock.opportunite.count.mockResolvedValue(1);

      const result = await service.recapPipeline();

      expect(result.valeurTotalePipeline).toBe(33000);
      expect(result.nombreOpportunites).toBe(2);
      expect(result.nombreAProbleme).toBe(1);
      expect(result.repartitionParEtape).toHaveLength(2);
      
    });
  });
});