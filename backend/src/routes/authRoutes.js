const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifierToken } = require('../middlewares/auth');

router.post('/inscription', authController.inscription);
router.post('/connexion', authController.connexion);
router.get('/profil', verifierToken, authController.profil);

module.exports = router;
