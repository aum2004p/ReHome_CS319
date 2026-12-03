import { Router } from 'express';
import {
  getAllOrganizations,
  getOrganizationById,
  createOrganization,
  updateOrganization,
  deleteOrganization,
} from '../controllers/organizationController';
import { validate } from '../middleware/validate';
import { requireAdmin, requireAdminForFields } from '../middleware/auth';

const router = Router();

router.get('/', getAllOrganizations);
router.get('/:id', getOrganizationById);

router.post(
  '/',
  validate([
    { field: 'userId',   required: true, type: 'number', min: 1 },
    { field: 'name',     required: true, type: 'string' },
    { field: 'address',  required: true, type: 'string' },
    { field: 'province', required: true, type: 'string' },
    { field: 'phone',    required: true, type: 'string' },
  ]),
  createOrganization
);

// การยืนยันองค์กร (verified) ทำได้เฉพาะแอดมิน
router.put('/:id', requireAdminForFields(['verified']), updateOrganization);
router.delete('/:id', requireAdmin, deleteOrganization);

export default router;
