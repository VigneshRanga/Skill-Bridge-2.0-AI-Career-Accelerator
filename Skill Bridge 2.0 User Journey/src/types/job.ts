// Job Service Types matching your backend DTOs

export interface Job {
  id: string; // "INTERNAL_1" or external ID
  title: string;
  company: string;
  location: string;
  salary?: string; // Frontend field
  salaryRange?: string; // Backend field
  type?: string; // Frontend field (formatted)
  jobType?: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP'; // Backend enum
  experienceLevel?: string;
  description?: string;
  skills?: string[]; // Frontend field
  requiredSkills?: string[]; // Backend field
  benefits?: string[];
  posted?: string; // Relative time
  postedDate?: string;
  source?: 'INTERNAL' | 'EXTERNAL' | 'internal' | 'external';
  externalJobId?: string;
  
  // Match-related fields
  matchScore?: number;
  matchReason?: string;
  matchingSkills?: string[];
  missingSkills?: string[];
  recommendation?: string;
  
  // Status flags
  isSaved?: boolean;
  isApplied?: boolean;
  hasApplied?: boolean; // Backend field
}

export interface JobSearchParams {
  query?: string;
  location?: string;
  jobType?: string;
  experienceLevel?: string;
  minSalary?: number;
  maxSalary?: number;
  skills?: string[];
  page?: number;
  size?: number;
}

export interface SaveJobRequest {
  jobId: string;
  source: 'internal' | 'external';
}

export interface ApplyJobRequest {
  jobId: string;
  source: 'internal' | 'external';
  coverLetter?: string;
  resumeUrl?: string;
}

export interface Application {
  id: number;
  jobId: string;
  jobTitle: string;
  company: string;
  location?: string;
  source: 'INTERNAL' | 'EXTERNAL';
  appliedDate: string;
  status: 'APPLIED' | 'UNDER_REVIEW' | 'INTERVIEW' | 'OFFER' | 'REJECTED' | 'WITHDRAWN';
  coverLetter?: string;
  resumeUrl?: string;
  statusUpdates?: StatusUpdate[];
  interviewDate?: string;
  notes?: string;
}

export interface StatusUpdate {
  status: string;
  timestamp: string;
  notes?: string;
}

export interface DashboardData {
  recommendedJobs: Job[];
  applicationStats: {
    total: number;
    applied: number;
    underReview: number;
    interviews: number;
    offers: number;
    rejected: number;
  };
  savedJobsCount: number;
  newJobsThisWeek?: number;
  upcomingInterviews?: Interview[];
}

export interface Interview {
  id: number;
  jobTitle: string;
  company: string;
  scheduledDate: string;
  interviewType: string;
  location?: string;
  meetingLink?: string;
  notes?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode?: number;
}
