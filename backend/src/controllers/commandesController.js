const pool = require('../db');

// Création d'une commande (Client)
async function creer(req, res) {
  const clientDb = await pool.connect();
  try {
    await clientDb.query('BEGIN');

    const { livraison, methodePaiement, articles, total, client } = req.body;
    const utilisateurId = req.user ? req.user.id : null;

    if (!livraison || !articles || articles.length === 0) {
      return res.status(400).json({ message: 'Données de commande incomplètes.' });
    }

    const idCommande = 'CMD-' + Math.floor(100000 + Math.random() * 900000);
    const nomClient = client?.nom ? `${client.prenom || ''} ${client.nom}`.trim() : (req.user?.prenom ? `${req.user.prenom} ${req.user.nom}` : 'Client Race Apple');
    const telClient = livraison.telephone || client?.telephone || req.user?.telephone || '+221 77 000 00 00';

    const methode = methodePaiement === 'wave' ? 'wave' : 'livraison';
    const statutPaiement = methode === 'wave' ? 'En attente de paiement Wave' : 'À la livraison';
    const statutCommande = methode === 'wave' ? 'Paiement Wave en attente' : 'En préparation';

    // 1. Insertion dans la table commandes
    const resCmd = await clientDb.query(
      `INSERT INTO commandes (
        id, utilisateur_id, nom_client, telephone, region, ville, adresse, instructions,
        methode_paiement, statut_paiement, statut, total
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *`,
      [
        idCommande,
        utilisateurId,
        nomClient,
        telClient,
        livraison.region || 'Dakar',
        livraison.ville || livraison.region || 'Dakar',
        livraison.adresse || 'Adresse client',
        livraison.instructions || '',
        methode,
        statutPaiement,
        statutCommande,
        Number(total),
      ]
    );

    const commande = resCmd.rows[0];

    // 2. Insertion des lignes de commande
    const lignes = [];
    for (const art of articles) {
      const sousTotal = art.prix * art.quantite;
      const resLigne = await clientDb.query(
        `INSERT INTO lignes_commande (
          commande_id, produit_id, nom_produit, image, prix_unitaire, quantite, couleur, capacite, sous_total
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *`,
        [
          idCommande,
          art.produitId || null,
          art.nom,
          art.image || null,
          art.prix,
          art.quantite,
          art.couleur?.nom || (typeof art.couleur === 'string' ? art.couleur : null),
          art.capacite || null,
          sousTotal,
        ]
      );
      lignes.push(resLigne.rows[0]);
    }

    await clientDb.query('COMMIT');

    commande.articles = lignes;
    res.status(201).json({
      message: 'Commande enregistrée avec succès.',
      commande,
    });
  } catch (error) {
    await clientDb.query('ROLLBACK');
    console.error('Erreur création commande :', error);
    res.status(500).json({ message: 'Erreur lors de la création de la commande.' });
  } finally {
    clientDb.release();
  }
}

// Liste des commandes de l'utilisateur connecté
async function mesCommandes(req, res) {
  try {
    const userId = req.user.id;
    const resCmds = await pool.query(
      'SELECT * FROM commandes WHERE utilisateur_id = $1 ORDER BY date_creation DESC',
      [userId]
    );

    const commandes = resCmds.rows;

    for (const cmd of commandes) {
      const resLignes = await pool.query(
        'SELECT * FROM lignes_commande WHERE commande_id = $1',
        [cmd.id]
      );
      cmd.articles = resLignes.rows;
    }

    res.json(commandes);
  } catch (error) {
    console.error('Erreur mes commandes :', error);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
}

// Liste de toutes les commandes (Admin)
async function toutesCommandes(req, res) {
  try {
    const resCmds = await pool.query(
      'SELECT * FROM commandes ORDER BY date_creation DESC'
    );

    const commandes = resCmds.rows;

    for (const cmd of commandes) {
      const resLignes = await pool.query(
        'SELECT * FROM lignes_commande WHERE commande_id = $1',
        [cmd.id]
      );
      cmd.articles = resLignes.rows;
    }

    res.json(commandes);
  } catch (error) {
    console.error('Erreur toutes commandes :', error);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
}

// Modification du statut de commande + Gestion du stock à la validation (Admin)
async function modifierStatut(req, res) {
  const clientDb = await pool.connect();
  try {
    await clientDb.query('BEGIN');

    const { id } = req.params;
    const { statut, statut_paiement } = req.body;

    const cmdExist = await clientDb.query('SELECT * FROM commandes WHERE id = $1', [id]);
    if (cmdExist.rows.length === 0) {
      return res.status(404).json({ message: 'Commande introuvable.' });
    }

    const ancienStatut = cmdExist.rows[0].statut;
    let nouveauStatutPaiement = statut_paiement || cmdExist.rows[0].statut_paiement;

    // Si on valide la commande ou le paiement Wave
    const estValidation =
      (statut === 'Validée - En préparation' || statut === 'Payée' || statut === 'En préparation') &&
      ancienStatut.includes('attente');

    if (estValidation) {
      nouveauStatutPaiement = 'Payé';

      // Décrémentation automatique du stock des produits de la commande
      const lignes = await clientDb.query(
        'SELECT produit_id, quantite FROM lignes_commande WHERE commande_id = $1',
        [id]
      );

      for (const item of lignes.rows) {
        if (item.produit_id) {
          await clientDb.query(
            'UPDATE produits SET stock = GREATEST(0, stock - $1) WHERE id = $2',
            [item.quantite, item.produit_id]
          );
        }
      }
    }

    const resUpdate = await clientDb.query(
      `UPDATE commandes
       SET statut = COALESCE($1, statut),
           statut_paiement = COALESCE($2, statut_paiement)
       WHERE id = $3
       RETURNING *`,
      [statut, nouveauStatutPaiement, id]
    );

    await clientDb.query('COMMIT');

    res.json({
      message: 'Statut de la commande mis à jour avec succès.',
      commande: resUpdate.rows[0],
    });
  } catch (error) {
    await clientDb.query('ROLLBACK');
    console.error('Erreur modification statut commande :', error);
    res.status(500).json({ message: 'Erreur serveur.' });
  } finally {
    clientDb.release();
  }
}

module.exports = {
  creer,
  mesCommandes,
  toutesCommandes,
  modifierStatut,
};
