import { Router } from 'express';
import { login, me } from '../controllers/authController.js';
import { validateLogin } from '../middlewares/validateMiddleware.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/login', validateLogin, login);
router.get('/me', authenticateToken, me);

export default router;

