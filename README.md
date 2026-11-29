# Race Apple

Site e-commerce pour vendre des produits Apple (neufs et d'occasion) au Sénégal. Les prix sont en FCFA et le site est en français.

C'est un projet perso réalisé avec Vue 3 pour le frontend, Express pour l'API et PostgreSQL pour la base de données.

## Ce que fait le site

- Catalogue avec recherche, filtres (catégorie, neuf ou occasion) et tri par prix
- Fiche produit avec choix de la couleur et de la capacité
- Panier gardé dans le navigateur
- Commande avec livraison dans toutes les régions du Sénégal
- Paiement à la livraison ou par Wave (le client envoie l'argent au numéro Wave de la boutique et la commande est validée à la main)
- Inscription, connexion et suivi des commandes
- Espace admin pour gérer les produits, les catégories et les commandes

## Technologies

- Frontend : Vue 3, Vite, Pinia, Vue Router, Axios
- Backend : Node.js, Express, pg, JWT, bcryptjs, Multer
- Base de données : PostgreSQL

## Installation

Il faut avoir Node.js et PostgreSQL installés.

```bash
git clone https://github.com/Momod0u/race-apple.git
cd race-apple
npm --prefix backend install
npm --prefix frontend install
```

Créer la base de données :

```bash
createdb -U postgres race_apple
```

Copier les fichiers `.env.example` en `.env` (dans `backend/` et dans `frontend/`) et mettre ses propres valeurs, surtout `DB_PASSWORD` et `JWT_SECRET`.

Créer les tables et ajouter les données de départ :

```bash
npm run db:init
```

Attention, ce script supprime les tables avant de les recréer. Il ne faut pas le relancer quand le site contient de vraies commandes.

## Lancer le projet

Dans deux terminaux :

```bash
npm run dev:backend
npm run dev:frontend
```

L'API tourne sur http://localhost:5000 et le site sur http://localhost:5173.

## Structure

- `backend/src` : routes, controllers, middlewares (auth et upload), connexion à la base
- `backend/db/base.sql` : création des tables et données de départ
- `frontend/src/views` : les pages du site
- `frontend/src/components` : navbar, footer, cartes produit et catégorie
- `frontend/src/stores` : état de l'application avec Pinia (auth, panier, catalogue, commandes)

## Comptes de test

Après `db:init`, deux comptes sont créés : un admin (`admin@raceapple.sn`) et un client (`client@raceapple.sn`). Penser à changer le mot de passe de l'admin avant de mettre le site en ligne.
