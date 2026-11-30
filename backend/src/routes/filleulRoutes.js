import { Router } from 'express';
import { registerFilleul } from '../controllers/filleulController.js';
import { validateFilleul } from '../middlewares/validateMiddleware.js';

const router = Router();

// Route publique d'inscription
router.post('/', validateFilleul, registerFilleul);

export default router;

