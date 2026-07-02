'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ApiError, obtenirRecapPipeline } from '@/lib/api';
import { ETAPES, RecapPipeline } from '@/lib/types';

export default function AccueilPage() {
  const [recap, setRecap] = useState<RecapPipeline | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    obtenirRecapPipeline()
      .then(setRecap)
      .catch((e) => setErreur(e instanceof ApiError ? e.message : 'Impossible de charger le récap.'))
      .finally(() => setChargement(false));
  }, []);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Récap du pipeline</h1>
        <Link href="/opportunites" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
          Voir les opportunités →
        </Link>
      </div>

      {chargement ? (
        <p className="text-slate-500">Chargement du récap…</p>
      ) : erreur || !recap ? (
        <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{erreur}</p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-xs uppercase text-slate-400">Valeur totale</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {recap.valeurTotalePipeline.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-xs uppercase text-slate-400">Opportunités</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">{recap.nombreOpportunites}</p>
            </div>
            <div className="rounded-lg border border-red-200 bg-red-50 p-5">
              <p className="text-xs uppercase text-red-500">À problème</p>
              <p className="mt-1 text-2xl font-semibold text-red-700">{recap.nombreAProbleme}</p>
            </div>
          </div>

          <h2 className="mb-3 mt-8 text-lg font-semibold text-slate-900">Répartition par étape</h2>
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr>
                  <th className="px-4 py-3">Étape</th>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Valeur</th>
                </tr>
              </thead>
              <tbody>
                {recap.repartitionParEtape.map((r) => (
                  <tr key={r.etape} className="border-t border-slate-100">
                    <td className="px-4 py-3">{ETAPES.find((e) => e.value === r.etape)?.label ?? r.etape}</td>
                    <td className="px-4 py-3">{r.nombre}</td>
                    <td className="px-4 py-3">
                      {r.valeurTotale.toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </main>
  );
}
