export function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Ressource non trouvée : ${req.method} ${req.originalUrl}`,
  });
}

export function globalErrorHandler(err, req, res, next) {
  console.error('Erreur API non interceptée :', err);

  if (err.message === 'Origine non autorisée par la politique CORS.') {
    return res.status(403).json({ success: false, message: err.message });
  }

  // Erreur de contrainte d'unicité PostgreSQL (23505)
  if (err.code === '23505') {
    let field = 'Cette information';
    if (err.detail && err.detail.includes('email')) {
      field = 'Cette adresse e-mail';
    } else if (err.detail && err.detail.includes('telephone')) {
      field = 'Ce numéro de téléphone';
    } else if (err.detail && err.detail.includes('code_consultation')) {
      field = 'Ce code de consultation';
    }

    return res.status(409).json({
      success: false,
      message: `${field} est déjà enregistré(e) sur la plateforme.`,
      detail: err.detail,
    });
  }

  // Erreur de clé étrangère PostgreSQL (23503)
  if (err.code === '23503') {
    return res.status(400).json({
      success: false,
      message: 'Référence introuvable ou invalide dans la base de données.',
    });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Une erreur interne est survenue sur le serveur.';

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  });
}

