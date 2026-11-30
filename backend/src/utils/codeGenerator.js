import crypto from 'crypto';

/**
 * Génère un code unique de consultation pour un filleul
 * Format: UGB26-[FILIERE]-[12 CARACTERES HEXADECIMAUX]
 * Exemple: UGB26-MASS-A1B2C3D4E5F6
 */
export function generateConsultationCode(filiere = 'UGB') {
  const cleanFiliere = filiere.toUpperCase().trim();
  const randomChars = crypto.randomBytes(6).toString('hex').toUpperCase(); // 12 caractères hexadécimaux
  return `UGB26-${cleanFiliere}-${randomChars}`;
}

