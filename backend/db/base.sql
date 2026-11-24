-- ========================================================
-- SCHÉMA DE BASE DE DONNÉES RACE APPLE (PostgreSQL)
-- ========================================================

-- Nettoyage des anciennes tables si existantes
DROP TABLE IF EXISTS lignes_commande CASCADE;
DROP TABLE IF EXISTS commandes CASCADE;
DROP TABLE IF EXISTS produits CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS utilisateurs CASCADE;

-- 1. TABLE UTILISATEURS
-- Gère les clients et les administrateurs
CREATE TABLE utilisateurs (
    id SERIAL PRIMARY KEY,
    prenom VARCHAR(100) NOT NULL,
    nom VARCHAR(100) NOT NULL,
    email VARCHAR(180) UNIQUE NOT NULL,
    mot_de_passe VARCHAR(255) NOT NULL,
    telephone VARCHAR(30) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'client' CHECK (role IN ('client', 'admin')),
    date_creation TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. TABLE CATÉGORIES
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) UNIQUE NOT NULL,
    image VARCHAR(255) NOT NULL
);

-- 3. TABLE PRODUITS
-- Gère les produits neufs et d'occasion
CREATE TABLE produits (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(150) NOT NULL,
    description TEXT,
    prix INT NOT NULL CHECK (prix >= 0),
    stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
    etat VARCHAR(20) NOT NULL DEFAULT 'neuf' CHECK (etat IN ('neuf', 'occasion')),
    image VARCHAR(255) NOT NULL,
    categorie_id INT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    couleurs JSONB DEFAULT '[]'::jsonb,
    capacites JSONB DEFAULT '[]'::jsonb,
    date_creation TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. TABLE COMMANDES
-- Gère les commandes avec adresse au Sénégal et paiement Wave / livraison
CREATE TABLE commandes (
    id VARCHAR(50) PRIMARY KEY, -- Ex: CMD-482910
    utilisateur_id INT REFERENCES utilisateurs(id) ON DELETE SET NULL,
    nom_client VARCHAR(150) NOT NULL,
    telephone VARCHAR(30) NOT NULL,
    region VARCHAR(50) NOT NULL,
    ville VARCHAR(100) NOT NULL,
    adresse TEXT NOT NULL,
    instructions TEXT,
    methode_paiement VARCHAR(30) NOT NULL CHECK (methode_paiement IN ('livraison', 'wave')),
    statut_paiement VARCHAR(50) NOT NULL DEFAULT 'En attente',
    statut VARCHAR(50) NOT NULL DEFAULT 'En préparation',
    total INT NOT NULL CHECK (total >= 0),
    date_creation TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. TABLE LIGNES_COMMANDE
-- Articles détaillés contenus dans chaque commande
CREATE TABLE lignes_commande (
    id SERIAL PRIMARY KEY,
    commande_id VARCHAR(50) NOT NULL REFERENCES commandes(id) ON DELETE CASCADE,
    produit_id INT REFERENCES produits(id) ON DELETE SET NULL,
    nom_produit VARCHAR(150) NOT NULL,
    image VARCHAR(255),
    prix_unitaire INT NOT NULL,
    quantite INT NOT NULL CHECK (quantite > 0),
    couleur VARCHAR(50),
    capacite VARCHAR(50),
    sous_total INT NOT NULL
);

-- ========================================================
-- DONNÉES INITIALES (SEEDING)
-- ========================================================

-- Catégories de base
INSERT INTO categories (id, nom, image) VALUES
(1, 'iPhone', 'iphone.jpg'),
(2, 'MacBook', 'macbook.jpg'),
(3, 'AirPods', 'airpods.jpg'),
(4, 'Apple Watch', 'apple-watch.jpg'),
(5, 'iPad', 'ipad.png'),
(6, 'Accessoires', 'accessoires.jpg');

-- Synchronisation de la séquence pour les IDs de catégories
SELECT setval('categories_id_seq', (SELECT MAX(id) FROM categories));

-- Utilisateurs initiaux (mot de passe haché avec bcrypt)
INSERT INTO utilisateurs (prenom, nom, email, mot_de_passe, telephone, role) VALUES
('Admin', 'Race Apple', 'admin@raceapple.sn', '$2b$10$TCPGuSpw7UYtCAfFe0WWJepe15XzmJwwts9WvYpnOU.tCdrRojqra', '+221 77 000 00 00', 'admin'),
('Moussa', 'Diop', 'client@raceapple.sn', '$2b$10$YO/1EB5sSdl57XdGXf/.LurUl7o57IvB8Do3hmFdwjgYOtQR0h4DO', '+221 77 123 45 67', 'client');

-- Produits initiaux
INSERT INTO produits (nom, prix, etat, categorie_id, image, stock, description, couleurs, capacites) VALUES
(
    'iPhone 15 Pro',
    590000,
    'neuf',
    1,
    'iphone-15-pro.jpg',
    8,
    'iPhone 15 Pro avec boîtier en titane, puce A17 Pro et système photo avancé. Neuf, scellé, avec accessoires d''origine.',
    '[{"nom": "Titane naturel", "code": "#bfb8ad"}, {"nom": "Titane bleu", "code": "#4a5a6a"}, {"nom": "Titane blanc", "code": "#e8e8e4"}, {"nom": "Titane noir", "code": "#3b3b3d"}]'::jsonb,
    '[{"label": "128 Go", "prix": 590000}, {"label": "256 Go", "prix": 650000}, {"label": "512 Go", "prix": 780000}]'::jsonb
),
(
    'iPhone 13',
    320000,
    'occasion',
    1,
    'iphone-13.jpg',
    3,
    'iPhone 13 d''occasion en bon état, testé et fonctionnel. Écran Super Retina XDR, double capteur photo et puce A15 Bionic.',
    '[{"nom": "Minuit", "code": "#2b2f38"}, {"nom": "Lumière stellaire", "code": "#f0e6d8"}, {"nom": "Bleu", "code": "#a9c1d9"}, {"nom": "Rose", "code": "#f4d5d5"}]'::jsonb,
    '[{"label": "128 Go", "prix": 320000}, {"label": "256 Go", "prix": 370000}]'::jsonb
),
(
    'MacBook Air M2 13"',
    780000,
    'neuf',
    2,
    'macbook-air-m2.jpg',
    5,
    'MacBook Air 13 pouces avec puce Apple M2, écran Liquid Retina et design fin et léger. Neuf, dans son emballage d''origine.',
    '[{"nom": "Minuit", "code": "#2e3642"}, {"nom": "Lumière stellaire", "code": "#f0e6d8"}, {"nom": "Gris sidéral", "code": "#7d7e80"}, {"nom": "Argent", "code": "#e3e4e6"}]'::jsonb,
    '[{"label": "256 Go", "prix": 780000}, {"label": "512 Go", "prix": 880000}]'::jsonb
),
(
    'AirPods Pro 2',
    140000,
    'neuf',
    3,
    'airpods-pro-2.jpg',
    12,
    'AirPods Pro 2 avec réduction active du bruit, mode Transparence et boîtier de charge. Neufs, scellés.',
    '[{"nom": "Blanc", "code": "#f5f5f7"}]'::jsonb,
    '[]'::jsonb
),
(
    'Apple Watch Series 9',
    280000,
    'neuf',
    4,
    'apple-watch-9.jpg',
    6,
    'Apple Watch Series 9 avec écran toujours actif, suivi de la santé et du sport. Neuve, avec bracelet inclus.',
    '[{"nom": "Minuit", "code": "#2e3642"}, {"nom": "Lumière stellaire", "code": "#f0e6d8"}, {"nom": "Rose", "code": "#f4d5d5"}]'::jsonb,
    '[]'::jsonb
),
(
    'iPad Air 11"',
    420000,
    'occasion',
    5,
    'ipad-air.png',
    2,
    'iPad Air 11 pouces d''occasion, en bon état, testé et fonctionnel. Idéal pour le travail, les études et les loisirs.',
    '[{"nom": "Gris sidéral", "code": "#7d7e80"}, {"nom": "Lumière stellaire", "code": "#f0e6d8"}, {"nom": "Bleu", "code": "#a9c1d9"}, {"nom": "Mauve", "code": "#cfc5e6"}]'::jsonb,
    '[{"label": "128 Go", "prix": 420000}, {"label": "256 Go", "prix": 490000}]'::jsonb
),
(
    'Chargeur MagSafe',
    35000,
    'neuf',
    6,
    'magsafe.jpg',
    20,
    'Chargeur sans fil magnétique MagSafe pour iPhone. Se fixe automatiquement au dos du téléphone.',
    '[{"nom": "Blanc", "code": "#f5f5f7"}]'::jsonb,
    '[]'::jsonb
),
(
    'MacBook Pro 14"',
    850000,
    'occasion',
    2,
    'macbook-pro-m1.jpg',
    1,
    'MacBook Pro 14 pouces d''occasion avec écran Liquid Retina XDR. Testé, en bon état de fonctionnement.',
    '[{"nom": "Gris sidéral", "code": "#7d7e80"}, {"nom": "Argent", "code": "#e3e4e6"}]'::jsonb,
    '[{"label": "512 Go", "prix": 850000}, {"label": "1 To", "prix": 950000}]'::jsonb
);
