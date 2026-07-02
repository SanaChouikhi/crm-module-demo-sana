'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ApiError,
  creerOpportunite,
  listerClients,
  modifierOpportunite,
  OpportuniteInput,
} from '@/lib/api';
import { ETAPES, Client, nomClient, Opportunite } from '@/lib/types';

interface Props {
  opportuniteExistante?: Opportunite;
}

const vide: OpportuniteInput = {
  titre: '',
  montant: 0,
  dateSignaturePrevue: '',
  etape: 'PROSPECTION',
  clientId: '',
};

export default function FormulaireOpportunite({ opportuniteExistante }: Props) {
  const router = useRouter();
  const estEdition = Boolean(opportuniteExistante);

  const [clients, setClients] = useState<Client[]>([]);
  const [form, setForm] = useState<OpportuniteInput>(
    opportuniteExistante
      ? {
          titre: opportuniteExistante.titre,
          montant: Number(opportuniteExistante.montant),
          dateSignaturePrevue: opportuniteExistante.dateSignaturePrevue.slice(0, 10),
          etape: opportuniteExistante.etape,
          clientId: opportuniteExistante.clientId,
        }
      : vide,
  );
  const [erreurs, setErreurs] = useState<string[]>([]);
  const [envoi, setEnvoi] = useState(false);
  const [chargementClients, setChargementClients] = useState(true);

  useEffect(() => {
    listerClients()
      .then(setClients)
      .catch(() => setErreurs((e) => [...e, 'Impossible de charger la liste des clients.']))
      .finally(() => setChargementClients(false));
  }, []);

  function validate(): string[] {
    const errs: string[] = [];
    if (!form.titre.trim()) errs.push('Le titre est requis.');
    if (!form.montant || form.montant <= 0) errs.push('Le montant doit être positif.');
    if (!form.dateSignaturePrevue) errs.push('La date de signature prévue est requise.');
    if (!form.clientId) errs.push('Un client doit être sélectionné.');
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    setErreurs(errs);
    if (errs.length > 0) return;

    setEnvoi(true);
    try {
      if (estEdition && opportuniteExistante) {
        await modifierOpportunite(opportuniteExistante.id, form);
        router.push(`/opportunites/${opportuniteExistante.id}`);
      } else {
        const nouvelle = await creerOpportunite(form);
        router.push(`/opportunites/${nouvelle.id}`);
      }
    } catch (err) {
      setErreurs([err instanceof ApiError ? err.message : 'Une erreur est survenue.']);
      setEnvoi(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
      {erreurs.length > 0 && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          <ul className="list-inside list-disc">
            {erreurs.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Titre</label>
        <input
          type="text"
          value={form.titre}
          onChange={(e) => setForm({ ...form, titre: e.target.value })}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          placeholder="Ex. Refonte site e-commerce"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Montant (CAD)</label>
          <input
            type="number"
            step="0.01"
            value={form.montant || ''}
            onChange={(e) => setForm({ ...form, montant: parseFloat(e.target.value) || 0 })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Date de signature prévue</label>
          <input
            type="date"
            value={form.dateSignaturePrevue}
            onChange={(e) => setForm({ ...form, dateSignaturePrevue: e.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Étape</label>
          <select
            value={form.etape}
            onChange={(e) => setForm({ ...form, etape: e.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            {ETAPES.map((e) => <option key={e.value} value={e.value}>{e.label}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Client</label>
          <select
            value={form.clientId}
            onChange={(e) => setForm({ ...form, clientId: e.target.value })}
            disabled={chargementClients}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">{chargementClients ? 'Chargement…' : 'Sélectionner un client'}</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{nomClient(c)}</option>)}
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="submit"
          disabled={envoi}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {envoi ? 'Enregistrement…' : estEdition ? 'Enregistrer les modifications' : "Créer l'opportunité"}
        </button>
      </div>
    </form>
  );
}
