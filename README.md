# JobsCupid - AI-Powered Job Matching Platform

JobsCupid is an AI-powered job matching platform for PMET (Professionals, Managers, Executives, and Technicians) professionals in Singapore. It uses Claude Sonnet 4.5 to parse resumes and intelligently match candidates to jobs with detailed scoring, skill gap analysis, and personalized improvement suggestions.

## Features

- **AI-Powered Resume Parsing**: Automatically extract skills, experience, education, and certifications from PDF/DOCX resumes
- **Intelligent Job Matching**: Match candidates to 30+ pre-seeded PMET jobs in Singapore with detailed scoring
- **Detailed Analysis**: Get comprehensive match scores broken down by skills, experience, level, education, and domain fit
- **Skill Gap Identification**: See exactly which skills you have and which ones you need to develop
- **Personalized Suggestions**: Receive 5-7 actionable recommendations to improve your profile
- **Fallback Mechanisms**: Regex-based parsers and keyword matchers ensure the system works even if AI fails

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **TailwindCSS** for styling
- **React Router** for navigation
- **React Dropzone** for file uploads

### Backend
- **Express** with TypeScript
- **Prisma ORM** with SQLite (dev) / PostgreSQL (prod)
- **Anthropic Claude API** (Sonnet 4.5) for AI processing
- **Multer** for file uploads
- **pdf-parse** and **mammoth** for text extraction

### Shared
- **Zod** for validation
- **Shared TypeScript types** across client and server

## Project Structure

```
JobsCupid2/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/    # UI components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API client
│   │   └── App.tsx
│   └── package.json
├── server/                 # Express + TypeScript backend
│   ├── src/
│   │   ├── routes/        # API endpoints
│   │   ├── services/      # Business logic
│   │   ├── middleware/    # Express middleware
│   │   └── index.ts
│   └── package.json
├── shared/                 # Shared types
│   └── src/types/
├── prisma/                 # Database
│   ├── schema.prisma
│   └── seed.ts            # 30+ Singapore PMET jobs
└── package.json            # Root workspace config
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Anthropic API key (get one at https://console.anthropic.com/)

### Installation

1. **Clone the repository**
   ```bash
   cd /Users/stephenwang/dev/JobsCupid2
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your Anthropic API key:
   ```
   ANTHROPIC_API_KEY=sk-ant-your-key-here
   CLAUDE_MODEL=claude-sonnet-4-5-20250929
   DATABASE_URL=file:./dev.db
   NODE_ENV=development
   PORT=3000
   CORS_ORIGIN=http://localhost:5173
   ```

4. **Set up the database**
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
   This will create the SQLite database and seed it with 30+ Singapore PMET jobs.

5. **Build shared types**
   ```bash
   npm run build --workspace=shared
   ```

6. **Start development servers**
   ```bash
   npm run dev
   ```

   This starts both:
   - Frontend: http://localhost:5173
   - Backend: http://localhost:3000

## Available Scripts

### Root Commands
- `npm run dev` - Start both client and server in development mode
- `npm run build` - Build all workspaces for production
- `npm run db:migrate` - Run Prisma migrations
- `npm run db:seed` - Seed database with jobs
- `npm run db:studio` - Open Prisma Studio to view database

### Workspace-Specific
- `npm run dev --workspace=client` - Start only frontend
- `npm run dev --workspace=server` - Start only backend
- `npm run build --workspace=shared` - Build shared types

## Usage

1. **Visit the homepage** at http://localhost:5173
2. **Upload your resume** (PDF or DOCX, max 5MB)
3. **Wait for processing**:
   - Text extraction (5-10s)
   - AI parsing (10-20s)
   - Job matching (20-40s for 30 jobs in batches)
4. **View your matches** ranked by score (0-100)
5. **Click on a match** to see detailed analysis
6. **Review suggestions** to improve your profile

## Matching Algorithm

Jobs are scored using weighted criteria:
- **Work Experience Relevance**: 35%
- **Technical Skills Match**: 30%
- **Experience Level**: 15%
- **Education & Qualifications**: 10%
- **Domain & Industry Fit**: 10%

Scores are realistic (most matches: 30-70%, excellent fits: 75-90%).

## API Endpoints

- `POST /api/upload` - Upload resume file
- `POST /api/parse` - Parse resume with AI
- `POST /api/match` - Match resume to jobs
- `POST /api/suggest` - Get improvement suggestions
- `GET /health` - Health check

## Security Features

- File validation by magic numbers (not just extensions)
- Sanitized filenames to prevent path traversal
- Restrictive file permissions (chmod 600)
- Rate limiting (100 requests per 15 minutes)
- CORS protection
- Helmet security headers
- No PII in logs
- Max file size: 5MB

## Performance

- **Batch Processing**: Jobs are processed in batches of 10 to optimize API usage
- **Retry Logic**: Exponential backoff for API failures
- **Fallback Mechanisms**: Regex/keyword matching when Claude fails
- **Code Splitting**: Frontend routes are lazy-loaded
- **Database Indexing**: Optimized queries with proper indexes

## Database Schema

### Resume
- `id`: UUID
- `fileName`: Original filename
- `filePath`: Server path
- `rawText`: Extracted text
- `parsedData`: JSON (skills, experience, education, etc.)
- `uploadedAt`: Timestamp

### Job
- `id`: UUID
- `title`, `company`, `location`, `description`
- `requirements`: JSON (required/preferred skills, education)
- `industry`, `level`, `salary`
- `isActive`: Boolean
- `postedAt`: Timestamp

### JobMatch
- `id`: UUID
- `resumeId`, `jobId`: Foreign keys
- `overallScore`: 0-100
- `categoryScores`: JSON breakdown
- `matchingSkills`, `missingSkills`: JSON arrays
- `explanation`: AI-generated text
- `createdAt`: Timestamp

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `ANTHROPIC_API_KEY` | Claude API key | Required |
| `CLAUDE_MODEL` | Model to use | `claude-sonnet-4-5-20250929` |
| `DATABASE_URL` | Database connection | `file:./dev.db` |
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `3000` |
| `MAX_FILE_SIZE` | Max upload size (bytes) | `5242880` (5MB) |
| `UPLOAD_DIR` | Upload directory | `./uploads` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | `900000` (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `100` |

## Deployment

### Production Database
Switch from SQLite to PostgreSQL by updating `DATABASE_URL`:
```
DATABASE_URL=postgresql://user:password@host:5432/jobscupid
```

Then run migrations:
```bash
npx prisma migrate deploy
npx prisma db seed
```

### Build for Production
```bash
npm run build
```

This creates:
- `client/dist/` - Static frontend files
- `server/dist/` - Compiled backend code

### Environment
Set `NODE_ENV=production` and ensure all environment variables are configured.

## Troubleshooting

**Resume upload fails**
- Check file is PDF or DOCX
- Ensure file size < 5MB
- Verify file is not password-protected

**AI parsing fails**
- Check `ANTHROPIC_API_KEY` is valid
- Fallback parser will activate automatically
- Check server logs for details

**No job matches**
- Ensure database was seeded: `npm run db:seed`
- Check `jobs` table has active jobs
- Review parsed resume data for accuracy

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
