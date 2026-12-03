import { Router } from 'express';
import {
  getAllMatches,
  getMatchById,
  createMatch,
  updateMatch,
  deleteMatch,
} from '../controllers/matchController';
import { validate, MATCH_STATUSES } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';

const router = Router();

// ทุก match route ต้อง login — กรอง by role ใน controller
router.get('/',    requireAuth, getAllMatches);
router.get('/:id', requireAuth, getMatchById);

router.post(
  '/',
  requireAuth,
  validate([
    { field: 'donationId',     required: true, type: 'number', min: 1 },
    { field: 'requestId',      required: true, type: 'number', min: 1 },
    { field: 'organizationId', required: true, type: 'number', min: 1 },
  ]),
  createMatch
);

router.put(
  '/:id',
  requireAuth,
  validate([
    { field: 'status', enum: MATCH_STATUSES },
  ]),
  updateMatch
);

router.delete('/:id', requireAuth, deleteMatch);

export default router;
