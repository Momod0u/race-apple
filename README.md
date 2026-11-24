# Race Apple

Application e-commerce pour la vente de produits Apple neufs et d'occasion au Sénégal.

## Stack technique

- **Frontend** : Vue 3, Vite, Pinia, Vue Router, Axios
- **Backend** : Node.js, Express
- **Base de données** : PostgreSQL
- **Authentification** : JWT, bcryptjs

## Fonctionnalités principales

- Catalogue avec recherche et filtres (catégories, neuf/occasion, tri par prix)
- Fiches produits avec gestion des variantes (couleurs, capacités) et du stock
- Panier d'achat avec persistance locale
- Tunnel de commande avec choix de la région de livraison au Sénégal
- Options de paiement : paiement à la livraison et virement Wave
- Authentification client et espace d'administration (gestion des produits, catégories et commandes)

## Installation et configuration

### 1. Installation des dépendances

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Variables d'environnement

Créer un fichier `.env` dans le dossier `backend/` :

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=race_apple
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe
JWT_SECRET=votre_secret_jwt
```

### 3. Initialiser la base de données

```bash
node backend/src/initDb.js
```

## Lancement du projet

Lancer le backend et le frontend dans deux terminaux :

```bash
# Terminal 1 : Backend (port 5000)
cd backend
npm run dev

# Terminal 2 : Frontend (port 5173)
cd frontend
npm run dev
```

L'application est accessible sur `http://localhost:5173`.
