import { Router } from 'express';
import { getPublicConfig } from '../controllers/configController.js';

const router = Router();

// Configuration publique
router.get('/public', getPublicConfig);

export default router;

