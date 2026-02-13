# JobsCupid Setup Guide

## Quick Start

The project has been fully implemented and dependencies installed! Follow these steps to get started:

### 1. Configure Your API Key

Edit the `.env` file and add your Anthropic API key:

```bash
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

You can get an API key from: https://console.anthropic.com/

### 2. Start the Development Servers

Run both frontend and backend:

```bash
npm run dev
```

This will start:
- **Frontend**: http://localhost:5173 (React + Vite)
- **Backend**: http://localhost:3000 (Express API)

### 3. Test the Application

1. Open http://localhost:5173 in your browser
2. Click "Upload Resume"
3. Upload a PDF or DOCX resume (max 5MB)
4. Wait for processing (30-60 seconds)
5. View your job matches and suggestions!

## What's Already Done

✅ **Monorepo structure** with npm workspaces (client, server, shared)
✅ **Database setup** - SQLite with Prisma ORM
✅ **32 Singapore PMET jobs** seeded in the database
✅ **Backend API** with 4 endpoints (upload, parse, match, suggest)
✅ **Claude AI integration** for resume parsing and job matching
✅ **Fallback mechanisms** for when AI fails
✅ **React frontend** with routing, file upload, and results display
✅ **TypeScript** strict mode throughout
✅ **Security features** (rate limiting, file validation, CORS, Helmet)

## Project Structure

```
JobsCupid2/
├── client/          # Frontend (React + Vite + TailwindCSS)
├── server/          # Backend (Express + Prisma + Claude AI)
├── shared/          # Shared TypeScript types
├── prisma/          # Database schema and seed data
└── .env             # Environment variables (ADD YOUR API KEY HERE!)
```

## Available Commands

### Development
```bash
npm run dev              # Start both client and server
npm run dev:client       # Start only frontend
npm run dev:server       # Start only backend
```

### Database
```bash
npm run db:migrate       # Run database migrations
npm run db:seed          # Seed with 32 jobs
npm run db:studio        # Open Prisma Studio (visual DB viewer)
```

### Build
```bash
npm run build            # Build all workspaces for production
npm run lint             # Lint all code
npm run format           # Format with Prettier
```

## API Endpoints

- `POST /api/upload` - Upload resume (PDF/DOCX)
- `POST /api/parse` - Parse resume with Claude AI
- `POST /api/match` - Match resume to jobs
- `POST /api/suggest` - Get improvement suggestions
- `GET /health` - Health check

## Features Implemented

### Resume Processing
- PDF and DOCX text extraction
- AI-powered resume parsing (skills, experience, education)
- Fallback regex parser when AI fails
- File validation by magic numbers
- Secure file storage with proper permissions

### Job Matching
- Batch processing (10 jobs per API call)
- Weighted scoring algorithm:
  - Work Experience: 35%
  - Technical Skills: 30%
  - Experience Level: 15%
  - Education: 10%
  - Domain/Industry: 10%
- Detailed explanations for each match
- Skill gap identification
- Fallback keyword matcher

### Suggestions
- 5-7 actionable recommendations
- Prioritized by impact (high, medium, low)
- Categorized (skills, experience, keywords, format, etc.)
- Singapore PMET market-specific

### Frontend
- Landing page with features and how-it-works
- Drag-and-drop file upload
- Multi-step processing indicator
- Results dashboard with filtering
- Detailed match view with score breakdown
- Suggestions panel
- Responsive design with TailwindCSS

### Security
- Rate limiting (100 requests per 15 minutes)
- File size validation (max 5MB)
- Magic number validation (not just extensions)
- CORS protection
- Helmet security headers
- No PII in logs
- Sanitized filenames

## Testing the Full Flow

1. **Upload a resume** (use your own or create a sample)
2. **Processing steps**:
   - Text extraction (~5-10 seconds)
   - AI parsing (~10-20 seconds)
   - Job matching (~20-40 seconds for 32 jobs)
3. **View results**:
   - See ranked matches (0-100% score)
   - Filter by score, industry, or level
   - Click on a match for detailed analysis
4. **Check suggestions**:
   - Review personalized recommendations
   - See what skills to develop
   - Get actionable next steps

## Sample Resumes for Testing

Create test resumes with profiles like:

**Tech Professional**
- Skills: React, Node.js, Python, AWS, Docker
- 5 years experience as Software Engineer
- Bachelor in Computer Science

**Finance Professional**
- Skills: Financial Modeling, Excel, Bloomberg, Risk Management
- 7 years experience in Investment Banking
- CFA certification

**Healthcare Professional**
- Skills: Clinical Research, GCP, Data Collection
- 3 years as Clinical Research Associate
- Bachelor in Life Sciences

## Troubleshooting

**"ANTHROPIC_API_KEY is required"**
- Edit `.env` and add your API key

**Resume upload fails**
- Check file is PDF or DOCX
- Ensure file size < 5MB
- Verify not password-protected

**No matches shown**
- Check database seeded: `npm run db:seed`
- Verify `.env` has correct `DATABASE_URL`

**Server won't start**
- Check port 3000 is not in use
- Run `npm install` again
- Check Node.js version (18+)

## Next Steps

1. Add your Anthropic API key to `.env`
2. Run `npm run dev`
3. Upload a resume and test the full flow
4. Review the code in `server/src/` and `client/src/`
5. Customize the seed jobs in `prisma/seed.ts` if needed

## Production Deployment

For production:
1. Switch to PostgreSQL database
2. Set `NODE_ENV=production`
3. Build: `npm run build`
4. Serve `client/dist/` as static files
5. Run `server/dist/index.js` with Node.js
6. Use environment variables for all config
7. Enable SSL/HTTPS
8. Set up proper logging and monitoring

## Support

See `README.md` for detailed documentation.
