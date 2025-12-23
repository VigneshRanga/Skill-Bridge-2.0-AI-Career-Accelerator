export interface StudentProfile {
  id: number;
  userId: number;
  bio?: string;
  phone?: string;
  location?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  skills: string[];
  resumeFilePath?: string;
  resumeRawText?: string;
  
  // ✅ NEW CAREER FIELDS
  targetRole?: string;
  experienceLevel?: 'entry' | 'mid' | 'senior';
  careerGoals?: string;
  salaryExpectations?: number;
  workPreferences?: 'remote' | 'hybrid' | 'onsite' | 'flexible';
  preferredLocations?: string[];
  targetCompanies?: string[];
  preferredIndustries?: string[];
  
  // ✅ COMPUTED FIELDS
  profileCompleteness?: number;
  readyForSkillGapAnalysis?: boolean;
  
  createdAt: string;
  updatedAt: string;
  education: Education[];
  workExperiences: WorkExperience[];
  projects: Project[];
}

export interface BasicInfoRequest {
  bio?: string;
  phone?: string;
  location?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  
  // ✅ NEW CAREER FIELDS
  targetRole?: string;
  experienceLevel?: 'entry' | 'mid' | 'senior';
  careerGoals?: string;
  salaryExpectations?: number;
  workPreferences?: 'remote' | 'hybrid' | 'onsite' | 'flexible';
  preferredLocations?: string[];
  targetCompanies?: string[];
  preferredIndustries?: string[];
}

export interface Education {
  id: number;
  degree: string;
  university: string;
  fieldOfStudy?: string;
  location?: string;
  startDate: string;
  endDate?: string;
  grade?: string;
  description?: string;
  currentlyStudying?: boolean;
}

export interface EducationRequest {
  degree: string;
  university: string;
  fieldOfStudy?: string;
  location?: string;
  startDate: string;
  endDate?: string;
  grade?: string;
  description?: string;
  currentlyStudying?: boolean;
}

export interface EducationResponse {
  id: number;
  degree: string;
  university: string;
  fieldOfStudy?: string;
  location?: string;
  startDate: string;
  endDate?: string;
  grade?: string;
  description?: string;
  currentlyStudying?: boolean;
}

export interface WorkExperience {
  id: number;
  company: string;
  role: string;
  location?: string;
  employmentType?: string;
  startDate: string;
  endDate?: string;
  description?: string;
  currentlyWorking?: boolean;
  skillsUsed?: string[];
}

export interface WorkExperienceRequest {
  company: string;
  role: string;
  location?: string;
  employmentType?: string;
  startDate: string;
  endDate?: string;
  description?: string;
  currentlyWorking?: boolean;
  skillsUsed?: string[];
}

export interface WorkExperienceResponse {
  id: number;
  company: string;
  role: string;
  location?: string;
  employmentType?: string;
  startDate: string;
  endDate?: string;
  description?: string;
  currentlyWorking?: boolean;
  skillsUsed?: string[];
}

export interface Project {
  id: number;
  title: string;
  description?: string;
  technologies?: string[];
  projectUrl?: string;
  githubUrl?: string;
  startDate: string;
  endDate?: string;
  currentlyWorking?: boolean;
}

export interface ProjectRequest {
  title: string;
  description?: string;
  technologies?: string[];
  projectUrl?: string;
  githubUrl?: string;
  startDate: string;
  endDate?: string;
  currentlyWorking?: boolean;
}

export interface ProjectResponse {
  id: number;
  title: string;
  description?: string;
  technologies?: string[];
  projectUrl?: string;
  githubUrl?: string;
  startDate: string;
  endDate?: string;
  currentlyWorking?: boolean;
}

export interface SkillsRequest {
  skills: string[];
}

export interface ProfileResponse {
  id: number;
  userId: number;
  bio?: string;
  phone?: string;
  location?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  skills: string[];
  resumeFilePath?: string;
  resumeRawText?: string;
  
  // ✅ NEW CAREER FIELDS
  targetRole?: string;
  experienceLevel?: 'entry' | 'mid' | 'senior';
  careerGoals?: string;
  salaryExpectations?: number;
  workPreferences?: 'remote' | 'hybrid' | 'onsite' | 'flexible';
  preferredLocations?: string[];
  targetCompanies?: string[];
  preferredIndustries?: string[];
  
  // ✅ COMPUTED FIELDS
  profileCompleteness: number;
  readyForSkillGapAnalysis: boolean;
  
  createdAt: string;
  updatedAt: string;
  education: EducationResponse[];
  workExperiences: WorkExperienceResponse[];
  projects: ProjectResponse[];
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
}