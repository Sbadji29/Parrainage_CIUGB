import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDatabase, pool } from '../src/config/database.js';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envPath = path.join(backendDir, '.env');
const legacyPath = path.join(backendDir, 'database', 'local_dev_db.json');
dotenv.config({ path: envPath });

async function migrate() {
  if (!fs.existsSync(legacyPath)) {
    console.log('Aucun ancien fichier local_dev_db.json trouvé.');
    return;
  }

  await initDatabase();
  const legacy = JSON.parse(fs.readFileSync(legacyPath, 'utf8'));
  const client = await pool.connect();
  const filleulIdMap = new Map();

  try {
    await client.query('BEGIN');

    for (const item of legacy.filleuls || []) {
      await client.query(
        `INSERT INTO filleuls
          (id, prenom, nom, email, telephone, sexe, filiere, code_consultation, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT DO NOTHING`,
        [item.id, item.prenom, item.nom, String(item.email).toLowerCase(), item.telephone,
          item.sexe || null, item.filiere, item.code_consultation, item.created_at || new Date()]
      );
      const existing = await client.query(
        'SELECT id FROM filleuls WHERE LOWER(email) = LOWER($1) OR telephone = $2 LIMIT 1',
        [item.email, item.telephone]
      );
      if (existing.rows[0]) filleulIdMap.set(item.id, existing.rows[0].id);
    }

    for (const item of legacy.parrains || []) {
      await client.query(
        `INSERT INTO parrains
          (id, prenom, nom, email, telephone, formation, niveau_etude, ufr, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT DO NOTHING`,
        [item.id, item.prenom, item.nom, String(item.email).toLowerCase(), item.telephone,
          item.formation, item.niveau_etude, item.ufr, item.created_at || new Date()]
      );
    }

    for (const item of legacy.orientations || []) {
      const filleulId = filleulIdMap.get(item.filleul_id);
      if (!filleulId) continue;
      await client.query(
        `INSERT INTO orientations (id, filleul_id, resultat, statut, updated_at)
         VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (filleul_id) DO NOTHING`,
        [item.id, filleulId, item.resultat, item.statut || 'en_attente', item.updated_at || new Date()]
      );
    }

    const configEntries = Object.values(legacy.configurations || {});
    for (const item of configEntries) {
      if (!item?.cle || item.valeur === undefined) continue;
      if (
        (item.cle === 'orientation_date' && item.valeur === '2026-12-15') ||
        (item.cle === 'contact_email' && item.valeur === 'contact@clubinfo-ugb.sn') ||
        (item.cle === 'contact_telephone' && item.valeur === '+221 77 000 00 00') ||
        (item.cle === 'countdown_actif' && item.valeur === 'true')
      ) continue;

      await client.query(
        `INSERT INTO configurations (cle, valeur, updated_at)
         VALUES ($1,$2,$3)
         ON CONFLICT (cle) DO NOTHING`,
        [item.cle, String(item.valeur), item.updated_at || new Date()]
      );
    }

    await client.query('COMMIT');
    console.log('Migration locale terminée. Les comptes administrateurs ne sont pas migrés : ils doivent être recréés via backend/.env.');
    console.log(`Filleuls traités : ${(legacy.filleuls || []).length}`);
    console.log(`Parrains traités : ${(legacy.parrains || []).length}`);
    console.log(`Orientations traitées : ${(legacy.orientations || []).length}`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

migrate()
  .catch((error) => {
    console.error('Échec de la migration des anciennes données :', error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
