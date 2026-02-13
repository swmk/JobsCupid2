import { ParsedResume, Job } from '@jobscupid/shared';
import { searchJobs, convertJSearchJobToJob } from './index.js';

/**
 * Extracts job search criteria from a parsed resume
 */
export function extractSearchCriteriaFromResume(resume: ParsedResume): {
  queries: string[];
  location?: string;
  employmentType?: string;
} {
  const queries: string[] = [];

  // 1. Use most recent job title as primary query
  if (resume.experience && resume.experience.length > 0) {
    const mostRecentJob = resume.experience[0];
    if (mostRecentJob.title) {
      queries.push(mostRecentJob.title);
    }

    // 2. Combine title with key technologies from recent role
    if (mostRecentJob.technologies && mostRecentJob.technologies.length > 0) {
      const topTech = mostRecentJob.technologies.slice(0, 2).join(' ');
      queries.push(`${mostRecentJob.title} ${topTech}`);
    }
  }

  // 3. Create skills-based query if no experience
  if (queries.length === 0 && resume.skills?.technical) {
    const topSkills = resume.skills.technical.slice(0, 3).join(' ');
    queries.push(`${topSkills} developer`);
  }

  // 4. Extract location preference
  let location: string | undefined;
  if (resume.personalInfo?.location) {
    location = resume.personalInfo.location;
  }

  // LIMIT: Maximum 3 queries to limit API calls
  const limitedQueries = queries.length > 0 ? queries.slice(0, 3) : ['software engineer'];

  return {
    queries: limitedQueries,
    location,
    employmentType: 'FULLTIME', // Default to full-time
  };
}

/**
 * Searches JSearch API for relevant jobs based on resume
 */
export async function searchJobsForResume(
  resume: ParsedResume,
  options: {
    maxJobsPerQuery?: number;
    datePosted?: 'all' | 'today' | '3days' | 'week' | 'month';
    remoteOnly?: boolean;
  } = {}
): Promise<Job[]> {
  const {
    maxJobsPerQuery = 10,
    datePosted = 'month',
    remoteOnly = false,
  } = options;

  const criteria = extractSearchCriteriaFromResume(resume);
  const allJobs: Job[] = [];
  const seenJobIds = new Set<string>();

  console.log('🔍 Searching JSearch with criteria (max 3 calls):', {
    queries: criteria.queries,
    location: criteria.location,
  });

  // LIMIT: Search with each query, maximum 3 API calls
  let apiCallCount = 0;
  const MAX_API_CALLS = 3;

  for (const query of criteria.queries) {
    if (apiCallCount >= MAX_API_CALLS) {
      console.log(`⚠️  Reached maximum API calls limit (${MAX_API_CALLS})`);
      break;
    }

    try {
      apiCallCount++;
      console.log(`📡 API Call ${apiCallCount}/${MAX_API_CALLS}: "${query}"`);

      const results = await searchJobs({
        query,
        location: criteria.location,
        date_posted: datePosted,
        remote_jobs_only: remoteOnly,
        num_pages: 1, // Only fetch first page to keep it fast
        employment_types: criteria.employmentType,
      });

      // Convert and deduplicate jobs
      for (const jsearchJob of results.data) {
        if (!seenJobIds.has(jsearchJob.job_id)) {
          seenJobIds.add(jsearchJob.job_id);
          const convertedJob = convertJSearchJobToJob(jsearchJob);
          allJobs.push(convertedJob);

          if (allJobs.length >= maxJobsPerQuery) {
            break;
          }
        }
      }

      if (allJobs.length >= maxJobsPerQuery) {
        console.log(`✅ Reached target job count (${maxJobsPerQuery})`);
        break;
      }
    } catch (error) {
      console.warn(`❌ JSearch query "${query}" failed:`, error instanceof Error ? error.message : error);
      // Continue with other queries even if one fails
    }
  }

  console.log(`✅ Found ${allJobs.length} unique jobs from JSearch`);
  return allJobs;
}

/**
 * Combines database jobs with JSearch API jobs
 */
export async function getCombinedJobsForMatching(
  resume: ParsedResume,
  databaseJobs: Job[],
  options: {
    includeJSearch?: boolean;
    maxJSearchJobs?: number;
  } = {}
): Promise<{ jobs: Array<Job & { source: 'database' | 'jsearch' }>; sources: { database: number; jsearch: number } }> {
  const { includeJSearch = true, maxJSearchJobs = 20 } = options;

  let jsearchJobs: Job[] = [];

  if (includeJSearch) {
    try {
      jsearchJobs = await searchJobsForResume(resume, {
        maxJobsPerQuery: maxJSearchJobs,
        datePosted: 'month', // Jobs from last month
        remoteOnly: false,
      });
    } catch (error) {
      console.warn('JSearch search failed, using only database jobs:', error);
    }
  }

  // Combine and deduplicate by job ID, adding source field
  const allJobs: Array<Job & { source: string; sourceUrl?: string }> = databaseJobs.map(job => ({
    ...job,
    source: 'Database',
    sourceUrl: undefined,
  }));

  const dbJobIds = new Set(databaseJobs.map(j => j.id));

  for (const jsearchJob of jsearchJobs) {
    if (!dbJobIds.has(jsearchJob.id)) {
      // JSearch jobs already have source and sourceUrl from converter
      allJobs.push(jsearchJob as any);
    }
  }

  return {
    jobs: allJobs,
    sources: {
      database: databaseJobs.length,
      jsearch: jsearchJobs.length,
    },
  };
}
