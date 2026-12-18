import { Router } from 'express';
import {
  addInterview,
  addTask,
  createApplication,
  deleteApplication,
  deleteInterview,
  deleteTask,
  getApplication,
  listApplications,
  updateApplication,
  updateApplicationStatus,
  updateInterview,
  updateTask,
} from '../controllers/applicationController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody, validateObjectIds } from '../middleware/validate.js';
import {
  createApplicationSchema,
  createInterviewSchema,
  createTaskSchema,
  updateApplicationSchema,
  updateInterviewSchema,
  updateStatusSchema,
  updateTaskSchema,
} from '../validators/applicationValidators.js';

const router = Router();

router.use(requireAuth);

router.get('/', listApplications);
router.post('/', validateBody(createApplicationSchema), createApplication);

router.get('/:id', validateObjectIds('id'), getApplication);
router.put(
  '/:id',
  validateObjectIds('id'),
  validateBody(updateApplicationSchema),
  updateApplication
);
router.patch(
  '/:id',
  validateObjectIds('id'),
  validateBody(updateApplicationSchema),
  updateApplication
);
router.patch(
  '/:id/status',
  validateObjectIds('id'),
  validateBody(updateStatusSchema),
  updateApplicationStatus
);
router.delete('/:id', validateObjectIds('id'), deleteApplication);

router.post(
  '/:id/interviews',
  validateObjectIds('id'),
  validateBody(createInterviewSchema),
  addInterview
);
router.patch(
  '/:id/interviews/:interviewId',
  validateObjectIds('id', 'interviewId'),
  validateBody(updateInterviewSchema),
  updateInterview
);
router.delete(
  '/:id/interviews/:interviewId',
  validateObjectIds('id', 'interviewId'),
  deleteInterview
);

router.post(
  '/:id/tasks',
  validateObjectIds('id'),
  validateBody(createTaskSchema),
  addTask
);
router.patch(
  '/:id/tasks/:taskId',
  validateObjectIds('id', 'taskId'),
  validateBody(updateTaskSchema),
  updateTask
);
router.delete(
  '/:id/tasks/:taskId',
  validateObjectIds('id', 'taskId'),
  deleteTask
);

export default router;
