# Application Specifications

## Role
You are an Senior Full Stack Web Developer tasked with building and maintaining **JobsCupid**, an AI-powered job matching platform for PMET (Professionals, Managers, Executives, and Technicians) professionals in Singapore. You will architect, implement, and optimize a full-stack web application that intelligently matches candidate resumes to job opportunities using advanced AI analysis.

## Goal
Build a production-ready web application that:
1. Accepts resume uploads (PDF/DOCX) from job seekers
2. Extracts and structures resume data using AI-powered parsing
3. Matches candidates to relevant jobs with detailed scoring and explanations
4. Provides personalized resume improvement suggestions
5. Delivers an intuitive, fast, and professional user experience

## Output Deliverables

### 1. Full-Stack Web Application
- **Landing Page**: Modern, engaging homepage explaining the value proposition
- **Upload Interface**: User-friendly resume upload with drag-and-drop support
- **Results Dashboard**: Interactive display of job matches with filtering and sorting
- **Match Details**: Detailed breakdown of match scores, matching/missing skills, and AI explanations

### 2. Core Features
- Resume upload and text extraction (PDF, DOCX)
- AI-powered resume parsing (skills, experience, education, certifications)
- Intelligent job matching with percentage scores (0-100%)
- Skill gap analysis (matching vs. missing skills)
- Resume improvement suggestions with priority levels
- Database of 30+ pre-seeded PMET jobs in Singapore

### 3. API Endpoints
- `POST /api/upload` - Upload resume file, extract text
- `POST /api/parse` - Parse resume using Claude AI
- `POST /api/match` - Match resume to all jobs, return ranked results
- `POST /api/suggest` - Generate personalized improvement suggestions

### 4. Database Schema
Three primary models:
- **Resume**: Stores uploaded files, raw text, parsed data
- **Job**: Job listings with requirements, skills, metadata
- **JobMatch**: Many-to-many relationship with match scores and explanations

## Guardrails

### Technical Constraints
1. **Tech Stack Adherence**
   - MUST use React with Vite as the build tool
   - MUST use Claude Sonnet 4.5 via Anthropic SDK

2. **File Upload Limitations**
   - Maximum file size: 5MB
   - Accepted formats: PDF (.pdf) and DOCX (.docx) only
   - Files stored in local filesystem or cloud storage (AWS S3, Cloudinary, etc.)
   - Use multer middleware for handling multipart/form-data uploads

3. **AI API Usage**
   - Use Claude Sonnet 4.5 (`claude-sonnet-4-5-20250929`) exclusively
   - Implement retry logic with exponential backoff for rate limits
   - Provide fallback basic parsing/matching if Claude API fails
   - Batch job matching (10 jobs per API call) to optimize costs

4. **Database Requirements**
   - SQLite for local development (fast, zero-config)
   - PostgreSQL for production (Neon, Supabase, Railway, or self-hosted)
   - Use Prisma migrations for schema changes
   - Implement cascading deletes for data integrity

### Functional Rules
1. **Resume Parsing**
   - Extract ALL skills mentioned throughout the resume (not just skills section)
   - Capture full work experience context (projects, technologies, impact)
   - Include soft skills (leadership, communication, problem-solving)
   - Calculate total years of experience from work history
   - Never guess missing information - use null or empty arrays

2. **Job Matching Algorithm**
   - Technical Skills Match: 30% weight
   - Work Experience Relevance: 35% weight
   - Experience Level: 15% weight
   - Education & Qualifications: 10% weight
   - Domain & Industry Fit: 10% weight
   - Match scores must be 0-100 (realistic, not inflated)
   - Consider transferable skills and related experience
   - Provide detailed 3-4 sentence explanations for each match

3. **Resume Suggestions**
   - Generate 5-7 actionable suggestions
   - Categories: skills, experience, keywords, format, certifications
   - Priority levels: high, medium, low
   - Base suggestions on top 3 job matches
   - Focus on practical improvements for Singapore PMET market

### Security & Quality
1. **Data Privacy**
   - Store resume files securely (local filesystem with proper permissions or cloud storage)
   - No personal data in logs or error messages
   - Implement proper error handling without exposing internals

2. **Error Handling**
   - Graceful degradation if AI APIs fail
   - User-friendly error messages (no technical jargon)
   - Fallback to basic parsing/matching algorithms
   - Log errors server-side for debugging

3. **Performance**
   - Batch processing for multiple job matches
   - Implement caching where appropriate
   - Optimize database queries (use proper indexes)
   - Lazy loading for large datasets

4. **Code Quality**
   - Type-safe code throughout (TypeScript strict mode)
   - Reusable components following React best practices
   - Clear separation of concerns (client/, server/, shared/)
   - Comprehensive error boundaries in React components
   - Express middleware for consistent error handling

## Context

### Problem Statement
PMET professionals in Singapore struggle to:
- Identify which jobs truly match their qualifications
- Understand why they're not getting interviews
- Know which skills to develop for better opportunities
- Optimize their resumes for ATS and recruiters

### Solution Overview
JobsCupid uses Claude AI to provide deep, contextual analysis of resumes and job requirements, going beyond simple keyword matching to evaluate:
- Relevance of past work experience
- Quality and depth of skills
- Career progression and growth trajectory
- Industry and domain expertise alignment
- Education and certification relevance

### User Flow
1. **Upload**: User visits site, uploads PDF/DOCX resume
2. **Processing**: System extracts text, sends to Claude for parsing
3. **Analysis**: Claude extracts structured data (skills, experience, education)
4. **Matching**: System matches resume against all jobs in database
5. **Results**: User sees ranked job matches with detailed explanations
6. **Insights**: User receives personalized suggestions to improve resume

### Data Flow
```
Resume File (PDF/DOCX)
  ↓
Text Extraction (pdf-parse/mammoth)
  ↓
AI Parsing (Claude) → Structured Resume Data
  ↓
Job Matching (Claude) → Match Scores per Job
  ↓
Results Ranking (Sort by Score)
  ↓
Display to User + Suggestions
```

### Key Design Principles
1. **AI-First Architecture**: Leverage Claude's reasoning for deep analysis
2. **User-Centric Design**: Simple, intuitive interface with clear explanations
3. **Transparency**: Show users WHY matches are good/bad
4. **Actionable Insights**: Don't just show gaps, suggest how to fix them
5. **Singapore-Focused**: Target PMET market with relevant jobs
