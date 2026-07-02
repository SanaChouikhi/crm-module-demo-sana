import { ETAPES, Opportunite, PipelineStage } from '@/lib/types';

const COULEURS_ETAPE: Record<PipelineStage, string> = {
  PROSPECTION: 'bg-slate-100 text-slate-700',
  QUALIFICATION: 'bg-blue-100 text-blue-700',
  PROPOSITION: 'bg-amber-100 text-amber-700',
  NEGOCIATION: 'bg-purple-100 text-purple-700',
  GAGNEE: 'bg-emerald-100 text-emerald-700',
  PERDUE: 'bg-red-100 text-red-700',
};

export function BadgeEtape({ etape }: { etape: PipelineStage }) {
  const label = ETAPES.find((e) => e.value === etape)?.label ?? etape;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${COULEURS_ETAPE[etape]}`}
    >
      {label}
    </span>
  );
}

export function BadgeProbleme({ flags }: { flags: Opportunite['flags'] }) {
  if (!flags.aProbleme) return null;

  const label = flags.enRetard && flags.stagnante
    ? 'En retard · Stagnante'
    : flags.enRetard
      ? 'En retard'
      : 'Stagnante';

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/20">
      ⚠ {label}
    </span>
  );
}
