// données fictives pour construire les pages, à remplacer par l'API (étape 9)
// "image" = nom du fichier dans public/images/categories/ ou public/images/produits/
// "prix" = prix de base (le plus bas) ; une capacité peut avoir son propre prix
export const categories = [
  { id: 1, nom: 'iPhone', image: 'iphone.jpg' },
  { id: 2, nom: 'MacBook', image: 'macbook.jpg' },
  { id: 3, nom: 'AirPods', image: 'airpods.jpg' },
  { id: 4, nom: 'Apple Watch', image: 'apple-watch.jpg' },
  { id: 5, nom: 'iPad', image: 'ipad.png' },
  { id: 6, nom: 'Accessoires', image: 'accessoires.jpg' },
]

export const produits = [
  {
    id: 1,
    nom: 'iPhone 15 Pro',
    prix: 590000,
    etat: 'neuf',
    categorie: 'iPhone',
    image: 'iphone-15-pro.jpg',
    stock: 8,
    description:
      'iPhone 15 Pro avec boîtier en titane, puce A17 Pro et système photo avancé. Neuf, scellé, avec accessoires d\'origine.',
    couleurs: [
      { nom: 'Titane naturel', code: '#bfb8ad' },
      { nom: 'Titane bleu', code: '#4a5a6a' },
      { nom: 'Titane blanc', code: '#e8e8e4' },
      { nom: 'Titane noir', code: '#3b3b3d' },
    ],
    capacites: [
      { label: '128 Go', prix: 590000 },
      { label: '256 Go', prix: 650000 },
      { label: '512 Go', prix: 780000 },
    ],
  },
  {
    id: 2,
    nom: 'iPhone 13',
    prix: 320000,
    etat: 'occasion',
    categorie: 'iPhone',
    image: 'iphone-13.jpg',
    stock: 3,
    description:
      'iPhone 13 d\'occasion en bon état, testé et fonctionnel. Écran Super Retina XDR, double capteur photo et puce A15 Bionic.',
    couleurs: [
      { nom: 'Minuit', code: '#2b2f38' },
      { nom: 'Lumière stellaire', code: '#f0e6d8' },
      { nom: 'Bleu', code: '#a9c1d9' },
      { nom: 'Rose', code: '#f4d5d5' },
    ],
    capacites: [
      { label: '128 Go', prix: 320000 },
      { label: '256 Go', prix: 370000 },
    ],
  },
  {
    id: 3,
    nom: 'MacBook Air M2 13"',
    prix: 780000,
    etat: 'neuf',
    categorie: 'MacBook',
    image: 'macbook-air-m2.jpg',
    stock: 5,
    description:
      'MacBook Air 13 pouces avec puce Apple M2, écran Liquid Retina et design fin et léger. Neuf, dans son emballage d\'origine.',
    couleurs: [
      { nom: 'Minuit', code: '#2e3642' },
      { nom: 'Lumière stellaire', code: '#f0e6d8' },
      { nom: 'Gris sidéral', code: '#7d7e80' },
      { nom: 'Argent', code: '#e3e4e6' },
    ],
    capacites: [
      { label: '256 Go', prix: 780000 },
      { label: '512 Go', prix: 880000 },
    ],
  },
  {
    id: 4,
    nom: 'AirPods Pro 2',
    prix: 140000,
    etat: 'neuf',
    categorie: 'AirPods',
    image: 'airpods-pro-2.jpg',
    stock: 12,
    description:
      'AirPods Pro 2 avec réduction active du bruit, mode Transparence et boîtier de charge. Neufs, scellés.',
    couleurs: [{ nom: 'Blanc', code: '#f5f5f7' }],
    capacites: [],
  },
  {
    id: 5,
    nom: 'Apple Watch Series 9',
    prix: 280000,
    etat: 'neuf',
    categorie: 'Apple Watch',
    image: 'apple-watch-9.jpg',
    stock: 6,
    description:
      'Apple Watch Series 9 avec écran toujours actif, suivi de la santé et du sport. Neuve, avec bracelet inclus.',
    couleurs: [
      { nom: 'Minuit', code: '#2e3642' },
      { nom: 'Lumière stellaire', code: '#f0e6d8' },
      { nom: 'Rose', code: '#f4d5d5' },
    ],
    capacites: [],
  },
  {
    id: 6,
    nom: 'iPad Air 11"',
    prix: 420000,
    etat: 'occasion',
    categorie: 'iPad',
    image: 'ipad-air.png',
    stock: 2,
    description:
      'iPad Air 11 pouces d\'occasion, en bon état, testé et fonctionnel. Idéal pour le travail, les études et les loisirs.',
    couleurs: [
      { nom: 'Gris sidéral', code: '#7d7e80' },
      { nom: 'Lumière stellaire', code: '#f0e6d8' },
      { nom: 'Bleu', code: '#a9c1d9' },
      { nom: 'Mauve', code: '#cfc5e6' },
    ],
    capacites: [
      { label: '128 Go', prix: 420000 },
      { label: '256 Go', prix: 490000 },
    ],
  },
  {
    id: 7,
    nom: 'Chargeur MagSafe',
    prix: 35000,
    etat: 'neuf',
    categorie: 'Accessoires',
    image: 'magsafe.jpg',
    stock: 20,
    description:
      'Chargeur sans fil magnétique MagSafe pour iPhone. Se fixe automatiquement au dos du téléphone.',
    couleurs: [{ nom: 'Blanc', code: '#f5f5f7' }],
    capacites: [],
  },
  {
    id: 8,
    nom: 'MacBook Pro 14"',
    prix: 850000,
    etat: 'occasion',
    categorie: 'MacBook',
    image: 'macbook-pro-m1.jpg',
    stock: 1,
    description:
      'MacBook Pro 14 pouces d\'occasion avec écran Liquid Retina XDR. Testé, en bon état de fonctionnement.',
    couleurs: [
      { nom: 'Gris sidéral', code: '#7d7e80' },
      { nom: 'Argent', code: '#e3e4e6' },
    ],
    capacites: [
      { label: '512 Go', prix: 850000 },
      { label: '1 To', prix: 950000 },
    ],
  },
]
