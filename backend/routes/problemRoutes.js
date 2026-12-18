import { Router } from 'express';
import {
  createProblem,
  deleteProblem,
  getAllProblems,
  getProblemById,
  markProblemRevised,
  updateConfidence,
  updateProblem,
} from '../controllers/problemController.js';
import {
  validateConfidenceBody,
  validateProblemBody,
  validateProblemId,
  validateReviseBody,
} from '../middleware/validateProblem.js';

const router = Router();

router.get('/', getAllProblems);
router.get('/:id', validateProblemId, getProblemById);
router.post('/', validateProblemBody, createProblem);
router.put('/:id', validateProblemId, validateProblemBody, updateProblem);
router.patch(
  '/:id/confidence',
  validateProblemId,
  validateConfidenceBody,
  updateConfidence
);
router.patch(
  '/:id/revise',
  validateProblemId,
  validateReviseBody,
  markProblemRevised
);
router.delete('/:id', validateProblemId, deleteProblem);

export default router;
