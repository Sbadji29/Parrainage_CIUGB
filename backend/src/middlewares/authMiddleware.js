import jwt from 'jsonwebtoken';

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : req.cookies?.token;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Accès non autorisé : aucun jeton d\'authentification fourni.',
    });
  }

  const jwtSecret = process.env.JWT_SECRET || 'ugb_club_info_secret_key_2026_super_secure_token';

  jwt.verify(token, jwtSecret, (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: 'Jeton invalide ou expiré. Veuillez vous reconnecter.',
      });
    }

    req.admin = user;
    next();
  });
}

