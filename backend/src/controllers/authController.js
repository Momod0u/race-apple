const pool = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Inscription d'un nouvel utilisateur (rôle 'client' par défaut)
async function inscription(req, res) {
  try {
    const { prenom, nom, email, motDePasse, telephone } = req.body;

    if (!prenom || !nom || !email || !motDePasse || !telephone) {
      return res.status(400).json({ message: 'Tous les champs sont obligatoires.' });
    }

    if (motDePasse.length < 6) {
      return res.status(400).json({ message: 'Le mot de passe doit comporter au moins 6 caractères.' });
    }

    const emailNormalise = email.trim().toLowerCase();

    // Vérifier si l'email existe déjà
    const userExist = await pool.query('SELECT id FROM utilisateurs WHERE email = $1', [emailNormalise]);
    if (userExist.rows.length > 0) {
      return res.status(400).json({ message: 'Cette adresse email est déjà utilisée.' });
    }

    // Hachage du mot de passe
    const motDePasseHache = await bcrypt.hash(motDePasse, 10);

    // Insertion
    const nouveau = await pool.query(
      `INSERT INTO utilisateurs (prenom, nom, email, mot_de_passe, telephone, role)
       VALUES ($1, $2, $3, $4, $5, 'client')
       RETURNING id, prenom, nom, email, telephone, role, date_creation`,
      [prenom.trim(), nom.trim(), emailNormalise, motDePasseHache, telephone.trim()]
    );

    const user = nouveau.rows[0];

    // Génération du token JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, prenom: user.prenom, nom: user.nom },
      process.env.JWT_SECRET || 'race_apple_secret_key_2026_sn',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Compte créé avec succès.',
      token,
      user,
    });
  } catch (error) {
    console.error('Erreur inscription :', error);
    res.status(500).json({ message: 'Erreur serveur lors de la création du compte.' });
  }
}

// Connexion d'un utilisateur existant
async function connexion(req, res) {
  try {
    const { email, motDePasse } = req.body;

    if (!email || !motDePasse) {
      return res.status(400).json({ message: 'Email et mot de passe requis.' });
    }

    const emailNormalise = email.trim().toLowerCase();

    const resultat = await pool.query('SELECT * FROM utilisateurs WHERE email = $1', [emailNormalise]);
    if (resultat.rows.length === 0) {
      return res.status(401).json({ message: 'Identifiants incorrects.' });
    }

    const user = resultat.rows[0];

    // Vérification du mot de passe avec bcrypt
    const match = await bcrypt.compare(motDePasse, user.mot_de_passe);
    if (!match) {
      return res.status(401).json({ message: 'Identifiants incorrects.' });
    }

    // Génération du token JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, prenom: user.prenom, nom: user.nom },
      process.env.JWT_SECRET || 'race_apple_secret_key_2026_sn',
      { expiresIn: '7d' }
    );

    const userSansMdp = {
      id: user.id,
      prenom: user.prenom,
      nom: user.nom,
      email: user.email,
      telephone: user.telephone,
      role: user.role,
      date_creation: user.date_creation,
    };

    res.json({
      message: 'Connexion réussie.',
      token,
      user: userSansMdp,
    });
  } catch (error) {
    console.error('Erreur connexion :', error);
    res.status(500).json({ message: 'Erreur serveur lors de la connexion.' });
  }
}

// Récupération des informations de l'utilisateur connecté
async function profil(req, res) {
  try {
    const resultat = await pool.query(
      'SELECT id, prenom, nom, email, telephone, role, date_creation FROM utilisateurs WHERE id = $1',
      [req.user.id]
    );

    if (resultat.rows.length === 0) {
      return res.status(404).json({ message: 'Utilisateur introuvable.' });
    }

    res.json(resultat.rows[0]);
  } catch (error) {
    console.error('Erreur profil :', error);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
}

module.exports = {
  inscription,
  connexion,
  profil,
};
