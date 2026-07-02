# CRM — Module de suivi commercial

Module de suivi des clients et opportunités commerciales pour une équipe interne.
Voir [DECISIONS.md](./DECISIONS.md) pour le détail des choix et hypothèses métier.

## Stack

- **Backend** : NestJS, Prisma, PostgreSQL, TypeScript
- **Frontend** : Next.js (App Router), React, TypeScript, Tailwind CSS

## Lancement local (< 5 minutes)

### Prérequis

- Node.js ≥ 18
- PostgreSQL en local (ou via Docker, voir plus bas)

### 1. Base de données

Option rapide avec Docker :

```bash
docker run --name crm-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=crm_db -p 5432:5432 -d postgres:16
```

Ou utilisez un PostgreSQL local existant et adaptez `DATABASE_URL` à l'étape suivante.

### 2. Backend

```bash
cd backend
cp .env.example .env        # ajustez DATABASE_URL si besoin
npm install
npx prisma migrate dev --name init
npx prisma db seed          # données de démonstration (2 clients, 4 opportunités)
npm run start:dev
```

L'API démarre sur **http://localhost:3001**.

### 3. Frontend

Dans un second terminal :

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

L'app démarre sur **http://localhost:3000**.

## Structure du projet

```
crm-module-demo/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # modèles Client, Opportunite
│   │   └── seed.ts             # données de démo
│   └── src/
│       ├── clients/            # module Clients (lecture + création)
│       ├── opportunities/      # module Opportunités (CRUD, filtres, pagination, récap)
│       ├── common/filters/     # gestion d'erreurs centralisée
│       └── prisma/             # service Prisma partagé
├── frontend/
│   ├── app/
│   │   ├── page.tsx                        # récap pipeline
│   │   └── opportunites/
│   │       ├── page.tsx                    # liste + filtres
│   │       ├── nouvelle/page.tsx           # création
│   │       └── [id]/
│   │           ├── page.tsx                # détail
│   │           └── editer/page.tsx         # édition
│   ├── components/                         # Badges, formulaire réutilisable
│   └── lib/                                # client API, types
└── DECISIONS.md
```
## Tests

\`\`\`bash
cd backend
npm run test
\`\`\`

9 tests unitaires couvrent la règle métier "à problème" (en retard / stagnante) et le CRUD de base.

## Endpoints principaux

| Méthode | Route | Description |
|---|---|---|
| GET | `/opportunites` | Liste paginée, filtrable par `etape`, `typeClient`, `aProbleme` |
| GET | `/opportunites/:id` | Détail d'une opportunité |
| POST | `/opportunites` | Création |
| PATCH | `/opportunites/:id` | Modification |
| DELETE | `/opportunites/:id` | Suppression |
| GET | `/opportunites/pipeline/recap` | Récap chiffré du pipeline |
| GET | `/clients` | Liste des clients |
| POST | `/clients` | Création d'un client |

