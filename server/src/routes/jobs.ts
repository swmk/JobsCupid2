import express from 'express';
import { z } from 'zod';
import { searchJobs, getJobDetails, JSearchJobParams } from '../services/jobs/jsearch.js';
import { convertJSearchJobToJob } from '../services/jobs/converter.js';

const router = express.Router();

const searchJobsSchema = z.object({
  query: z.string().min(1, 'Query is required'),
  page: z.number().int().positive().optional(),
  num_pages: z.number().int().positive().max(20).optional(),
  date_posted: z.enum(['all', 'today', '3days', 'week', 'month']).optional(),
  remote_jobs_only: z.boolean().optional(),
  employment_types: z.string().optional(),
  job_requirements: z.string().optional(),
  job_titles: z.string().optional(),
  company_types: z.string().optional(),
  employer: z.string().optional(),
  radius: z.number().int().positive().optional(),
  categories: z.string().optional(),
  location: z.string().optional(),
});

// POST /api/jobs/search - Search for jobs
router.post('/search', async (req, res, next) => {
  try {
    const params = searchJobsSchema.parse(req.body);

    const results = await searchJobs(params as JSearchJobParams);

    // Convert JSearch jobs to internal Job format
    const convertedJobs = results.data.map(convertJSearchJobToJob);

    res.json({
      success: true,
      data: {
        jobs: convertedJobs,
        rawJobs: results.data,
      },
      metadata: {
        request_id: results.request_id,
        status: results.status,
        parameters: results.parameters,
        total_results: results.data.length,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: 'ValidationError',
        message: 'Invalid request parameters',
        details: error.errors,
      });
      return;
    }
    next(error);
  }
});

// GET /api/jobs/:jobId - Get job details
router.get('/:jobId', async (req, res, next) => {
  try {
    const { jobId } = req.params;

    if (!jobId) {
      res.status(400).json({
        error: 'ValidationError',
        message: 'Job ID is required',
      });
      return;
    }

    const job = await getJobDetails(jobId);
    const convertedJob = convertJSearchJobToJob(job);

    res.json({
      success: true,
      data: {
        job: convertedJob,
        rawJob: job,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
