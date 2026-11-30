import { randomInt, randomUUID } from 'node:crypto';
import { pool, query } from '../config/database.js';

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export async function getAssignmentOverview(req, res, next) {
  try {
    const [config, counts, groups] = await Promise.all([
      query(`SELECT valeur FROM configurations WHERE cle = 'filleuls_par_parrain'`),
      query(`SELECT
        (SELECT COUNT(*)::int FROM filleuls) AS total_filleuls,
        (SELECT COUNT(*)::int FROM parrains) AS total_parrains,
        (SELECT COUNT(*)::int FROM affectations) AS total_affectes`),
      query(`SELECT
          a.groupe_code,
          p.id AS parrain_id, p.prenom AS parrain_prenom, p.nom AS parrain_nom,
          p.email AS parrain_email, p.telephone AS parrain_telephone,
          p.formation, p.niveau_etude, p.ufr,
          COUNT(a.filleul_id)::int AS total_filleuls,
          COALESCE(json_agg(json_build_object(
            'id', f.id, 'prenom', f.prenom, 'nom', f.nom,
            'filiere', f.filiere, 'code_consultation', f.code_consultation
          ) ORDER BY f.nom, f.prenom), '[]'::json) AS filleuls
        FROM affectations a
        JOIN parrains p ON p.id = a.parrain_id
        JOIN filleuls f ON f.id = a.filleul_id
        GROUP BY a.groupe_code, p.id
        ORDER BY a.groupe_code ASC`)
    ]);

    const totalFilleuls = counts.rows[0].total_filleuls;
    const totalParrains = counts.rows[0].total_parrains;
    const totalAffectes = counts.rows[0].total_affectes;
    const capacity = config.rows[0]?.valeur ? Number(config.rows[0].valeur) : null;

    res.json({
      success: true,
      config: { filleuls_par_parrain: capacity },
      stats: {
        total_filleuls: totalFilleuls,
        total_parrains: totalParrains,
        total_affectes: totalAffectes,
        non_affectes: Math.max(0, totalFilleuls - totalAffectes),
        capacite_totale: capacity ? capacity * totalParrains : 0,
      },
      groupes: groups.rows,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAssignmentCapacity(req, res, next) {
  try {
    const capacity = Number(req.body.filleuls_par_parrain);
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 100) {
      return res.status(400).json({
        success: false,
        message: 'Le nombre de filleuls par parrain doit être un entier compris entre 1 et 100.',
      });
    }

    const current = await query(
      `SELECT COALESCE(MAX(group_size), 0)::int AS max_group_size
       FROM (SELECT COUNT(*) AS group_size FROM affectations GROUP BY parrain_id) groups_by_parrain`
    );
    if (current.rows[0].max_group_size > capacity) {
      return res.status(409).json({
        success: false,
        message: `Un groupe contient déjà ${current.rows[0].max_group_size} filleuls. La capacité ne peut pas être inférieure à cette valeur. Relancez un tirage après confirmation si vous souhaitez réorganiser les groupes.`,
      });
    }

    await query(
      `INSERT INTO configurations (cle, valeur, updated_at)
       VALUES ('filleuls_par_parrain', $1, CURRENT_TIMESTAMP)
       ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur, updated_at = CURRENT_TIMESTAMP`,
      [String(capacity)]
    );

    res.json({
      success: true,
      message: `La capacité est maintenant de ${capacity} filleul(s) par parrain.`,
      filleuls_par_parrain: capacity,
    });
  } catch (error) {
    next(error);
  }
}

export async function generateRandomAssignments(req, res, next) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Empêche deux tirages simultanés depuis plusieurs sessions administrateur.
    await client.query(`SELECT pg_advisory_xact_lock(hashtext('parrainage_ugb_affectations'))`);

    const config = await client.query(
      `SELECT valeur FROM configurations WHERE cle = 'filleuls_par_parrain' FOR UPDATE`
    );
    const capacity = Number(config.rows[0]?.valeur);
    if (!Number.isInteger(capacity) || capacity < 1) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: 'Définissez d’abord le nombre maximal de filleuls par parrain.',
      });
    }

    const filleulsResult = await client.query(
      `SELECT id FROM filleuls ORDER BY created_at ASC FOR UPDATE`
    );
    const parrainsResult = await client.query(
      `SELECT id FROM parrains ORDER BY created_at ASC FOR UPDATE`
    );
    const filleuls = shuffle(filleulsResult.rows);
    const parrains = shuffle(parrainsResult.rows);

    if (!filleuls.length) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Aucun filleul inscrit pour le moment.' });
    }
    if (!parrains.length) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Aucun parrain inscrit pour le moment.' });
    }

    const maxCapacity = parrains.length * capacity;
    if (filleuls.length > maxCapacity) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        success: false,
        code: 'CAPACITY_EXCEEDED',
        message: `Capacité insuffisante : ${filleuls.length} filleuls pour ${parrains.length} parrains, avec ${capacity} place(s) par parrain. Capacité totale : ${maxCapacity}. Augmentez la capacité ou inscrivez davantage de parrains.`,
        stats: {
          total_filleuls: filleuls.length,
          total_parrains: parrains.length,
          capacite_par_parrain: capacity,
          capacite_totale: maxCapacity,
          places_manquantes: filleuls.length - maxCapacity,
        },
      });
    }

    const existing = await client.query('SELECT COUNT(*)::int AS total FROM affectations');
    const hasExisting = existing.rows[0].total > 0;
    if (hasExisting && req.body.remplacer !== true) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        success: false,
        code: 'ASSIGNMENTS_EXIST',
        message: 'Un tirage existe déjà. Confirmez son remplacement pour effectuer un nouveau tirage aléatoire.',
      });
    }

    if (hasExisting) await client.query('DELETE FROM affectations');

    const batchId = randomUUID();
    let cursor = 0;
    let groupNumber = 1;

    for (const parrain of parrains) {
      if (cursor >= filleuls.length) break;
      const groupMembers = filleuls.slice(cursor, cursor + capacity);
      cursor += groupMembers.length;
      const groupCode = `UGB26-GRP-${String(groupNumber).padStart(3, '0')}`;
      groupNumber += 1;

      for (const filleul of groupMembers) {
        await client.query(
          `INSERT INTO affectations (filleul_id, parrain_id, groupe_code, batch_id)
           VALUES ($1, $2, $3, $4)`,
          [filleul.id, parrain.id, groupCode, batchId]
        );
      }
    }

    await client.query('COMMIT');

    const result = await query(
      `SELECT
          a.groupe_code,
          p.id AS parrain_id, p.prenom AS parrain_prenom, p.nom AS parrain_nom,
          p.email AS parrain_email, p.telephone AS parrain_telephone,
          p.formation, p.niveau_etude, p.ufr,
          COUNT(a.filleul_id)::int AS total_filleuls,
          COALESCE(json_agg(json_build_object(
            'id', f.id, 'prenom', f.prenom, 'nom', f.nom,
            'filiere', f.filiere, 'code_consultation', f.code_consultation
          ) ORDER BY f.nom, f.prenom), '[]'::json) AS filleuls
       FROM affectations a
       JOIN parrains p ON p.id = a.parrain_id
       JOIN filleuls f ON f.id = a.filleul_id
       WHERE a.batch_id = $1
       GROUP BY a.groupe_code, p.id
       ORDER BY a.groupe_code ASC`,
      [batchId]
    );

    res.json({
      success: true,
      message: 'Le tirage au sort a été effectué avec succès.',
      batch_id: batchId,
      stats: {
        total_filleuls: filleuls.length,
        total_parrains: parrains.length,
        total_groupes: result.rows.length,
        capacite_par_parrain: capacity,
      },
      groupes: result.rows,
    });
  } catch (error) {
    try { await client.query('ROLLBACK'); } catch {}
    next(error);
  } finally {
    client.release();
  }
}
