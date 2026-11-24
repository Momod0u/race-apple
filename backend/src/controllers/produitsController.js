const pool = require('../db');

// Liste tous les produits avec filtres optionnels
async function lister(req, res) {
  try {
    const { q, categorie, etat, tri } = req.query;

    let query = `
      SELECT p.*, c.nom AS categorie
      FROM produits p
      JOIN categories c ON p.categorie_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (q) {
      params.push(`%${q.toLowerCase().trim()}%`);
      query += ` AND (LOWER(p.nom) LIKE $${params.length} OR LOWER(p.description) LIKE $${params.length})`;
    }

    if (categorie && categorie !== 'Toutes') {
      params.push(categorie);
      query += ` AND c.nom = $${params.length}`;
    }

    if (etat && etat !== 'tous') {
      params.push(etat);
      query += ` AND p.etat = $${params.length}`;
    }

    if (tri === 'croissant') {
      query += ' ORDER BY p.prix ASC';
    } else if (tri === 'decroissant') {
      query += ' ORDER BY p.prix DESC';
    } else {
      query += ' ORDER BY p.id DESC';
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Erreur liste produits :', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des produits.' });
  }
}

// Détails d'un produit par ID
async function details(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT p.*, c.nom AS categorie
       FROM produits p
       JOIN categories c ON p.categorie_id = c.id
       WHERE p.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Produit introuvable.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erreur détails produit :', error);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
}

// Création d'un produit (Admin)
async function creer(req, res) {
  try {
    const { nom, description, prix, stock, etat, image, categorie_id, couleurs, capacites } = req.body;

    if (!nom || prix === undefined) {
      return res.status(400).json({ message: 'Le nom et le prix sont obligatoires.' });
    }

    // Récupérer le categorie_id par nom si nécessaire
    let catId = categorie_id;
    if (!catId && req.body.categorie) {
      const catRes = await pool.query('SELECT id FROM categories WHERE nom = $1', [req.body.categorie]);
      if (catRes.rows.length > 0) catId = catRes.rows[0].id;
    }
    if (!catId) catId = 1;

    const result = await pool.query(
      `INSERT INTO produits (nom, description, prix, stock, etat, image, categorie_id, couleurs, capacites)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        nom.trim(),
        description || '',
        Number(prix),
        Number(stock) || 0,
        etat || 'neuf',
        image || 'iphone-15-pro.jpg',
        catId,
        JSON.stringify(couleurs || []),
        JSON.stringify(capacites || []),
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Erreur création produit :', error);
    res.status(500).json({ message: 'Erreur serveur lors de la création du produit.' });
  }
}

// Modification d'un produit (Admin)
async function modifier(req, res) {
  try {
    const { id } = req.params;
    const { nom, description, prix, stock, etat, image, categorie_id, couleurs, capacites } = req.body;

    let catId = categorie_id;
    if (!catId && req.body.categorie) {
      const catRes = await pool.query('SELECT id FROM categories WHERE nom = $1', [req.body.categorie]);
      if (catRes.rows.length > 0) catId = catRes.rows[0].id;
    }

    const result = await pool.query(
      `UPDATE produits
       SET nom = COALESCE($1, nom),
           description = COALESCE($2, description),
           prix = COALESCE($3, prix),
           stock = COALESCE($4, stock),
           etat = COALESCE($5, etat),
           image = COALESCE($6, image),
           categorie_id = COALESCE($7, categorie_id),
           couleurs = COALESCE($8, couleurs),
           capacites = COALESCE($9, capacites)
       WHERE id = $10
       RETURNING *`,
      [
        nom ? nom.trim() : null,
        description !== undefined ? description : null,
        prix !== undefined ? Number(prix) : null,
        stock !== undefined ? Number(stock) : null,
        etat || null,
        image || null,
        catId || null,
        couleurs ? JSON.stringify(couleurs) : null,
        capacites ? JSON.stringify(capacites) : null,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Produit introuvable.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erreur modification produit :', error);
    res.status(500).json({ message: 'Erreur serveur lors de la modification.' });
  }
}

// Suppression d'un produit (Admin)
async function supprimer(req, res) {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM produits WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Produit introuvable.' });
    }

    res.json({ message: 'Produit supprimé avec succès.', produit: result.rows[0] });
  } catch (error) {
    console.error('Erreur suppression produit :', error);
    res.status(500).json({ message: 'Erreur serveur lors de la suppression.' });
  }
}

// Upload d'image de produit vers backend/uploads/
async function uploadImage(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Aucun fichier fourni.' });
    }

    res.json({
      message: 'Image uploadée avec succès.',
      filename: req.file.filename,
      url: `/uploads/${req.file.filename}`,
    });
  } catch (error) {
    console.error('Erreur upload image :', error);
    res.status(500).json({ message: "Erreur lors de l'upload de l'image." });
  }
}

module.exports = {
  lister,
  details,
  creer,
  modifier,
  supprimer,
  uploadImage,
};
