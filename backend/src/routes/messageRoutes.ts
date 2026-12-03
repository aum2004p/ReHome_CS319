import { Router } from 'express';
import { getMessagesByMatch, createMessage } from '../controllers/messageController';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';

const router = Router();

// GET /api/messages/match/:matchId — ต้อง login + ต้องเป็น participant ของ match
router.get('/match/:matchId', requireAuth, getMessagesByMatch);

// POST /api/messages — ต้อง login + ต้องเป็น participant
router.post(
  '/',
  requireAuth,
  validate([
    { field: 'matchId',    required: true, type: 'number', min: 1 },
    { field: 'senderId',   required: true, type: 'number', min: 1 },
    { field: 'receiverId', required: true, type: 'number', min: 1 },
    { field: 'content',    required: true, type: 'string' },
  ]),
  createMessage
);

export default router;
