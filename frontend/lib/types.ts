export type ClientType = 'ENTREPRISE' | 'PARTICULIER';

export type PipelineStage =
  | 'PROSPECTION'
  | 'QUALIFICATION'
  | 'PROPOSITION'
  | 'NEGOCIATION'
  | 'GAGNEE'
  | 'PERDUE';

export const ETAPES: { value: PipelineStage; label: string }[] = [
  { value: 'PROSPECTION', label: 'Prospection' },
  { value: 'QUALIFICATION', label: 'Qualification' },
  { value: 'PROPOSITION', label: 'Proposition' },
  { value: 'NEGOCIATION', label: 'Négociation' },
  { value: 'GAGNEE', label: 'Gagnée' },
  { value: 'PERDUE', label: 'Perdue' },
];

export interface Client {
  id: string;
  type: ClientType;
  email?: string | null;
  telephone?: string | null;
  adresse?: string | null;
  raisonSociale?: string | null;
  siret?: string | null;
  secteur?: string | null;
  prenom?: string | null;
  nom?: string | null;
}

export interface Opportunite {
  id: string;
  titre: string;
  montant: string; // Decimal sérialisé en string par Prisma/JSON
  dateSignaturePrevue: string;
  etape: PipelineStage;
  clientId: string;
  client: Client;
  derniereActivite: string;
  createdAt: string;
  updatedAt: string;
  flags: {
    enRetard: boolean;
    stagnante: boolean;
    aProbleme: boolean;
  };
}

export interface Paginated<T> {
  data: T[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface RecapPipeline {
  valeurTotalePipeline: number;
  nombreOpportunites: number;
  nombreAProbleme: number;
  repartitionParEtape: {
    etape: PipelineStage;
    nombre: number;
    valeurTotale: number;
  }[];
}

export function nomClient(client: Client): string {
  return client.type === 'ENTREPRISE'
    ? client.raisonSociale ?? 'Entreprise sans nom'
    : `${client.prenom ?? ''} ${client.nom ?? ''}`.trim() || 'Particulier sans nom';
}
