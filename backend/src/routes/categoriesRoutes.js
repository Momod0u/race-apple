const express = require('express');
const router = express.Router();
const categoriesController = require('../controllers/categoriesController');
const { verifierToken, exigerAdmin } = require('../middlewares/auth');

router.get('/', categoriesController.lister);
router.post('/', verifierToken, exigerAdmin, categoriesController.creer);
router.delete('/:id', verifierToken, exigerAdmin, categoriesController.supprimer);

module.exports = router;
