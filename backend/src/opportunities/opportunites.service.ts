import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, PipelineStage } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOpportuniteDto } from './dto/create-opportunite.dto';
import { UpdateOpportuniteDto } from './dto/update-opportunite.dto';
import { QueryOpportuniteDto } from './dto/query-opportunite.dto';
import { OPEN_STAGES, STAGNATION_THRESHOLD_DAYS } from './opportunites.constants';

@Injectable()
export class OpportunitesService {
  constructor(private readonly prisma: PrismaService) {}

  private stagnationDate(): Date {
    const d = new Date();
    d.setDate(d.getDate() - STAGNATION_THRESHOLD_DAYS);
    return d;
  }

  private aProblemeWhere(): Prisma.OpportuniteWhereInput {
    return {
      etape: { in: OPEN_STAGES },
      OR: [
        { dateSignaturePrevue: { lt: new Date() } },
        { derniereActivite: { lt: this.stagnationDate() } },
      ],
    };
  }

  async create(dto: CreateOpportuniteDto) {
    return this.prisma.opportunite.create({
      data: {
        titre: dto.titre,
        montant: dto.montant,
        dateSignaturePrevue: new Date(dto.dateSignaturePrevue),
        etape: dto.etape,
        clientId: dto.clientId,
      },
      include: { client: true },
    });
  }

  async findAll(query: QueryOpportuniteDto) {
    const { etape, typeClient, aProbleme, page, pageSize } = query;

    const where: Prisma.OpportuniteWhereInput = {
      ...(etape ? { etape } : {}),
      ...(typeClient ? { client: { type: typeClient } } : {}),
      ...(aProbleme ? this.aProblemeWhere() : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.opportunite.findMany({
        where,
        include: { client: true },
        orderBy: { dateSignaturePrevue: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.opportunite.count({ where }),
    ]);

    return {
      data: items.map((o) => this.enrichirAvecFlags(o)),
      meta: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async findOne(id: string) {
    const opp = await this.prisma.opportunite.findUnique({
      where: { id },
      include: { client: true },
    });
    if (!opp) {
      throw new NotFoundException(`Opportunité ${id} introuvable`);
    }
    return this.enrichirAvecFlags(opp);
  }

  async update(id: string, dto: UpdateOpportuniteDto) {
    await this.findOne(id);
    return this.prisma.opportunite.update({
      where: { id },
      data: {
        ...dto,
        dateSignaturePrevue: dto.dateSignaturePrevue
          ? new Date(dto.dateSignaturePrevue)
          : undefined,
        derniereActivite: new Date(),
      },
      include: { client: true },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.opportunite.delete({ where: { id } });
    return { message: 'Opportunité supprimée' };
  }

  async recapPipeline() {
    const parEtape = await this.prisma.opportunite.groupBy({
      by: ['etape'],
      _sum: { montant: true },
      _count: { _all: true },
    });

    const valeurTotale = parEtape.reduce(
      (sum, e) => sum + Number(e._sum.montant ?? 0),
      0,
    );

    const nbAProbleme = await this.prisma.opportunite.count({
      where: this.aProblemeWhere(),
    });

    return {
      valeurTotalePipeline: valeurTotale,
      nombreOpportunites: parEtape.reduce((s, e) => s + e._count._all, 0),
      nombreAProbleme: nbAProbleme,
      repartitionParEtape: parEtape.map((e) => ({
        etape: e.etape,
        nombre: e._count._all,
        valeurTotale: Number(e._sum.montant ?? 0),
      })),
    };
  }

  private enrichirAvecFlags<T extends { dateSignaturePrevue: Date; derniereActivite: Date; etape: PipelineStage }>(opp: T) {
    const enRetard = OPEN_STAGES.includes(opp.etape) && opp.dateSignaturePrevue.getTime() < Date.now();
    const stagnante = OPEN_STAGES.includes(opp.etape) && opp.derniereActivite.getTime() < this.stagnationDate().getTime();
    return { ...opp, flags: { enRetard, stagnante, aProbleme: enRetard || stagnante } };
  }
}
