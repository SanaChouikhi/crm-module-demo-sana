import {
  Client,
  Opportunite,
  Paginated,
  RecapPipeline,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export class ApiError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    cache: 'no-store',
  });

  if (!res.ok) {
    let message = `Erreur ${res.status}`;
    try {
      const body = await res.json();
      message = Array.isArray(body.message)
        ? body.message.join(', ')
        : body.message ?? message;
    } catch {
      // corps non-JSON, on garde le message par défaut
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export interface FiltresOpportunites {
  etape?: string;
  typeClient?: string;
  aProbleme?: boolean;
  page?: number;
  pageSize?: number;
}

export function listerOpportunites(filtres: FiltresOpportunites = {}) {
  const params = new URLSearchParams();
  Object.entries(filtres).forEach(([k, v]) => {
    if (v !== undefined && v !== '') params.set(k, String(v));
  });
  return request<Paginated<Opportunite>>(`/opportunites?${params.toString()}`);
}

export function obtenirOpportunite(id: string) {
  return request<Opportunite>(`/opportunites/${id}`);
}

export interface OpportuniteInput {
  titre: string;
  montant: number;
  dateSignaturePrevue: string;
  etape: string;
  clientId: string;
}

export function creerOpportunite(data: OpportuniteInput) {
  return request<Opportunite>('/opportunites', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function modifierOpportunite(id: string, data: Partial<OpportuniteInput>) {
  return request<Opportunite>(`/opportunites/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export function supprimerOpportunite(id: string) {
  return request<void>(`/opportunites/${id}`, { method: 'DELETE' });
}

export function obtenirRecapPipeline() {
  return request<RecapPipeline>('/opportunites/pipeline/recap');
}

export function listerClients() {
  return request<Client[]>('/clients');
}
