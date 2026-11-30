import { query } from '../config/database.js';

/**
 * Inscription publique d'un parrain
 */
export async function registerParrain(req, res, next) {
  try {
    const { prenom, nom, email, telephone, formation, niveau_etude, ufr } = req.body;

    // Vérifier les doublons préalablement
    const existing = await query(
      'SELECT email, telephone FROM parrains WHERE email = $1 OR telephone = $2',
      [email, telephone]
    );

    if (existing.rows.length > 0) {
      const match = existing.rows[0];
      const field = match.email === email ? 'adresse e-mail' : 'numéro de téléphone';
      return res.status(409).json({
        success: false,
        message: `Cette ${field} est déjà enregistrée pour un parrain.`,
      });
    }

    const insertResult = await query(
      `INSERT INTO parrains (prenom, nom, email, telephone, formation, niveau_etude, ufr)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, prenom, nom, email, telephone, formation, niveau_etude, ufr, created_at`,
      [prenom, nom, email, telephone, formation, niveau_etude, ufr]
    );

    const newParrain = insertResult.rows[0];

    res.status(201).json({
      success: true,
      message: 'Inscription du parrain enregistrée avec succès.',
      parrain: {
        id: newParrain.id,
        prenom: newParrain.prenom,
        nom: newParrain.nom,
        email: newParrain.email,
        formation: newParrain.formation,
        niveau_etude: newParrain.niveau_etude,
        ufr: newParrain.ufr,
        created_at: newParrain.created_at,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Liste administrative des parrains avec pagination, recherche et filtres
 */
export async function getAdminParrains(req, res, next) {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '10', 10);
    const offset = (page - 1) * limit;

    const { search, niveau_etude, ufr } = req.query;

    const conditions = [];
    const params = [];
    let paramIndex = 1;

    if (search && search.trim()) {
      const searchPattern = `%${search.trim().toLowerCase()}%`;
      conditions.push(
        `(LOWER(prenom) LIKE $${paramIndex} OR LOWER(nom) LIKE $${paramIndex} OR LOWER(email) LIKE $${paramIndex} OR telephone LIKE $${paramIndex} OR LOWER(formation) LIKE $${paramIndex} OR LOWER(ufr) LIKE $${paramIndex})`
      );
      params.push(searchPattern);
      paramIndex++;
    }

    if (niveau_etude && niveau_etude.trim()) {
      conditions.push(`niveau_etude = $${paramIndex}`);
      params.push(niveau_etude.trim());
      paramIndex++;
    }

    if (ufr && ufr.trim()) {
      conditions.push(`LOWER(ufr) LIKE $${paramIndex}`);
      params.push(`%${ufr.trim().toLowerCase()}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await query(
      `SELECT COUNT(*) as total FROM parrains ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].total, 10);

    const queryParams = [...params, limit, offset];
    const itemsResult = await query(
      `SELECT id, prenom, nom, email, telephone, formation, niveau_etude, ufr, created_at
       FROM parrains
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      queryParams
    );

    res.json({
      success: true,
      parrains: itemsResult.rows,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Détails d'un parrain par ID
 */
export async function getParrainById(req, res, next) {
  try {
    const { id } = req.params;

    const result = await query(
      'SELECT id, prenom, nom, email, telephone, formation, niveau_etude, ufr, created_at FROM parrains WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Parrain introuvable.',
      });
    }

    res.json({
      success: true,
      parrain: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Suppression d'un parrain
 */
export async function deleteParrain(req, res, next) {
  try {
    const { id } = req.params;

    const check = await query('SELECT id, prenom, nom FROM parrains WHERE id = $1', [id]);
    if (check.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Parrain introuvable.',
      });
    }

    await query('DELETE FROM parrains WHERE id = $1', [id]);

    res.json({
      success: true,
      message: `Le parrain ${check.rows[0].prenom} ${check.rows[0].nom} a été supprimé avec succès.`,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Export CSV de tous les parrains
 */
export async function exportParrainsCsv(req, res, next) {
  try {
    const result = await query(
      `SELECT prenom, nom, email, telephone, formation, niveau_etude, ufr, created_at
       FROM parrains
       ORDER BY created_at DESC`
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
}

