import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplication,
  getApplications,
  getStats,
  updateApplication,
} from '../controllers/applicationController.js';
import validateObjectId from '../middleware/validateObjectId.js';

const router = Router();

// Checks the id format for every route below that contains ":id".
router.param('id', validateObjectId);

router.route('/').get(getApplications).post(createApplication);

// IMPORTANT: this must come before "/:id", otherwise Express would treat the
// word "stats" as an id and reject it.
router.get('/stats', getStats);

router.route('/:id').get(getApplication).put(updateApplication).delete(deleteApplication);

export default router;
