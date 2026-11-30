import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { query } from '../config/database.js';

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const result = await query(
      'SELECT id, nom, email, password_hash FROM administrateurs WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Identifiants de connexion incorrects.',
      });
    }

    const admin = result.rows[0];
    const isPasswordValid = await bcrypt.compare(password, admin.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Identifiants de connexion incorrects.',
      });
    }

    const jwtSecret = process.env.JWT_SECRET || 'ugb_club_info_secret_key_2026_super_secure_token';
    const expiresIn = process.env.JWT_EXPIRES_IN || '24h';

    const token = jwt.sign(
      {
        id: admin.id,
        nom: admin.nom,
        email: admin.email,
      },
      jwtSecret,
      { expiresIn }
    );

    res.json({
      success: true,
      message: 'Connexion réussie.',
      token,
      admin: {
        id: admin.id,
        nom: admin.nom,
        email: admin.email,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res, next) {
  try {
    const result = await query(
      'SELECT id, nom, email, created_at FROM administrateurs WHERE id = $1',
      [req.admin.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Administrateur introuvable.',
      });
    }

    res.json({
      success: true,
      admin: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}

