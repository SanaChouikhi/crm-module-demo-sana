import { PipelineStage } from '@prisma/client';

// Règle métier (documentée dans DECISIONS.md) :
// - "En retard" : date de signature prévue dépassée, opportunité toujours ouverte.
// - "Stagnante" : aucune activité depuis STAGNATION_THRESHOLD_DAYS, opportunité toujours ouverte.
export const STAGNATION_THRESHOLD_DAYS = 14;

export const OPEN_STAGES: PipelineStage[] = [
  PipelineStage.PROSPECTION,
  PipelineStage.QUALIFICATION,
  PipelineStage.PROPOSITION,
  PipelineStage.NEGOCIATION,
];
