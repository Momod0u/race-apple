const express = require('express');
const cors = require('cors');
const path = require('path');
const pool = require('./db');

const authRoutes = require('./routes/authRoutes');
const categoriesRoutes = require('./routes/categoriesRoutes');
const produitsRoutes = require('./routes/produitsRoutes');
const commandesRoutes = require('./routes/commandesRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Servir les images uploadées publiquement
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes API de l'application
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/produits', produitsRoutes);
app.use('/api/commandes', commandesRoutes);

// Route de test d'état de l'API
app.get('/api', (req, res) => {
  res.json({ message: 'API Race Apple opérationnelle', version: '1.0.0' });
});

// Route de test de la base PostgreSQL
app.get('/api/db-test', async (req, res) => {
  try {
    const result = await pool.query('SELECT current_database() AS base');
    res.json({ message: 'Connexion PostgreSQL OK', base: result.rows[0].base });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur de connexion à la base' });
  }
});

module.exports = app;
