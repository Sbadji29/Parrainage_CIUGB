import { Router } from 'express';
import { registerParrain } from '../controllers/parrainController.js';
import { validateParrain } from '../middlewares/validateMiddleware.js';

const router = Router();

// Route publique d'inscription
router.post('/', validateParrain, registerParrain);

export default router;

