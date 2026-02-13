import { env } from '../../config/env.js';
import { withRetry } from '../../utils/retry.js';

const JSEARCH_BASE_URL = 'https://api.openwebninja.com/jsearch';

export interface JSearchJobParams {
  query: string;
  page?: number;
  num_pages?: number;
  date_posted?: 'all' | 'today' | '3days' | 'week' | 'month';
  remote_jobs_only?: boolean;
  employment_types?: string;
  job_requirements?: string;
  job_titles?: string;
  company_types?: string;
  employer?: string;
  radius?: number;
  categories?: string;
  location?: string;
}

export interface JSearchJob {
  job_id: string;
  employer_name: string;
  employer_logo?: string;
  employer_website?: string;
  employer_company_type?: string;
  job_publisher: string;
  job_employment_type: string;
  job_title: string;
  job_apply_link: string;
  job_apply_is_direct: boolean;
  job_apply_quality_score: number;
  job_description: string;
  job_is_remote: boolean;
  job_posted_at_timestamp: number;
  job_posted_at_datetime_utc: string;
  job_city?: string;
  job_state?: string;
  job_country: string;
  job_latitude?: number;
  job_longitude?: number;
  job_benefits?: string[];
  job_google_link: string;
  job_offer_expiration_datetime_utc?: string;
  job_offer_expiration_timestamp?: number;
  job_required_experience?: {
    no_experience_required: boolean;
    required_experience_in_months?: number;
    experience_mentioned: boolean;
    experience_preferred: boolean;
  };
  job_required_skills?: string[];
  job_required_education?: {
    postgraduate_degree: boolean;
    professional_certification: boolean;
    high_school: boolean;
    associates_degree: boolean;
    bachelors_degree: boolean;
    degree_mentioned: boolean;
    degree_preferred: boolean;
    professional_certification_mentioned: boolean;
  };
  job_experience_in_place_of_education: boolean;
  job_min_salary?: number;
  job_max_salary?: number;
  job_salary_currency?: string;
  job_salary_period?: string;
  job_highlights?: {
    Qualifications?: string[];
    Responsibilities?: string[];
    Benefits?: string[];
  };
  job_job_title?: string;
  job_posting_language: string;
  job_onet_soc?: string;
  job_onet_job_zone?: string;
}

export interface JSearchResponse {
  status: string;
  request_id: string;
  parameters: {
    query: string;
    page: number;
    num_pages: number;
  };
  data: JSearchJob[];
}

export async function searchJobs(params: JSearchJobParams): Promise<JSearchResponse> {
  const url = new URL(`${JSEARCH_BASE_URL}/search`);

  // Add query parameters
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.append(key, String(value));
    }
  });

  return withRetry(
    async () => {
      console.log('🌐 JSearch API URL:', url.toString());
      console.log('🔑 Using API Key (first 10 chars):', env.JSEARCH_API_KEY.substring(0, 10) + '...');

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'x-api-key': env.JSEARCH_API_KEY,
          'Content-Type': 'application/json',
        },
      });

      console.log('📥 Response Status:', response.status, response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('❌ Error Response:', errorText);
        throw new Error(`JSearch API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      return data as JSearchResponse;
    },
    {
      maxAttempts: 3,
      initialDelayMs: 1000,
      maxDelayMs: 5000,
    }
  );
}

export async function getJobDetails(jobId: string): Promise<JSearchJob> {
  const url = new URL(`${JSEARCH_BASE_URL}/job-details`);
  url.searchParams.append('job_id', jobId);

  return withRetry(
    async () => {
      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'x-api-key': env.JSEARCH_API_KEY,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`JSearch API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json() as any;
      return data.data[0] as JSearchJob;
    },
    {
      maxAttempts: 5,
      initialDelayMs: 1000,
      maxDelayMs: 5000,
    }
  );
}
