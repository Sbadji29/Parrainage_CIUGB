// Utilitaires de validation
export function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return typeof email === 'string' && re.test(email.trim());
}

export function isValidPhone(phone) {
  // Format international ou local (+221 77..., 77..., 78..., 70..., etc.)
  const cleaned = phone ? String(phone).replace(/[\s\-\(\)\.]/g, '') : '';
  return cleaned.length >= 8 && cleaned.length <= 16;
}

export function validateFilleul(req, res, next) {
  const { prenom, nom, email, telephone, filiere, sexe } = req.body;
  const errors = [];

  if (!prenom || typeof prenom !== 'string' || !prenom.trim()) {
    errors.push('Le prénom est obligatoire.');
  }

  if (!nom || typeof nom !== 'string' || !nom.trim()) {
    errors.push('Le nom est obligatoire.');
  }

  if (!email || !isValidEmail(email)) {
    errors.push('Une adresse e-mail valide est obligatoire.');
  }

  if (!telephone || !isValidPhone(telephone)) {
    errors.push('Un numéro de téléphone/WhatsApp valide est obligatoire.');
  }

  if (!filiere || !['MASS', 'MPI'].includes(String(filiere).toUpperCase().trim())) {
    errors.push('La filière est obligatoire et doit être soit MASS soit MPI.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Erreur de validation des champs.',
      errors,
    });
  }

  // Normalisation
  req.body.prenom = prenom.trim();
  req.body.nom = nom.trim();
  req.body.email = email.trim().toLowerCase();
  req.body.telephone = telephone.trim().replace(/[\s\-().]/g, '');
  req.body.filiere = filiere.trim().toUpperCase();
  req.body.sexe = sexe ? String(sexe).trim() : null;

  next();
}

export function validateParrain(req, res, next) {
  const { prenom, nom, email, telephone, formation, niveau_etude, ufr } = req.body;
  const errors = [];

  if (!prenom || typeof prenom !== 'string' || !prenom.trim()) {
    errors.push('Le prénom est obligatoire.');
  }

  if (!nom || typeof nom !== 'string' || !nom.trim()) {
    errors.push('Le nom est obligatoire.');
  }

  if (!email || !isValidEmail(email)) {
    errors.push('Une adresse e-mail valide est obligatoire.');
  }

  if (!telephone || !isValidPhone(telephone)) {
    errors.push('Un numéro de téléphone/WhatsApp valide est obligatoire.');
  }

  if (!formation || typeof formation !== 'string' || !formation.trim()) {
    errors.push('La formation ou filière est obligatoire.');
  }

  if (!niveau_etude || typeof niveau_etude !== 'string' || !niveau_etude.trim()) {
    errors.push('Le niveau d\'étude est obligatoire.');
  }

  if (!ufr || typeof ufr !== 'string' || !ufr.trim()) {
    errors.push('Le département / UFR est obligatoire.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Erreur de validation des données du parrain.',
      errors,
    });
  }

  req.body.prenom = prenom.trim();
  req.body.nom = nom.trim();
  req.body.email = email.trim().toLowerCase();
  req.body.telephone = telephone.trim().replace(/[\s\-().]/g, '');
  req.body.formation = formation.trim();
  req.body.niveau_etude = niveau_etude.trim();
  req.body.ufr = ufr.trim();

  next();
}

export function validateLogin(req, res, next) {
  const { email, password } = req.body;
  const errors = [];

  if (!email || !isValidEmail(email)) {
    errors.push('Une adresse e-mail valide est requise.');
  }

  if (!password || typeof password !== 'string' || !password.trim()) {
    errors.push('Le mot de passe est obligatoire.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Identifiants incomplets.',
      errors,
    });
  }

  req.body.email = email.trim().toLowerCase();
  next();
}

