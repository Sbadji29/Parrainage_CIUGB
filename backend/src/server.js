import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app from './app.js';
import { runSeed } from '../database/seed.js';
import { pool } from './config/database.js';

const envPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env');
dotenv.config({ path: envPath });

const PORT = Number.parseInt(process.env.PORT || '5000', 10);

async function startServer() {
  try {
    console.log('Initialisation de PostgreSQL…');
    await runSeed();

    const server = app.listen(PORT, () => {
      console.log(`API Parrainage UGB disponible sur http://localhost:${PORT}`);
      console.log(`Health check : http://localhost:${PORT}/api/health`);
    });

    const shutdown = () => {
      server.close(async () => {
        await pool.end();
        process.exit(0);
      });
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Impossible de démarrer le backend :', error.message);
    await pool.end();
    process.exit(1);
  }
}

startServer();
