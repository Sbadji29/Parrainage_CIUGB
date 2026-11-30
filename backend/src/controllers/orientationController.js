import { query } from '../config/database.js';

/**
 * Récupère les configurations d'orientation publiques
 */
export async function getOrientationConfig(req, res, next) {
  try {
    const configsResult = await query(
      `SELECT cle, valeur FROM configurations 
       WHERE cle IN ('orientation_date', 'orientation_heure', 'orientation_fuseau', 'countdown_actif', 'orientations_publiees')`
    );

    const configMap = {};
    configsResult.rows.forEach((r) => {
      configMap[r.cle] = r.valeur;
    });

    const dateStr = configMap['orientation_date'] || '';
    const heureStr = configMap['orientation_heure'] || '';
    const fuseau = configMap['orientation_fuseau'] || 'Africa/Dakar';
    const countdownActif = configMap['countdown_actif'] === 'true';
    const orientationsPubliees = configMap['orientations_publiees'] === 'true';

    // Calcul de la date cible dans le fuseau Africa/Dakar
    const targetIsoString = dateStr && heureStr ? `${dateStr}T${heureStr}:00Z` : '';
    const targetDate = targetIsoString ? new Date(targetIsoString) : null;
    const currentDate = new Date();

    const hasValidTarget = Boolean(targetDate && !Number.isNaN(targetDate.getTime()));
    const isDateReached = hasValidTarget && currentDate >= targetDate;
    const isAccessible = orientationsPubliees && isDateReached;

    res.json({
      success: true,
      config: {
        orientation_date: dateStr,
        orientation_heure: heureStr,
        orientation_fuseau: fuseau,
        countdown_actif: countdownActif && hasValidTarget,
        orientations_publiees: orientationsPubliees,
        target_timestamp: hasValidTarget ? targetDate.toISOString() : null,
        server_timestamp: currentDate.toISOString(),
        is_date_reached: isDateReached,
        is_accessible: isAccessible,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Consultation individuelle d'un résultat d'orientation par code unique
 */
export async function consultResultByCode(req, res, next) {
  try {
    const rawCode = req.params.code;
    if (!rawCode || !rawCode.trim()) {
      return res.status(400).json({
        success: false,
        status_code: 'INVALID_CODE',
        message: 'Veuillez saisir un code de consultation valide.',
      });
    }

    const code = rawCode.trim().toUpperCase();

    // 1. Vérification de l'état de publication côté serveur
    const pubCheck = await query(
      `SELECT cle, valeur FROM configurations 
       WHERE cle IN ('orientation_date', 'orientation_heure', 'orientations_publiees')`
    );

    const configMap = {};
    pubCheck.rows.forEach((r) => {
      configMap[r.cle] = r.valeur;
    });

    const dateStr = configMap['orientation_date'] || '';
    const heureStr = configMap['orientation_heure'] || '';
    const isPublished = configMap['orientations_publiees'] === 'true';

    const targetDate = dateStr && heureStr ? new Date(`${dateStr}T${heureStr}:00Z`) : null;
    const isDateReached = Boolean(targetDate && !Number.isNaN(targetDate.getTime()) && new Date() >= targetDate);

    if (!isPublished || !isDateReached) {
      return res.status(403).json({
        success: false,
        status_code: 'NOT_PUBLISHED',
        message: 'Les résultats d\'orientation ne sont pas encore publiés officiellement.',
      });
    }

    // 2. Recherche du filleul correspondant au code
    const filleulResult = await query(
      `SELECT f.id, f.prenom, f.nom, f.filiere, f.code_consultation,
              o.id as orientation_id, o.resultat, o.statut, o.updated_at,
              a.groupe_code, p.id AS parrain_id,
              p.prenom AS parrain_prenom, p.nom AS parrain_nom,
              p.telephone AS parrain_telephone, p.email AS parrain_email,
              p.formation AS parrain_formation, p.niveau_etude AS parrain_niveau,
              p.ufr AS parrain_ufr
       FROM filleuls f
       LEFT JOIN orientations o ON f.id = o.filleul_id
       LEFT JOIN affectations a ON a.filleul_id = f.id
       LEFT JOIN parrains p ON p.id = a.parrain_id
       WHERE UPPER(f.code_consultation) = $1`,
      [code]
    );

    if (filleulResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        status_code: 'NOT_FOUND',
        message: 'Code de consultation introuvable. Veuillez vérifier votre saisie.',
      });
    }

    const row = filleulResult.rows[0];

    // 3. Vérification de la disponibilité du résultat pour ce filleul
    if ((!row.orientation_id || !row.resultat || row.statut === 'en_attente') && !row.parrain_id) {
      return res.json({
        success: true,
        status_code: 'PENDING',
        message: 'Votre résultat d\'orientation est en cours de finalisation par la commission.',
        data: {
          prenom: row.prenom,
          nom: row.nom,
          filiere: row.filiere,
          code_consultation: row.code_consultation,
        },
      });
    }

    // 4. Résultat publié et disponible
    return res.json({
      success: true,
      status_code: 'PUBLISHED',
      message: 'Résultat d\'orientation disponible.',
      data: {
        prenom: row.prenom,
        nom: row.nom,
        filiere: row.filiere,
        code_consultation: row.code_consultation,
        resultat: row.resultat || null,
        statut: row.statut || 'affecte',
        date_publication: row.updated_at,
        groupe_code: row.groupe_code,
        parrain: row.parrain_id ? {
          prenom: row.parrain_prenom,
          nom: row.parrain_nom,
          telephone: row.parrain_telephone,
          email: row.parrain_email,
          formation: row.parrain_formation,
          niveau_etude: row.parrain_niveau,
          ufr: row.parrain_ufr,
        } : null,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * [Admin] Liste des filleuls avec leurs orientations
 */
export async function getAdminOrientations(req, res, next) {
  try {
    const { search, filiere, statut } = req.query;

    const conditions = [];
    const params = [];
    let paramIndex = 1;

    if (search && search.trim()) {
      const p = `%${search.trim().toLowerCase()}%`;
      conditions.push(
        `(LOWER(f.prenom) LIKE $${paramIndex} OR LOWER(f.nom) LIKE $${paramIndex} OR LOWER(f.code_consultation) LIKE $${paramIndex} OR LOWER(f.email) LIKE $${paramIndex})`
      );
      params.push(p);
      paramIndex++;
    }

    if (filiere && ['MASS', 'MPI'].includes(filiere.toUpperCase())) {
      conditions.push(`f.filiere = $${paramIndex}`);
      params.push(filiere.toUpperCase());
      paramIndex++;
    }

    if (statut && statut.trim()) {
      if (statut === 'sans_resultat') {
        conditions.push(`o.id IS NULL`);
      } else {
        conditions.push(`o.statut = $${paramIndex}`);
        params.push(statut.trim());
        paramIndex++;
      }
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await query(
      `SELECT f.id as filleul_id, f.prenom, f.nom, f.email, f.telephone, f.filiere, f.code_consultation,
              o.id as orientation_id, o.resultat, o.statut, o.updated_at,
              a.groupe_code, p.id AS parrain_id,
              p.prenom AS parrain_prenom, p.nom AS parrain_nom
       FROM filleuls f
       LEFT JOIN orientations o ON f.id = o.filleul_id
       LEFT JOIN affectations a ON a.filleul_id = f.id
       LEFT JOIN parrains p ON p.id = a.parrain_id
       ${whereClause}
       ORDER BY f.created_at DESC`,
      params
    );

    res.json({
      success: true,
      orientations: result.rows,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * [Admin] Enregistrer ou mettre à jour le résultat d'un filleul
 */
export async function saveOrientationResult(req, res, next) {
  try {
    const { filleul_id, resultat, statut = 'publie' } = req.body;

    if (!filleul_id || !resultat || !resultat.trim()) {
      return res.status(400).json({
        success: false,
        message: 'L\'identifiant du filleul et le libellé du résultat sont obligatoires.',
      });
    }

    // Vérifier l'existence du filleul
    const checkFilleul = await query('SELECT id, prenom, nom FROM filleuls WHERE id = $1', [
      filleul_id,
    ]);

    if (checkFilleul.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Filleul introuvable.',
      });
    }

    const upsertResult = await query(
      `INSERT INTO orientations (filleul_id, resultat, statut, updated_at)
       VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
       ON CONFLICT (filleul_id)
       DO UPDATE SET resultat = EXCLUDED.resultat, statut = EXCLUDED.statut, updated_at = CURRENT_TIMESTAMP
       RETURNING id, filleul_id, resultat, statut, updated_at`,
      [filleul_id, resultat.trim(), statut]
    );

    res.json({
      success: true,
      message: 'Résultat d\'orientation enregistré avec succès.',
      orientation: upsertResult.rows[0],
    });
  } catch (error) {
    next(error);
  }
}

/**
 * [Admin] Activer ou désactiver la publication globale des orientations
 */
export async function togglePublication(req, res, next) {
  try {
    const { publie } = req.body;
    const valeur = publie === true || publie === 'true' ? 'true' : 'false';

    await query(
      `INSERT INTO configurations (cle, valeur, updated_at)
       VALUES ('orientations_publiees', $1, CURRENT_TIMESTAMP)
       ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur, updated_at = CURRENT_TIMESTAMP`,
      [valeur]
    );

    res.json({
      success: true,
      message: `Publication globale des orientations ${valeur === 'true' ? 'activée' : 'désactivée'}.`,
      orientations_publiees: valeur === 'true',
    });
  } catch (error) {
    next(error);
  }
}

