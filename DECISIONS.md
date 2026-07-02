# DECISIONS.md

Ce document explicite les zones grises tranchées pendant ce test, avec leur justification.

## 1. Champs entreprise vs particulier

Un seul modèle `Client` avec un champ `type` (`ENTREPRISE` / `PARTICULIER`) plutôt que deux tables
séparées ou une hiérarchie d'héritage.

- **Champs communs** : email, téléphone, adresse.
- **Champs entreprise** : raisonSociale, siret, secteur.
- **Champs particulier** : prenom, nom.

**Justification** : une opportunité pointe toujours vers "un client", peu importe son type — modéliser
deux tables aurait obligé une clé étrangère polymorphe côté `Opportunite` (complexité inutile pour
le périmètre demandé). Le compromis (colonnes nullables selon le type) est documenté et validé côté
API via `ValidateIf` dans le DTO, pour éviter qu'une entreprise soit créée sans raison sociale par
exemple.

**Limite assumée** : si le modèle de données devait grossir significativement (facturation, contacts
multiples par entreprise, etc.), une vraie séparation en tables `Entreprise` / `Particulier` avec table
`Client` commune deviendrait préférable.

## 2. Qu'est-ce qu'une opportunité "à problème" ?

Deux règles indépendantes, combinées en un flag `aProbleme` :

- **En retard** : `dateSignaturePrevue` est dans le passé ET l'opportunité est toujours dans une étape
  ouverte (`PROSPECTION`, `QUALIFICATION`, `PROPOSITION`, `NEGOCIATION`).
- **Stagnante** : aucune mise à jour (`derniereActivite`) depuis **14 jours**, ET toujours ouverte.

**Justification du seuil de 14 jours** : arbitraire mais raisonnable pour un cycle de vente B2B/B2C
courant — documenté comme constante (`STAGNATION_THRESHOLD_DAYS`) facilement ajustable. Une
opportunité `GAGNEE` ou `PERDUE` n'est jamais "à problème", peu importe ses dates : le problème
concerne le suivi d'un dossier encore actif, pas l'historique.

`derniereActivite` est mise à jour automatiquement à chaque `PATCH` de l'opportunité — hypothèse
simplificatrice pour ce test (en production, on distinguerait plutôt les vraies activités commerciales
— appel, email, relance — d'une simple correction de champ).

## 3. Indicateur de pipeline

Le endpoint `/opportunites/pipeline/recap` retourne :

- **Valeur totale du pipeline** (somme des montants, toutes étapes confondues) — indicateur le plus
  demandé en pratique par une équipe commerciale.
- **Répartition par étape** (nombre + valeur par étape) — permet de visualiser où se trouve la friction
  dans le tunnel de vente.
- **Nombre d'opportunités "à problème"** — lien direct avec la règle définie au point 2, pour donner
  une alerte actionnable en un coup d'œil.

**Justification** : ces trois chiffres répondent directement à la demande métier ("un petit récap
chiffré du pipeline") sans sur-ingénierie (pas de séries temporelles, taux de conversion, etc., qui
sortent du périmètre 48h).

## 4. Pagination et filtrage

Pagination **côté serveur** (`page` / `pageSize`, défaut 20, max 100) plutôt que côté client, pour rester
cohérent avec un futur volume de données réel. Filtrage combinable par étape, type de client, et
flag "à problème" — recalculé côté serveur via la même règle que le point 2, pour éviter toute
divergence entre la liste filtrée et le détail affiché.

## 5. Gestion des erreurs centralisée

Un `AllExceptionsFilter` global traduit toute exception (HttpException NestJS, erreurs Prisma
connues comme `P2025`/`P2002`/`P2003`, ou erreur inattendue) vers un format JSON uniforme
`{ statusCode, message, error, path, timestamp }`. Ça évite que le frontend ait à gérer des formats
d'erreur différents selon l'origine du problème, et facilite le débogage via les logs serveur.

## 6. Ce qui a été volontairement laissé simple

- Pas d'authentification (hors périmètre explicite du test).
- Pas de suppression/édition de client depuis le frontend (uniquement lecture + création simple) —
  le focus du test porte sur les opportunités.
- Pas de tests automatisés écrits faute de temps dans la fenêtre 48h — en conditions réelles, les
  services (`OpportunitesService`, notamment la règle "à problème") seraient les premiers couverts.
