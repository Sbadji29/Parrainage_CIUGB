import { query } from '../config/database.js';

/**
 * Récupère les statistiques réelles et consolidées depuis PostgreSQL
 */
export async function getAdminStats(req, res, next) {
  try {
    // 1. Total filleuls et parrains
    const totalFilleulsRes = await query('SELECT COUNT(*) as count FROM filleuls');
    const totalParrainsRes = await query('SELECT COUNT(*) as count FROM parrains');

    const totalFilleuls = parseInt(totalFilleulsRes.rows[0].count, 10);
    const totalParrains = parseInt(totalParrainsRes.rows[0].count, 10);

    // 2. Répartition par filière
    const filiereRes = await query(
      `SELECT filiere, COUNT(*) as count 
       FROM filleuls 
       GROUP BY filiere`
    );

    let totalMass = 0;
    let totalMpi = 0;

    filiereRes.rows.forEach((row) => {
      if (row.filiere === 'MASS') totalMass = parseInt(row.count, 10);
      if (row.filiere === 'MPI') totalMpi = parseInt(row.count, 10);
    });

    // 3. Répartition des parrains par niveau d'étude
    const parrainsNiveauRes = await query(
      `SELECT niveau_etude, COUNT(*) as count
       FROM parrains
       GROUP BY niveau_etude
       ORDER BY count DESC`
    );

    // 4. Dernières inscriptions filleuls (5)
    const recentFilleulsRes = await query(
      `SELECT id, prenom, nom, email, telephone, filiere, code_consultation, created_at, 'filleul' as type
       FROM filleuls
       ORDER BY created_at DESC
       LIMIT 5`
    );

    // 5. Dernières inscriptions parrains (5)
    const recentParrainsRes = await query(
      `SELECT id, prenom, nom, email, telephone, formation, niveau_etude, created_at, 'parrain' as type
       FROM parrains
       ORDER BY created_at DESC
       LIMIT 5`
    );

    // 6. Évolution des inscriptions (regroupées par jour sur les 14 derniers jours)
    const evolutionFilleulsRes = await query(
      `SELECT TO_CHAR(created_at, 'YYYY-MM-DD') as date, COUNT(*) as count
       FROM filleuls
       WHERE created_at >= CURRENT_DATE - INTERVAL '14 days'
       GROUP BY TO_CHAR(created_at, 'YYYY-MM-DD')
       ORDER BY date ASC`
    );

    const evolutionParrainsRes = await query(
      `SELECT TO_CHAR(created_at, 'YYYY-MM-DD') as date, COUNT(*) as count
       FROM parrains
       WHERE created_at >= CURRENT_DATE - INTERVAL '14 days'
       GROUP BY TO_CHAR(created_at, 'YYYY-MM-DD')
       ORDER BY date ASC`
    );

    // Fusion de l'évolution
    const datesMap = {};
    evolutionFilleulsRes.rows.forEach((r) => {
      datesMap[r.date] = { date: r.date, filleuls: parseInt(r.count, 10), parrains: 0 };
    });
    evolutionParrainsRes.rows.forEach((r) => {
      if (!datesMap[r.date]) {
        datesMap[r.date] = { date: r.date, filleuls: 0, parrains: parseInt(r.count, 10) };
      } else {
        datesMap[r.date].parrains = parseInt(r.count, 10);
      }
    });

    const evolutionData = Object.values(datesMap).sort((a, b) => a.date.localeCompare(b.date));

    // 7. Statut des orientations
    const orientationsCountRes = await query(
      `SELECT 
         COUNT(*) as total_results,
         COUNT(CASE WHEN statut = 'publie' THEN 1 END) as results_publies
       FROM orientations`
    );

    // 8. Configurations d'état
    const configsRes = await query(
      `SELECT cle, valeur FROM configurations 
       WHERE cle IN ('orientation_date', 'orientation_heure', 'countdown_actif', 'orientations_publiees')`
    );
    const configMap = {};
    configsRes.rows.forEach((c) => {
      configMap[c.cle] = c.valeur;
    });

    res.json({
      success: true,
      stats: {
        totalFilleuls,
        totalParrains,
        totalMass,
        totalMpi,
        totalOrientationsResults: parseInt(orientationsCountRes.rows[0].total_results || '0', 10),
        orientationsPublieesCount: parseInt(orientationsCountRes.rows[0].results_publies || '0', 10),
        recentFilleuls: recentFilleulsRes.rows,
        recentParrains: recentParrainsRes.rows,
        parrainsParNiveau: parrainsNiveauRes.rows.map((r) => ({
          niveau: r.niveau_etude,
          count: parseInt(r.count, 10),
        })),
        evolution: evolutionData,
        filiereDistribution: [
          { name: 'MASS', value: totalMass, color: '#DC2626' },
          { name: 'MPI', value: totalMpi, color: '#171717' },
        ],
        config: {
          orientation_date: configMap['orientation_date'] || '',
          orientation_heure: configMap['orientation_heure'] || '10:00',
          countdown_actif: configMap['countdown_actif'] === 'true',
          orientations_publiees: configMap['orientations_publiees'] === 'true',
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

