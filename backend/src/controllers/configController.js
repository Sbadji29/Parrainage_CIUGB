import { query } from '../config/database.js';

/**
 * Récupère les informations et statistiques publiques du programme
 */
export async function getPublicConfig(req, res, next) {
  try {
    const configResult = await query(
      `SELECT cle, valeur FROM configurations 
       WHERE cle IN ('programme_nom', 'programme_annee', 'programme_description', 'contact_email', 'contact_telephone', 'orientation_date', 'orientation_heure', 'orientation_fuseau', 'countdown_actif', 'orientations_publiees')`
    );

    const config = {};
    configResult.rows.forEach((r) => {
      config[r.cle] = r.valeur;
    });

    // Statistiques publiques directes de la base
    const totalFilleulsRes = await query('SELECT COUNT(*) as count FROM filleuls');
    const totalParrainsRes = await query('SELECT COUNT(*) as count FROM parrains');
    const totalMassRes = await query("SELECT COUNT(*) as count FROM filleuls WHERE filiere = 'MASS'");
    const totalMpiRes = await query("SELECT COUNT(*) as count FROM filleuls WHERE filiere = 'MPI'");

    res.json({
      success: true,
      programme: {
        nom: config['programme_nom'] || 'Programme de Parrainage Club Informatique UGB',
        annee: config['programme_annee'] || '2026',
        description:
          config['programme_description'] ||
          'Plateforme officielle pour guider les nouveaux bacheliers de l\'UGB.',
        contact_email: config['contact_email'] || '',
        contact_telephone: config['contact_telephone'] || '',
      },
      orientation: {
        date: config['orientation_date'] || '',
        heure: config['orientation_heure'] || '',
        fuseau: config['orientation_fuseau'] || 'Africa/Dakar',
        countdown_actif: config['countdown_actif'] === 'true' && Boolean(config['orientation_date']) && Boolean(config['orientation_heure']),
        orientations_publiees: config['orientations_publiees'] === 'true',
      },
      stats: {
        totalFilleuls: parseInt(totalFilleulsRes.rows[0].count, 10),
        totalParrains: parseInt(totalParrainsRes.rows[0].count, 10),
        totalMass: parseInt(totalMassRes.rows[0].count, 10),
        totalMpi: parseInt(totalMpiRes.rows[0].count, 10),
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * [Admin] Met à jour les configurations du compte à rebours et des orientations
 */
export async function updateOrientationConfig(req, res, next) {
  try {
    const { orientation_date, orientation_heure, orientation_fuseau, countdown_actif, orientations_publiees } =
      req.body;

    const updates = [];
    const dateValue = orientation_date === undefined ? undefined : String(orientation_date).trim();
    const timeValue = orientation_heure === undefined ? undefined : String(orientation_heure).trim();

    if (dateValue !== undefined && dateValue !== '') {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
        return res.status(400).json({ success: false, message: 'La date doit respecter le format AAAA-MM-JJ.' });
      }
      const parsedDate = new Date(`${dateValue}T00:00:00Z`);
      if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== dateValue) {
        return res.status(400).json({ success: false, message: 'La date indiquée n’est pas valide.' });
      }
    }
    if (orientation_fuseau !== undefined && orientation_fuseau !== 'Africa/Dakar') {
      return res.status(400).json({ success: false, message: 'Le fuseau horaire officiel du programme est Africa/Dakar.' });
    }
    if (timeValue !== undefined && timeValue !== '' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(timeValue)) {
      return res.status(400).json({ success: false, message: 'L’heure doit respecter le format HH:MM.' });
    }

    const currentConfig = await query(
      `SELECT cle, valeur FROM configurations WHERE cle IN ('orientation_date', 'orientation_heure')`
    );
    const currentValues = Object.fromEntries(currentConfig.rows.map((row) => [row.cle, row.valeur]));
    const effectiveDate = dateValue === undefined ? currentValues.orientation_date || '' : dateValue;
    const effectiveTime = timeValue === undefined ? currentValues.orientation_heure || '' : timeValue;

    if (countdown_actif === true && (!effectiveDate || !effectiveTime)) {
      return res.status(400).json({
        success: false,
        message: 'Définissez une date et une heure avant d’activer le compte à rebours.',
      });
    }

    if (dateValue !== undefined) updates.push(['orientation_date', dateValue]);
    if (timeValue !== undefined) updates.push(['orientation_heure', timeValue]);
    if (orientation_fuseau !== undefined) updates.push(['orientation_fuseau', String(orientation_fuseau)]);
    if (countdown_actif !== undefined) updates.push(['countdown_actif', countdown_actif === true ? 'true' : 'false']);
    if (orientations_publiees !== undefined) updates.push(['orientations_publiees', orientations_publiees === true ? 'true' : 'false']);

    for (const [cle, valeur] of updates) {
      await query(
        `INSERT INTO configurations (cle, valeur, updated_at)
         VALUES ($1, $2, CURRENT_TIMESTAMP)
         ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur, updated_at = CURRENT_TIMESTAMP`,
        [cle, valeur]
      );
    }

    res.json({
      success: true,
      message: 'Paramètres du compte à rebours et des orientations mis à jour avec succès.',
    });
  } catch (error) {
    next(error);
  }
}

/**
 * [Admin] Met à jour les informations générales du programme
 */
export async function updateProgrammeConfig(req, res, next) {
  try {
    const { programme_nom, programme_annee, programme_description, contact_email, contact_telephone } =
      req.body;

    const updates = [];

    if (programme_nom !== undefined) updates.push(['programme_nom', String(programme_nom).trim()]);
    if (programme_annee !== undefined) updates.push(['programme_annee', String(programme_annee).trim()]);
    if (programme_description !== undefined)
      updates.push(['programme_description', String(programme_description).trim()]);
    if (contact_email !== undefined) updates.push(['contact_email', String(contact_email).trim()]);
    if (contact_telephone !== undefined) updates.push(['contact_telephone', String(contact_telephone).trim()]);

    for (const [cle, valeur] of updates) {
      await query(
        `INSERT INTO configurations (cle, valeur, updated_at)
         VALUES ($1, $2, CURRENT_TIMESTAMP)
         ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur, updated_at = CURRENT_TIMESTAMP`,
        [cle, valeur]
      );
    }

    res.json({
      success: true,
      message: 'Informations générales du programme mises à jour.',
    });
  } catch (error) {
    next(error);
  }
}

