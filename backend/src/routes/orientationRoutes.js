import { Router } from 'express';
import { getOrientationConfig, consultResultByCode } from '../controllers/orientationController.js';

const router = Router();

// Routes publiques pour les orientations
router.get('/config', getOrientationConfig);
router.get('/consulter/:code', consultResultByCode);

export default router;

