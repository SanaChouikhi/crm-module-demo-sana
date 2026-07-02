'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ApiError, listerOpportunites } from '@/lib/api';
import { ETAPES, Opportunite } from '@/lib/types';
import { BadgeEtape, BadgeProbleme } from '@/components/Badges';

export default function ListeOpportunitesPage() {
  const [donnees, setDonnees] = useState<Opportunite[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [etape, setEtape] = useState('');
  const [typeClient, setTypeClient] = useState('');
  const [aProbleme, setAProbleme] = useState(false);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  const charger = useCallback(async () => {
    setChargement(true);
    setErreur(null);
    try {
      const res = await listerOpportunites({
        etape: etape || undefined,
        typeClient: typeClient || undefined,
        aProbleme: aProbleme || undefined,
        page,
        pageSize: 10,
      });
      setDonnees(res.data);
      setTotal(res.meta.total);
      setTotalPages(res.meta.totalPages);
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : 'Impossible de charger les opportunités.');
    } finally {
      setChargement(false);
    }
  }, [etape, typeClient, aProbleme, page]);

  useEffect(() => {
    charger();
  }, [charger]);

  return (
    <main className="mx-auto max-w-6xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Opportunités</h1>
        <Link
          href="/opportunites/nouvelle"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          + Nouvelle opportunité
        </Link>
      </div>

      {/* Filtres */}
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <select
          value={etape}
          onChange={(e) => { setPage(1); setEtape(e.target.value); }}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
        >
          <option value="">Toutes les étapes</option>
          {ETAPES.map((e) => (
            <option key={e.value} value={e.value}>{e.label}</option>
          ))}
        </select>

        <select
          value={typeClient}
          onChange={(e) => { setPage(1); setTypeClient(e.target.value); }}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm"
        >
          <option value="">Tous les clients</option>
          <option value="ENTREPRISE">Entreprises</option>
          <option value="PARTICULIER">Particuliers</option>
        </select>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={aProbleme}
            onChange={(e) => { setPage(1); setAProbleme(e.target.checked); }}
          />
          À problème uniquement
        </label>

        {erreur && <span className="text-sm text-red-600">{erreur}</span>}
      </div>

      {/* Contenu */}
      {chargement ? (
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center text-slate-500">
          Chargement des opportunités…
        </div>
      ) : erreur ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-10 text-center text-red-700">
          {erreur}
        </div>
      ) : donnees.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center text-slate-500">
          Aucune opportunité ne correspond à ces filtres.
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr>
                  <th className="px-4 py-3">Titre</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Montant</th>
                  <th className="px-4 py-3">Signature prévue</th>
                  <th className="px-4 py-3">Étape</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {donnees.map((o) => (
                  <tr
                    key={o.id}
                    className={`border-t border-slate-100 hover:bg-slate-50 ${o.flags.aProbleme ? 'bg-red-50/40' : ''}`}
                  >
                    <td className="px-4 py-3">
                      <Link href={`/opportunites/${o.id}`} className="font-medium text-slate-900 hover:underline">
                        {o.titre}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {o.client.type === 'ENTREPRISE' ? o.client.raisonSociale : `${o.client.prenom} ${o.client.nom}`}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {Number(o.montant).toLocaleString('fr-CA', { style: 'currency', currency: 'CAD' })}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {new Date(o.dateSignaturePrevue).toLocaleDateString('fr-CA')}
                    </td>
                    <td className="px-4 py-3"><BadgeEtape etape={o.etape} /></td>
                    <td className="px-4 py-3"><BadgeProbleme flags={o.flags} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
            <span>{total} opportunité(s) au total</span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-md border border-slate-300 px-3 py-1 disabled:opacity-40"
              >
                Précédent
              </button>
              <span>Page {page} / {totalPages || 1}</span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-md border border-slate-300 px-3 py-1 disabled:opacity-40"
              >
                Suivant
              </button>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
