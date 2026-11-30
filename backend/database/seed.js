import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { query, initDatabase, pool } from '../src/config/database.js';

const envPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env');
dotenv.config({ path: envPath });

export async function runSeed() {
  await initDatabase();

  const adminName = process.env.INITIAL_ADMIN_NAME || 'Administrateur Club Informatique';
  const adminEmail = (process.env.INITIAL_ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD || '';

  if (!adminEmail) {
    throw new Error('INITIAL_ADMIN_EMAIL doit être renseigné dans backend/.env.');
  }

  const existingAdmin = await query(
    'SELECT id FROM administrateurs WHERE LOWER(email) = LOWER($1)',
    [adminEmail]
  );

  if (existingAdmin.rows.length === 0) {
    if (adminPassword.length < 12 || adminPassword.startsWith('CHANGE_ME')) {
      throw new Error(
        'Définissez INITIAL_ADMIN_PASSWORD dans backend/.env avec un mot de passe personnel d’au moins 12 caractères.'
      );
    }

    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await query(
      `INSERT INTO administrateurs (nom, email, password_hash)
       VALUES ($1, $2, $3)`,
      [adminName, adminEmail, passwordHash]
    );
    console.log(`Compte administrateur initial créé : ${adminEmail}`);
  } else {
    console.log(`Compte administrateur existant conservé : ${adminEmail}`);
  }

  // Nettoyage des valeurs fictives introduites par l'ancien seed du prototype.
  await query(
    `UPDATE configurations SET valeur = '', updated_at = CURRENT_TIMESTAMP
     WHERE cle = 'orientation_date' AND valeur = '2026-12-15'`
  );
  await query(
    `UPDATE configurations SET valeur = 'false', updated_at = CURRENT_TIMESTAMP
     WHERE cle = 'countdown_actif' AND valeur = 'true'
       AND EXISTS (SELECT 1 FROM configurations WHERE cle = 'orientation_date' AND valeur = '')`
  );
  await query(
    `UPDATE configurations SET valeur = '', updated_at = CURRENT_TIMESTAMP
     WHERE (cle = 'contact_email' AND valeur = 'contact@clubinfo-ugb.sn')
        OR (cle = 'contact_telephone' AND valeur = '+221 77 000 00 00')`
  );

  // Les valeurs par défaut ne remplacent jamais les paramètres déjà configurés.
  const defaultConfigs = [
    ['programme_nom', 'Programme de Parrainage Club Informatique UGB'],
    ['programme_annee', '2026'],
    [
      'programme_description',
      'Plateforme du Club Informatique UGB pour accompagner les nouveaux bacheliers orientés en MASS et MPI.',
    ],
    ['contact_email', ''],
    ['contact_telephone', ''],
    ['orientation_date', ''],
    ['orientation_heure', '10:00'],
    ['orientation_fuseau', 'Africa/Dakar'],
    ['countdown_actif', 'false'],
    ['orientations_publiees', 'false'],
    ['filleuls_par_parrain', ''],
  ];

  for (const [key, value] of defaultConfigs) {
    await query(
      `INSERT INTO configurations (cle, valeur, updated_at)
       VALUES ($1, $2, CURRENT_TIMESTAMP)
       ON CONFLICT (cle) DO NOTHING`,
      [key, value]
    );
  }

  console.log('Configuration initiale vérifiée.');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  runSeed()
    .catch((error) => {
      console.error('Échec de l’initialisation :', error.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
