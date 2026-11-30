import { Router } from 'express';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import {
  getAdminFilleuls,
  getFilleulById,
  deleteFilleul,
  exportFilleulsCsv,
} from '../controllers/filleulController.js';
import {
  getAdminParrains,
  getParrainById,
  deleteParrain,
  exportParrainsCsv,
} from '../controllers/parrainController.js';
import { getAdminStats } from '../controllers/adminController.js';
import {
  getAssignmentOverview,
  updateAssignmentCapacity,
  generateRandomAssignments,
} from '../controllers/assignmentController.js';
import {
  getAdminOrientations,
  saveOrientationResult,
  togglePublication,
} from '../controllers/orientationController.js';
import {
  updateOrientationConfig,
  updateProgrammeConfig,
} from '../controllers/configController.js';

const router = Router();

// Middleware de protection global pour toutes les routes /api/admin/*
router.use(authenticateToken);

// Statistiques administratives
router.get('/stats', getAdminStats);

// Filleuls
router.get('/filleuls/export/csv', exportFilleulsCsv);
router.get('/filleuls', getAdminFilleuls);
router.get('/filleuls/:id', getFilleulById);
router.delete('/filleuls/:id', deleteFilleul);

// Parrains
router.get('/parrains/export/csv', exportParrainsCsv);
router.get('/parrains', getAdminParrains);
router.get('/parrains/:id', getParrainById);
router.delete('/parrains/:id', deleteParrain);

// Affectations aléatoires et constitution des groupes
router.get('/affectations', getAssignmentOverview);
router.put('/affectations/capacite', updateAssignmentCapacity);
router.post('/affectations/generer', generateRandomAssignments);

// Orientations (Noter que /orientations/publication doit être avant /orientations/:id)
router.get('/orientations', getAdminOrientations);
router.put('/orientations/publication', togglePublication);
router.post('/orientations', saveOrientationResult);
router.put('/orientations/:id', saveOrientationResult);

// Configurations
router.put('/config/orientation', updateOrientationConfig);
router.put('/config/programme', updateProgrammeConfig);

export default router;
