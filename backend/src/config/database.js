import pg from 'pg';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { Pool } = pg;
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const backendEnvPath = path.resolve(currentDir, '../../.env');
const schemaPath = path.resolve(currentDir, '../../database/schema.sql');

dotenv.config({ path: backendEnvPath });

const databaseUrl = process.env.DATABASE_URL?.trim();
const poolConfig = databaseUrl
  ? {
      connectionString: databaseUrl,
      ssl:
        process.env.DATABASE_SSL === 'true'
          ? { rejectUnauthorized: false }
          : process.env.DATABASE_SSL === 'false'
            ? false
            : process.env.NODE_ENV === 'production' && !databaseUrl.includes('localhost')
              ? { rejectUnauthorized: false }
              : false,
      connectionTimeoutMillis: 10000,
      max: 10,
      idleTimeoutMillis: 30000,
    }
  : {
      host: process.env.PGHOST || 'localhost',
      port: Number.parseInt(process.env.PGPORT || '5432', 10),
      user: process.env.PGUSER || 'postgres',
      password: process.env.PGPASSWORD,
      database: process.env.PGDATABASE || 'parrainage_ugb',
      connectionTimeoutMillis: 10000,
      max: 10,
      idleTimeoutMillis: 30000,
    };

export const pool = new Pool(poolConfig);

pool.on('error', (error) => {
  console.error('Erreur inattendue du pool PostgreSQL :', error.message);
});

export async function testConnection() {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
    return true;
  } finally {
    client.release();
  }
}

export async function query(sql, params = []) {
  return pool.query(sql, params);
}

export async function initDatabase() {
  await testConnection();
  if (!fs.existsSync(schemaPath)) {
    throw new Error(`Fichier SQL introuvable : ${schemaPath}`);
  }

  const schema = fs.readFileSync(schemaPath, 'utf8');
  await pool.query(schema);
  console.log('Connexion PostgreSQL établie et schéma vérifié.');
}

export default { query, pool, initDatabase, testConnection };
