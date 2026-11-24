const express = require('express');
const router = express.Router();
const produitsController = require('../controllers/produitsController');
const { verifierToken, exigerAdmin } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

router.get('/', produitsController.lister);
router.get('/:id', produitsController.details);

// Routes protégées réservées à l'administrateur
router.post('/upload', verifierToken, exigerAdmin, upload.single('image'), produitsController.uploadImage);
router.post('/', verifierToken, exigerAdmin, produitsController.creer);
router.put('/:id', verifierToken, exigerAdmin, produitsController.modifier);
router.delete('/:id', verifierToken, exigerAdmin, produitsController.supprimer);

module.exports = router;
