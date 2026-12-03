import { Router } from 'express';
import {
  getAllDonations,
  getDonationById,
  createDonation,
  updateDonation,
  deleteDonation,
} from '../controllers/donationController';
import { validate, ITEM_CATEGORIES, DONATION_STATUSES } from '../middleware/validate';

const router = Router();

// GET /api/donations
router.get('/', getAllDonations);

// GET /api/donations/:id
router.get('/:id', getDonationById);

// POST /api/donations
router.post(
  '/',
  validate([
    { field: 'userId',      required: true,  type: 'number', min: 1 },
    { field: 'title',       required: true,  type: 'string' },
    { field: 'description', required: true,  type: 'string' },
    { field: 'category',    required: true,  enum: ITEM_CATEGORIES },
    { field: 'quantity',    required: true,  type: 'number', min: 1 },
    { field: 'condition',   required: true,  type: 'string' },
    { field: 'province',    required: true,  type: 'string' },
  ]),
  createDonation
);

// PUT /api/donations/:id
router.put(
  '/:id',
  validate([
    { field: 'quantity', type: 'number', min: 1 },
    { field: 'category', enum: ITEM_CATEGORIES },
    { field: 'status',   enum: DONATION_STATUSES },
  ]),
  updateDonation
);

// DELETE /api/donations/:id
router.delete('/:id', deleteDonation);

export default router;
