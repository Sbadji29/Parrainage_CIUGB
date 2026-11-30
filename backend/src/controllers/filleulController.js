import { query } from '../config/database.js';
import { generateConsultationCode } from '../utils/codeGenerator.js';

/**
 * Inscription publique d'un filleul
 */
export async function registerFilleul(req, res, next) {
  try {
    const { prenom, nom, email, telephone, filiere, sexe } = req.body;

    // Vérifier les doublons préalablement
    const existing = await query(
      'SELECT email, telephone FROM filleuls WHERE email = $1 OR telephone = $2',
      [email, telephone]
    );

    if (existing.rows.length > 0) {
      const match = existing.rows[0];
      const field = match.email === email ? 'adresse e-mail' : 'numéro de téléphone';
      return res.status(409).json({
        success: false,
        message: `Cette ${field} est déjà enregistrée pour un filleul.`,
      });
    }

    // Génération d'un code unique
    let code = generateConsultationCode(filiere);
    let codeExists = true;
    let attempts = 0;

    while (codeExists && attempts < 5) {
      const codeCheck = await query(
        'SELECT id FROM filleuls WHERE code_consultation = $1',
        [code]
      );
      if (codeCheck.rows.length === 0) {
        codeExists = false;
      } else {
        code = generateConsultationCode(filiere);
        attempts++;
      }
    }

    const insertResult = await query(
      `INSERT INTO filleuls (prenom, nom, email, telephone, filiere, sexe, code_consultation)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, prenom, nom, email, telephone, filiere, sexe, code_consultation, created_at`,
      [prenom, nom, email, telephone, filiere, sexe, code]
    );

    const newFilleul = insertResult.rows[0];

    res.status(201).json({
      success: true,
      message: 'Inscription enregistrée avec succès.',
      filleul: {
        id: newFilleul.id,
        prenom: newFilleul.prenom,
        nom: newFilleul.nom,
        email: newFilleul.email,
        filiere: newFilleul.filiere,
        code_consultation: newFilleul.code_consultation,
        created_at: newFilleul.created_at,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Liste administrative des filleuls avec pagination, recherche et filtres
 */
export async function getAdminFilleuls(req, res, next) {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '10', 10);
    const offset = (page - 1) * limit;

    const { search, filiere } = req.query;

    const conditions = [];
    const params = [];
    let paramIndex = 1;

    if (search && search.trim()) {
      const searchPattern = `%${search.trim().toLowerCase()}%`;
      conditions.push(
        `(LOWER(prenom) LIKE $${paramIndex} OR LOWER(nom) LIKE $${paramIndex} OR LOWER(email) LIKE $${paramIndex} OR telephone LIKE $${paramIndex} OR LOWER(code_consultation) LIKE $${paramIndex})`
      );
      params.push(searchPattern);
      paramIndex++;
    }

    if (filiere && ['MASS', 'MPI'].includes(filiere.toUpperCase())) {
      conditions.push(`filiere = $${paramIndex}`);
      params.push(filiere.toUpperCase());
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Total count
    const countResult = await query(
      `SELECT COUNT(*) as total FROM filleuls ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].total, 10);

    // Paginated items
    const queryParams = [...params, limit, offset];
    const itemsResult = await query(
      `SELECT f.id, f.prenom, f.nom, f.email, f.telephone, f.filiere, f.sexe, f.code_consultation, f.created_at,
              o.resultat as orientation_resultat, o.statut as orientation_statut
       FROM filleuls f
       LEFT JOIN orientations o ON f.id = o.filleul_id
       ${whereClause}
       ORDER BY f.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      queryParams
    );

    res.json({
      success: true,
      filleuls: itemsResult.rows,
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
 * Détails d'un filleul par ID
 */
export async function getFilleulById(req, res, next) {
  try {
    const { id } = req.params;

    const result = await query(
      `SELECT f.*, o.resultat as orientation_resultat, o.statut as orientation_statut, o.updated_at as orientation_date
       FROM filleuls f
       LEFT JOIN orientations o ON f.id = o.filleul_id
       WHERE f.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Filleul introuvable.',
      });
    }

    res.json({
      success: true,
      filleul: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Suppression d'un filleul
 */
export async function deleteFilleul(req, res, next) {
  try {
    const { id } = req.params;

    const check = await query('SELECT id, prenom, nom FROM filleuls WHERE id = $1', [id]);
    if (check.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Filleul introuvable.',
      });
    }

    await query('DELETE FROM filleuls WHERE id = $1', [id]);

    res.json({
      success: true,
      message: `Le filleul ${check.rows[0].prenom} ${check.rows[0].nom} a été supprimé avec succès.`,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Export CSV de tous les filleuls
 */
export async function exportFilleulsCsv(req, res, next) {
  try {
    const result = await query(
      `SELECT f.prenom, f.nom, f.email, f.telephone, f.filiere, f.sexe, f.code_consultation, f.created_at,
              o.resultat as orientation_resultat, o.statut as orientation_statut
       FROM filleuls f
       LEFT JOIN orientations o ON f.id = o.filleul_id
       ORDER BY f.created_at DESC`
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
}

