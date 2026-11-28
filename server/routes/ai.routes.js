import express from 'express';
import protect from '../middleware/auth.middleware.js';
import {
  enhanceProfessionalSummary,
  enhanceJobDescription,
  uploadResume,
  interviewCoachChat,
  generateOutreach,
} from '../controllers/ai.controller.js';

const aiRouter = express.Router();

aiRouter.post('/enhance-pro-sum', protect, enhanceProfessionalSummary);
aiRouter.post('/enhance-job-des', protect, enhanceJobDescription);
aiRouter.post('/upload-resume', protect, uploadResume);
aiRouter.post('/interview-coach', protect, interviewCoachChat);
aiRouter.post('/generate-outreach', protect, generateOutreach);

export default aiRouter;