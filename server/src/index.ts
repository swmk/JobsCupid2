import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { errorHandler } from './middleware/error-handler.js';

// Import routes
import uploadRoute from './routes/upload.js';
import parseRoute from './routes/parse.js';
import matchRoute from './routes/match.js';
import suggestRoute from './routes/suggest.js';
import jobsRoute from './routes/jobs.js';
import reviseResumeRoute from './routes/revise-resume.js';

const app = express();

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// Body parsing and compression
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Health check
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
  });
});

// API routes
app.use('/api/upload', uploadRoute);
app.use('/api/parse', parseRoute);
app.use('/api/match', matchRoute);
app.use('/api/suggest', suggestRoute);
app.use('/api/jobs', jobsRoute);
app.use('/api/resume/revise', reviseResumeRoute);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    error: 'NotFound',
    message: 'The requested resource was not found',
    statusCode: 404,
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
const PORT = env.PORT;
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║      JobsCupid Server Started          ║
╚════════════════════════════════════════╝

🚀 Server running on port ${PORT}
📝 Environment: ${env.NODE_ENV}
🔒 CORS enabled for: ${env.CORS_ORIGIN}
🤖 Claude Model: ${env.CLAUDE_MODEL}

📋 API Endpoints:
   POST /api/upload         - Upload resume
   POST /api/parse          - Parse resume
   POST /api/match          - Match to jobs
   POST /api/suggest        - Get suggestions
   POST /api/resume/revise  - Revise resume for job
   POST /api/jobs/search    - Search for jobs
   GET  /api/jobs/:id       - Get job details
   GET  /health             - Health check

Ready to match candidates to jobs! 💼
  `);
});

export default app;
