# Plateforme de parrainage — Club Informatique UGB 2026

Application web de gestion du parrainage des nouveaux bacheliers MASS et MPI.

## Architecture active

- `frontend/` : React, TypeScript, Vite, Tailwind CSS et React Router.
- `backend/` : Node.js, Express et PostgreSQL (`pg`).
- `backend/database/schema.sql` : création des tables PostgreSQL.
- `backend/database/seed.js` : initialisation des paramètres et du premier administrateur.

Les anciens fichiers React présents à la racine ont été retirés pour éviter toute confusion : le frontend actif est exclusivement dans `frontend/src`.

## Fonctionnalités

### Espace public
- Accueil avec carrousel interactif.
- Inscription filleul : prénom, nom, e-mail, téléphone, sexe facultatif et filière MASS/MPI.
- Inscription parrain : prénom, nom, e-mail, téléphone, formation, niveau d'étude et UFR.
- Confirmation d'inscription et code unique de consultation pour les filleuls.
- Page des orientations avec compte à rebours et consultation individuelle après publication.
- Page de présentation du programme.

### Espace administrateur
- Connexion protégée par JWT.
- Tableau de bord et statistiques provenant de PostgreSQL.
- Gestion, recherche, filtrage, suppression et export CSV des filleuls et parrains.
- Saisie des résultats d'orientation et publication contrôlée.
- Paramétrage de la date et de l'heure du compte à rebours.

## 1. Prérequis

- Node.js 20 ou supérieur.
- npm.
- PostgreSQL installé et démarré.

## 2. Créer la base PostgreSQL

Dans pgAdmin ou `psql`, créer une base nommée `parrainage_ugb` :

```sql
CREATE DATABASE parrainage_ugb;
```

Si la base existe déjà, ne pas la recréer.

## 3. Configurer le backend

Copier `backend/.env.example` vers `backend/.env`, puis renseigner au minimum :

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
DATABASE_URL=
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=VOTRE_MOT_DE_PASSE_POSTGRES
PGDATABASE=parrainage_ugb
DATABASE_SSL=false
JWT_SECRET=UNE_LONGUE_CHAINE_ALEATOIRE_ET_PRIVEE
JWT_EXPIRES_IN=24h
INITIAL_ADMIN_NAME=Administrateur Club Informatique
INITIAL_ADMIN_EMAIL=admin@clubinfo-ugb.sn
INITIAL_ADMIN_PASSWORD=VOTRE_MOT_DE_PASSE_ADMIN_12_CARACTERES_MINIMUM
```

Ne partagez jamais ce fichier `.env` et ne le publiez pas sur GitHub.

Si vous utilisez une base PostgreSQL hébergée, renseignez `DATABASE_URL`. Activez `DATABASE_SSL=true` uniquement si le fournisseur l'exige.

## 4. Configurer le frontend

Copier `frontend/.env.example` vers `frontend/.env` :

```env
VITE_API_URL=/api
```

En développement, Vite redirige automatiquement `/api` vers `http://localhost:5000` grâce à `frontend/vite.config.ts`.

## 5. Installer les dépendances

À la racine du projet :

```bash
npm run install:all
```

Ou séparément :

```bash
npm install --prefix frontend
npm install --prefix backend
```

## 6. Démarrer le projet

À la racine :

```bash
npm run dev
```

Cette commande lance le frontend et le backend dans deux processus.

Adresses locales :
- Frontend : http://localhost:5173
- API : http://localhost:5000/api
- Vérification backend : http://localhost:5000/api/health
- Administration : http://localhost:5173/admin/login

On peut également lancer les serveurs séparément dans deux terminaux :

```bash
npm run dev:backend
```

```bash
npm run dev:frontend
```

Au premier démarrage, le backend crée le schéma SQL, initialise les paramètres qui manquent et crée le compte administrateur si celui-ci n'existe pas. Les paramètres déjà enregistrés ne sont pas écrasés au redémarrage.

## 7. Compte administrateur

Les identifiants initiaux sont ceux définis dans `backend/.env` :
- E-mail : `INITIAL_ADMIN_EMAIL`
- Mot de passe : `INITIAL_ADMIN_PASSWORD`

Aucun mot de passe par défaut n'est fourni. Le mot de passe doit être personnel et comporter au moins 12 caractères.

Pour relancer manuellement l'initialisation :

```bash
npm run seed
```

## 8. Compte à rebours et orientations

Aucune date fictive n'est préconfigurée. Depuis `/admin/parametres` :
1. Définir la date et l'heure officielles.
2. Activer le compte à rebours.
3. Enregistrer.
4. Saisir les résultats dans `/admin/orientations`.
5. Activer la publication lorsque la commission l'a validée.

Le fuseau utilisé pour le programme est `Africa/Dakar` (UTC+0). L'API vérifie la date et l'état de publication côté serveur avant de donner accès à un résultat.

## 8 bis. Tirage au sort et groupes de parrainage

Depuis `/admin/orientations` :

1. Saisir le nombre maximal de filleuls par parrain.
2. Enregistrer la capacité.
3. Cliquer sur « Lancer le tirage au sort ».
4. Les filleuls et les parrains sont mélangés côté serveur, puis répartis aléatoirement.
5. Chaque parrain constitue un groupe identifié par un code de groupe (`UGB26-GRP-001`, etc.).
6. Les groupes et leurs membres apparaissent progressivement dans l'administration.

Le serveur refuse le tirage si la capacité totale est insuffisante. Un tirage existant n'est remplacé qu'après confirmation explicite. Le remplacement est transactionnel : en cas d'erreur, les anciennes affectations sont conservées.

Le code de consultation déjà remis au filleul après son inscription permet de retrouver son groupe et les coordonnées de son parrain sur `/orientations`, une fois la date atteinte et la publication activée.

La table `affectations` est créée automatiquement au prochain démarrage du backend via `schema.sql`. Les fichiers `.env` existants ne sont pas remplacés.

## 9. Vérifications

Construire le frontend :

```bash
npm run build
```

Lancer les tests backend (PostgreSQL et variables `.env` doivent être configurés) :

```bash
npm run test:backend
```

## 10. Déploiement

### Backend

Déployer le dossier `backend` sur Render, Railway ou un hébergeur Node.js compatible. Configurer les variables d'environnement de production, notamment `DATABASE_URL`, `JWT_SECRET`, `INITIAL_ADMIN_*` et `CLIENT_URL`.

### Frontend

Déployer le dossier `frontend` sur Vercel. Définir `VITE_API_URL` avec l'URL publique du backend, par exemple :

```env
VITE_API_URL=https://votre-api.onrender.com/api
```

Le backend doit autoriser exactement le domaine public du frontend dans `CLIENT_URL` ou `CLIENT_URLS`.

## Important concernant les anciennes données locales

Le fichier `backend/database/local_dev_db.json` provient de l'ancien mécanisme de stockage de développement. La version actuelle utilise PostgreSQL exclusivement et ne lit plus ce fichier. Si ce fichier contient des inscriptions réelles à conserver, configurez PostgreSQL puis exécutez `npm run migrate:local-json` à la racine. Le script importe les filleuls, les parrains, les orientations et les configurations personnalisées ; il ne migre pas les comptes administrateurs. Le compte administrateur sera créé avec les identifiants définis dans `backend/.env`.
