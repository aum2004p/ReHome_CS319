import { Router } from 'express';
import {
  getAllRequests,
  getRequestById,
  createRequest,
  updateRequest,
  deleteRequest,
} from '../controllers/requestController';
import { validate, ITEM_CATEGORIES, REQUEST_STATUSES } from '../middleware/validate';

const router = Router();

router.get('/', getAllRequests);
router.get('/:id', getRequestById);

router.post(
  '/',
  validate([
    { field: 'organizationId', required: true, type: 'number', min: 1 },
    { field: 'title',          required: true, type: 'string' },
    { field: 'description',    required: true, type: 'string' },
    { field: 'category',       required: true, enum: ITEM_CATEGORIES },
    { field: 'quantityNeeded', required: true, type: 'number', min: 1 },
    { field: 'province',       required: true, type: 'string' },
    { field: 'urgency',        type: 'number', min: 1, max: 3 },
  ]),
  createRequest
);

router.put(
  '/:id',
  validate([
    { field: 'quantityNeeded', type: 'number', min: 1 },
    { field: 'category',       enum: ITEM_CATEGORIES },
    { field: 'status',         enum: REQUEST_STATUSES },
    { field: 'urgency',        type: 'number', min: 1, max: 3 },
  ]),
  updateRequest
);

router.delete('/:id', deleteRequest);

export default router;
