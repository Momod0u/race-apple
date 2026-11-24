const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const pool = require('./db');

async function initDatabase() {
  try {
    const sqlPath = path.join(__dirname, '../db/base.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('Connexion à la base de données :', process.env.DB_NAME);
    console.log('Exécution du script base.sql...');

    await pool.query(sql);

    console.log('✅ Tables créées et données initiales insérées avec succès !');

    // Vérification des tables créées
    const res = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);

    console.log('Tables présentes dans la base :');
    res.rows.forEach(r => console.log(' - ' + r.table_name));

    // Compte des enregistrements
    const countUsers = await pool.query('SELECT COUNT(*) FROM utilisateurs');
    const countCategories = await pool.query('SELECT COUNT(*) FROM categories');
    const countProduits = await pool.query('SELECT COUNT(*) FROM produits');

    console.log(`Données : ${countUsers.rows[0].count} utilisateurs, ${countCategories.rows[0].count} catégories, ${countProduits.rows[0].count} produits.`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation de la base :', error.message);
    process.exit(1);
  }
}

initDatabase();
