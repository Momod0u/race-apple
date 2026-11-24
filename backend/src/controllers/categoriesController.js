const pool = require('../db');

// Liste des catégories
async function lister(req, res) {
  try {
    const result = await pool.query('SELECT * FROM categories ORDER BY id ASC');
    res.json(result.rows);
  } catch (error) {
    console.error('Erreur liste catégories :', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des catégories.' });
  }
}

// Création d'une catégorie (Admin)
async function creer(req, res) {
  try {
    const { nom, image } = req.body;
    if (!nom) {
      return res.status(400).json({ message: 'Le nom de la catégorie est requis.' });
    }

    const result = await pool.query(
      'INSERT INTO categories (nom, image) VALUES ($1, $2) RETURNING *',
      [nom.trim(), image || 'accessoires.jpg']
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erreur création catégorie :', error);
    res.status(500).json({ message: 'Erreur serveur lors de la création de la catégorie.' });
  }
}

// Suppression d'une catégorie (Admin)
async function supprimer(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM categories WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Catégorie introuvable.' });
    }

    res.json({ message: 'Catégorie supprimée avec succès.', categorie: result.rows[0] });
  } catch (error) {
    console.error('Erreur suppression catégorie :', error);
    res.status(500).json({ message: 'Erreur serveur lors de la suppression.' });
  }
}

module.exports = {
  lister,
  creer,
  supprimer,
};
