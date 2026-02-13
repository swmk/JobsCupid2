import axios, { AxiosError } from 'axios';
import type {
  UploadResponse,
  ParseResponse,
  MatchResponse,
  SuggestionResponse,
  ApiError,
} from '@jobscupid/shared';

const api = axios.create({
  baseURL: '/api',
  timeout: 120000, // 2 minutes for AI operations
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    if (error.response?.data) {
      throw new Error(error.response.data.message || 'An error occurred');
    }
    throw new Error(error.message || 'Network error');
  }
);

export async function uploadResume(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('resume', file);

  const { data } = await api.post<UploadResponse>('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return data;
}

export async function parseResume(resumeId: string): Promise<ParseResponse> {
  const { data } = await api.post<ParseResponse>('/parse', { resumeId });
  return data;
}

export async function matchJobs(resumeId: string): Promise<MatchResponse> {
  const { data } = await api.post<MatchResponse>('/match', { resumeId });
  return data;
}

export async function getSuggestions(resumeId: string): Promise<SuggestionResponse> {
  const { data } = await api.post<SuggestionResponse>('/suggest', { resumeId });
  return data;
}

export async function reviseResume(resumeId: string, jobId: string): Promise<{
  resumeId: string;
  jobId: string;
  revisedResume: string;
  suggestions: string[];
}> {
  const { data } = await api.post('/resume/revise', { resumeId, jobId });
  return data;
}

export default api;
