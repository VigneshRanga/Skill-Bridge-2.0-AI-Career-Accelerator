import { 
  Job, 
  JobSearchParams, 
  SaveJobRequest, 
  ApplyJobRequest, 
  Application, 
  DashboardData,
  ApiResponse 
} from '../types/job';

const API_BASE_URL = 'http://localhost:8083/api/v1.0';

// ==================== Helper Functions ====================

/**
 * Normalize job data from backend to frontend format
 */
const normalizeJob = (job: any): Job => {
  if (!job) return job;
  
  return {
    id: job.id || '',
    title: job.title || 'Untitled Position',
    company: job.company || 'Company Name',
    location: job.location || 'Location Not Specified',
    
    // Handle salary field (backend sends "salary", frontend expects both)
    salary: job.salary || job.salaryRange || 'Not specified',
    salaryRange: job.salaryRange || job.salary || 'Not specified',
    
    // Handle job type (backend sends formatted string or enum)
    type: job.type || formatJobType(job.jobType) || 'Full-time',
    jobType: job.jobType,
    
    experienceLevel: job.experienceLevel || 'Not Specified',
    description: job.description || '',
    
    // Handle skills (backend may send Set or Array)
    skills: normalizeArray(job.skills || job.requiredSkills),
    requiredSkills: normalizeArray(job.requiredSkills || job.skills),
    benefits: normalizeArray(job.benefits),
    
    // Handle dates
    posted: job.posted || formatPostedDate(job.postedDate),
    postedDate: job.postedDate,
    
    // Handle source (normalize to uppercase)
    source: job.source?.toUpperCase() || 'INTERNAL',
    externalJobId: job.externalJobId,
    
    // Match fields
    matchScore: job.matchScore,
    matchReason: job.matchReason,
    matchingSkills: normalizeArray(job.matchingSkills),
    missingSkills: normalizeArray(job.missingSkills),
    recommendation: job.recommendation,
    
    // Status flags (handle both field names)
    isSaved: job.isSaved || false,
    isApplied: job.isApplied || job.hasApplied || false,
    hasApplied: job.hasApplied || job.isApplied || false,
  };
};

/**
 * Convert any value to string array
 */
const normalizeArray = (value: any): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(v => v); // Remove nulls
  if (typeof value === 'object') return Object.values(value).filter(v => v);
  return [];
};

/**
 * Format job type enum to display string
 */
const formatJobType = (jobType: any): string => {
  if (!jobType) return 'Full-time';
  const type = String(jobType).toUpperCase();
  switch (type) {
    case 'FULL_TIME': return 'Full-time';
    case 'PART_TIME': return 'Part-time';
    case 'CONTRACT': return 'Contract';
    case 'INTERNSHIP': return 'Internship';
    default: return String(jobType).replace(/_/g, ' ');
  }
};

/**
 * Format posted date to relative time
 */
const formatPostedDate = (dateString: any): string => {
  if (!dateString) return 'Recently posted';
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHrs = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffHrs < 1) return 'Just now';
    if (diffHrs < 24) return `${diffHrs} hour${diffHrs > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
    }
    const months = Math.floor(diffDays / 30);
    return `${months} month${months > 1 ? 's' : ''} ago`;
  } catch {
    return 'Recently posted';
  }
};

// ==================== JobService Class ====================

class JobService {
  private getAuthHeaders() {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      throw new Error('Not authenticated');
    }
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  }

  // ==================== Dashboard ====================
  async getDashboard(): Promise<DashboardData> {
    try {
      const response = await fetch(`${API_BASE_URL}/jobs/dashboard`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch dashboard`);
      }

      const apiResponse: ApiResponse<any> = await response.json();
      
      // Normalize dashboard data
      return {
        recommendedJobs: (apiResponse.data.recommendedJobs || []).map(normalizeJob),
        applicationStats: apiResponse.data.applicationStats || {
          total: 0,
          applied: 0,
          underReview: 0,
          interviews: 0,
          offers: 0,
          rejected: 0,
        },
        savedJobsCount: apiResponse.data.savedJobsCount || 0,
        newJobsThisWeek: apiResponse.data.newJobsThisWeek || 0,
        upcomingInterviews: apiResponse.data.upcomingInterviews || [],
      };
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      throw error;
    }
  }

  // ==================== Job Matches ====================
  async getJobMatches(page = 0, size = 10): Promise<Job[]> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/jobs/matches?page=${page}&size=${size}`,
        {
          method: 'GET',
          headers: this.getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch job matches`);
      }

      const apiResponse: ApiResponse<any[]> = await response.json();
      return (apiResponse.data || []).map(normalizeJob);
    } catch (error) {
      console.error('Job matches fetch error:', error);
      throw error;
    }
  }

  // ==================== Job Search ====================
  async searchJobs(params: JobSearchParams): Promise<Job[]> {
    try {
      const queryParams = new URLSearchParams();
      
      if (params.query) queryParams.append('query', params.query);
      if (params.location) queryParams.append('location', params.location);
      if (params.jobType) queryParams.append('jobType', params.jobType);
      if (params.experienceLevel) queryParams.append('experienceLevel', params.experienceLevel);
      if (params.minSalary) queryParams.append('minSalary', params.minSalary.toString());
      if (params.maxSalary) queryParams.append('maxSalary', params.maxSalary.toString());
      if (params.skills && params.skills.length > 0) {
        queryParams.append('skills', params.skills.join(','));
      }
      queryParams.append('page', (params.page || 0).toString());
      queryParams.append('size', (params.size || 20).toString());

      const response = await fetch(
        `${API_BASE_URL}/jobs/search?${queryParams.toString()}`,
        {
          method: 'GET',
          headers: this.getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to search jobs`);
      }

      const apiResponse: ApiResponse<any[]> = await response.json();
      return (apiResponse.data || []).map(normalizeJob);
    } catch (error) {
      console.error('Job search error:', error);
      throw error;
    }
  }

  // ==================== Saved Jobs ====================
  async getSavedJobs(page = 0, size = 50): Promise<Job[]> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/jobs/saved?page=${page}&size=${size}`,
        {
          method: 'GET',
          headers: this.getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch saved jobs`);
      }

      const apiResponse: ApiResponse<any[]> = await response.json();
      return (apiResponse.data || []).map(normalizeJob);
    } catch (error) {
      console.error('Saved jobs fetch error:', error);
      throw error;
    }
  }

  async saveJob(request: SaveJobRequest): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/jobs/save`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to save job');
      }
    } catch (error: any) {
      console.error('Save job error:', error);
      throw error;
    }
  }

  async unsaveJob(jobId: string, source: 'internal' | 'external'): Promise<void> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/jobs/saved/${jobId}?source=${source}`,
        {
          method: 'DELETE',
          headers: this.getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to unsave job');
      }
    } catch (error: any) {
      console.error('Unsave job error:', error);
      throw error;
    }
  }

  // ==================== Applications ====================
  async getApplications(page = 0, size = 50, status?: string): Promise<Application[]> {
    try {
      const queryParams = new URLSearchParams();
      queryParams.append('page', page.toString());
      queryParams.append('size', size.toString());
      if (status) queryParams.append('status', status);

      const response = await fetch(
        `${API_BASE_URL}/jobs/applications?${queryParams.toString()}`,
        {
          method: 'GET',
          headers: this.getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch applications`);
      }

      const apiResponse: ApiResponse<Application[]> = await response.json();
      return apiResponse.data || [];
    } catch (error) {
      console.error('Applications fetch error:', error);
      throw error;
    }
  }

  async applyToJob(request: ApplyJobRequest): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/jobs/apply`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to apply to job');
      }
    } catch (error: any) {
      console.error('Apply job error:', error);
      throw error;
    }
  }

  async withdrawApplication(applicationId: number): Promise<void> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/jobs/applications/${applicationId}/withdraw`,
        {
          method: 'PUT',
          headers: this.getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to withdraw application');
      }
    } catch (error: any) {
      console.error('Withdraw application error:', error);
      throw error;
    }
  }

  // ==================== Job Details ====================
  async getJobById(jobId: string, source: 'internal' | 'external'): Promise<Job> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/jobs/${jobId}?source=${source}`,
        {
          method: 'GET',
          headers: this.getAuthHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch job details');
      }

      const apiResponse: ApiResponse<any> = await response.json();
      return normalizeJob(apiResponse.data);
    } catch (error) {
      console.error('Job details fetch error:', error);
      throw error;
    }
  }

  // ==================== Create Internal Job (for testing) ====================
  async createJob(jobData: Partial<Job>): Promise<Job> {
    try {
      const response = await fetch(`${API_BASE_URL}/jobs`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(jobData),
      });

      if (!response.ok) {
        throw new Error('Failed to create job');
      }

      const apiResponse: ApiResponse<any> = await response.json();
      return normalizeJob(apiResponse.data);
    } catch (error) {
      console.error('Create job error:', error);
      throw error;
    }
  }
}

export const jobService = new JobService();
