# JSearch API Integration

This document explains how to use the JSearch API integration in JobsCupid.

## Setup

1. Add your JSearch API key to the `.env` file:
```bash
JSEARCH_API_KEY=your-actual-jsearch-api-key-here
```

2. The server will automatically load the API key on startup.

## API Endpoints

### Search for Jobs

**Endpoint:** `POST /api/jobs/search`

**Request Body:**
```json
{
  "query": "software engineer",
  "location": "San Francisco, CA",
  "page": 1,
  "num_pages": 1,
  "date_posted": "week",
  "remote_jobs_only": false,
  "employment_types": "FULLTIME"
}
```

**Parameters:**
- `query` (required): Search query (e.g., "software engineer", "data scientist")
- `location` (optional): Job location (e.g., "San Francisco, CA", "Remote")
- `page` (optional): Page number (default: 1)
- `num_pages` (optional): Number of pages to fetch (max: 20, default: 1)
- `date_posted` (optional): Filter by posting date - "all", "today", "3days", "week", "month"
- `remote_jobs_only` (optional): Set to `true` to only show remote jobs
- `employment_types` (optional): Employment type - "FULLTIME", "CONTRACTOR", "PARTTIME", "INTERN"
- `job_requirements` (optional): Required qualifications - "under_3_years_experience", "more_than_3_years_experience", "no_experience", "no_degree"
- `job_titles` (optional): Filter by job titles (comma-separated)
- `employer` (optional): Filter by specific employer
- `radius` (optional): Search radius in kilometers
- `categories` (optional): Job categories (comma-separated)

**Response:**
```json
{
  "success": true,
  "data": {
    "jobs": [
      {
        "id": "job_12345",
        "title": "Software Engineer",
        "company": "Tech Company",
        "location": "San Francisco, CA",
        "description": "...",
        "requirements": {
          "requiredSkills": ["JavaScript", "React", "Node.js"],
          "preferredSkills": ["TypeScript", "GraphQL"],
          "minYearsExperience": 3,
          "education": ["Bachelor's Degree"],
          "certifications": []
        },
        "industry": "Technology",
        "level": "mid",
        "salary": "USD 120,000-150,000 per year",
        "isActive": true,
        "postedAt": "2025-01-15T10:30:00Z"
      }
    ],
    "rawJobs": [...]
  },
  "metadata": {
    "request_id": "abc123",
    "status": "OK",
    "parameters": {
      "query": "software engineer",
      "page": 1,
      "num_pages": 1
    },
    "total_results": 10
  }
}
```

### Get Job Details

**Endpoint:** `GET /api/jobs/:jobId`

**Response:**
```json
{
  "success": true,
  "data": {
    "job": {
      "id": "job_12345",
      "title": "Software Engineer",
      ...
    },
    "rawJob": {
      "job_id": "job_12345",
      "employer_name": "Tech Company",
      ...
    }
  }
}
```

## Integration with Matching System

The JSearch jobs are automatically converted to the internal Job format, which means they can be used directly with the existing matching system:

```typescript
import { searchJobs, convertJSearchJobToJob } from './services/jobs';

// Search for jobs
const results = await searchJobs({ query: 'software engineer' });

// Convert to internal format
const jobs = results.data.map(convertJSearchJobToJob);

// Use with matching system
const matches = await matchResumeToJobs(parsedResume, jobs);
```

## Example Usage

### Basic Job Search
```bash
curl -X POST http://localhost:3000/api/jobs/search \
  -H "Content-Type: application/json" \
  -d '{"query": "software engineer", "location": "San Francisco, CA"}'
```

### Search for Remote Jobs
```bash
curl -X POST http://localhost:3000/api/jobs/search \
  -H "Content-Type: application/json" \
  -d '{"query": "react developer", "remote_jobs_only": true, "date_posted": "week"}'
```

### Search with Experience Filter
```bash
curl -X POST http://localhost:3000/api/jobs/search \
  -H "Content-Type: application/json" \
  -d '{"query": "senior python developer", "job_requirements": "more_than_3_years_experience"}'
```

## Model Update

The application now uses **Claude Haiku** (`claude-haiku-4-5-20251001`) instead of Sonnet, which provides:
- **Lower cost** - Haiku is significantly cheaper than Sonnet
- **Faster responses** - Haiku has lower latency
- **Sufficient capability** - Haiku is capable enough for resume parsing and job matching tasks

You can change the model back by updating the `CLAUDE_MODEL` in `.env`:
```bash
CLAUDE_MODEL=claude-sonnet-4-5-20250929  # For Sonnet
CLAUDE_MODEL=claude-haiku-4-5-20251001   # For Haiku (default)
```

## Error Handling

All endpoints return standardized error responses:

```json
{
  "error": "ValidationError",
  "message": "Invalid request parameters",
  "details": [...]
}
```

Common error codes:
- `400` - ValidationError: Invalid request parameters
- `404` - NotFoundError: Job or resource not found
- `500` - ServerError: Internal server error or API failure
