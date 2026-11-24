const express = require('express');
const router = express.Router();
const commandesController = require('../controllers/commandesController');
const { verifierToken, exigerAdmin } = require('../middlewares/auth');

// Routes client
router.post('/', verifierToken, commandesController.creer);
router.get('/mes-commandes', verifierToken, commandesController.mesCommandes);

// Routes admin
router.get('/', verifierToken, exigerAdmin, commandesController.toutesCommandes);
router.put('/:id/statut', verifierToken, exigerAdmin, commandesController.modifierStatut);

module.exports = router;
