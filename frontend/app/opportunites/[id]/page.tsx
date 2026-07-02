'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ApiError, obtenirOpportunite, supprimerOpportunite } from '@/lib/api';
import { nomClient, Opportunite } from '@/lib/types';
import { BadgeEtape, BadgeProbleme } from '@/components/Badges';

export default function DetailOpportunitePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [opp, setOpp] = useState<Opportunite | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [suppression, setSuppression] = useState(false);

  useEffect(() => {
    obtenirOpportunite(id)
      .then(setOpp)
      .catch((e) =>
        setErreur(e instanceof ApiError ? e.message : 'Impossible de charger cette opportunité.'),
      )
      .finally(() => setChargement(false));
  }, [id]);

  async function handleSupprimer() {
    if (!confirm('Supprimer définitivement cette opportunité ?')) return;
    setSuppression(true);
    try {
      await supprimerOpportunite(id);
      router.push('/opportunites');
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Échec de la suppression.');
      setSuppression(false);
    }
  }

  if (chargement) {
    return <main className="mx-auto max-w-3xl p-6 text-slate-500">Chargement…</main>;
  }

  if (erreur || !opp) {
    return (
      <main className="mx-auto max-w-3xl p-6">
        <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {erreur ?? 'Opportunité introuvable.'}
        </p>
        <Link href="/opportunites" className="mt-4 inline-block text-sm text-slate-600 hover:underline">
          ← Retour à la liste
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/opportunites" className="text-sm text-slate-500 hover:underline">
        ← Retour à la liste
      </Link>

      <div className="mt-3 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{opp.titre}</h1>
          <div className="mt-2 flex gap-2">
            <BadgeEtape etape={opp.etape} />
            <BadgeProbleme flags={opp.flags} />
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/opportunites/${opp.id}/editer`}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
          >
            Modifier
          </Link>
          <button
            onClick={handleSupprimer}
            disabled={suppression}
            className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
          >
            {suppression ? 'Suppression…' : 'Supprimer'}
          </button>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 rounded-lg border border-slate-200 bg-white p-5">
        <div>
          <dt className="text-xs uppercase text-slate-400">Montant</dt>
          <dd className="text-lg font-medium text-slate-900">
            {Number(opp.montant).toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase text-slate-400">Signature prévue</dt>
          <dd className="text-lg font-medium text-slate-900">
            {new Date(opp.dateSignaturePrevue).toLocaleDateString('fr-CA')}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase text-slate-400">Dernière activité</dt>
          <dd className="text-slate-700">{new Date(opp.derniereActivite).toLocaleDateString('fr-CA')}</dd>
        </div>
      </dl>

      <h2 className="mt-8 text-lg font-semibold text-slate-900">Client</h2>
      <dl className="mt-3 grid grid-cols-2 gap-4 rounded-lg border border-slate-200 bg-white p-5">
        <div>
          <dt className="text-xs uppercase text-slate-400">Nom</dt>
          <dd className="text-slate-900">{nomClient(opp.client)}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase text-slate-400">Type</dt>
          <dd className="text-slate-900">{opp.client.type === 'ENTREPRISE' ? 'Entreprise' : 'Particulier'}</dd>
        </div>
        {opp.client.email && (
          <div>
            <dt className="text-xs uppercase text-slate-400">Email</dt>
            <dd className="text-slate-900">{opp.client.email}</dd>
          </div>
        )}
        {opp.client.telephone && (
          <div>
            <dt className="text-xs uppercase text-slate-400">Téléphone</dt>
            <dd className="text-slate-900">{opp.client.telephone}</dd>
          </div>
        )}
      </dl>
    </main>
  );
}
