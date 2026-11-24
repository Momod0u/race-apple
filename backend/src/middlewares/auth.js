const jwt = require('jsonwebtoken');

// Middleware vérifiant la présence et la validité du token JWT
function verifierToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({ message: 'Accès refusé. Aucun jeton fourni.' });
  }

  // Format attendu: "Bearer <token>"
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'race_apple_secret_key_2026_sn');
    req.user = decoded; // { id, email, role }
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Jeton invalide ou expiré.' });
  }
}

// Middleware réservant l'accès aux administrateurs
function exigerAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Accès strictement réservé aux administrateurs.' });
  }
  next();
}

module.exports = {
  verifierToken,
  exigerAdmin,
};
