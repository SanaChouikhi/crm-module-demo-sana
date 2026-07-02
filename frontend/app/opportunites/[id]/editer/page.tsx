'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ApiError, obtenirOpportunite } from '@/lib/api';
import { Opportunite } from '@/lib/types';
import FormulaireOpportunite from '@/components/FormulaireOpportunite';

export default function EditerOpportunitePage() {
  const { id } = useParams<{ id: string }>();
  const [opp, setOpp] = useState<Opportunite | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    obtenirOpportunite(id)
      .then(setOpp)
      .catch((e) => setErreur(e instanceof ApiError ? e.message : 'Erreur de chargement.'))
      .finally(() => setChargement(false));
  }, [id]);

  if (chargement) return <main className="mx-auto max-w-2xl p-6 text-slate-500">Chargement…</main>;
  if (erreur || !opp) return <main className="mx-auto max-w-2xl p-6 text-red-700">{erreur}</main>;

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-6 text-2xl font-semibold text-slate-900">Modifier l'opportunité</h1>
      <FormulaireOpportunite opportuniteExistante={opp} />
    </main>
  );
}
