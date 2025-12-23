import { authService } from './authService';

const API_BASE_URL = 'http://localhost:8084/api/v1.0';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
}

interface SkillComparisonDTO {
  name: string;
  level: number;
  hasSkill?: boolean;
  yourLevel?: number;
}

interface PrioritySkillDTO {
  name: string;
  impact: string;
  effort: string;
  priority: string;
  resources: string[];
  timeToLearn: string;
}

export interface SkillGapResponse {
  targetRole: string;
  matchPercentage: number;
  yourSkills: SkillComparisonDTO[];
  requiredSkills: SkillComparisonDTO[];
  missingSkills: SkillComparisonDTO[];
  prioritySkills: PrioritySkillDTO[];
}

export interface ProgressSummaryResponse {
  coursesCompleted: number;
  hoursInvested: number;
  skillsGained: number;
  currentStreak: number;
}

export interface WeeklyActivityDTO {
  day: string;
  hours: number;
  applications: number;
}

export interface LearningResource {
  id: number;
  skillName: string;
  title: string;
  url: string;
  durationMinutes: number;
  resourceType: string;
  qualityScore: number;
}

// ✅ Status as used by backend (status field in learning path)
export type LearningResourceStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

export interface LearningPathResource {
  resourceId: number;
  title: string;
  url: string;
  thumbnailUrl: string | null;
  durationMinutes: number | null;
  durationSeconds: number;        // ✅ From backend: durationMinutes * 60
  skillName: string;
  status: LearningResourceStatus;
  progressPercent: number;
  lastPositionSeconds?: number | null; // Farthest playhead position reached
  timeSpentMinutes: number;            // ✅ From backend: total time spent
  provider: string | null;
}

export interface LearningPathSkill {
  skillName: string;
  priority: string;
  timeToLearn: string;
  resources: LearningPathResource[];
  completed: boolean;
}

export interface LearningPathResponse {
  targetRole: string;
  matchPercentage: number;
  coursesCompleted: number;
  hoursInvested: number;
  skillsGained: number;
  currentStreak: number;
  learningPath: LearningPathSkill[];
}

export interface UserProgressData {
  resourceId: number;
  userId: number;
  timeSpentMinutes: number;
  lastPositionSeconds: number | null; // Farthest playhead position reached
  status: LearningResourceStatus;
  lastActivityDate: string;
}

class LearningService {
  private baseURL: string;

  constructor() {
    this.baseURL = API_BASE_URL;
  }

  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    try {
      const token = authService.getAccessToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`${this.baseURL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const apiResponse: ApiResponse<T> = await response.json();

      if (!apiResponse.success) {
        throw new Error(apiResponse.message || 'API request failed');
      }

      return apiResponse;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // ✅ Skill Gap Analysis
  async getSkillGapAnalysis(): Promise<SkillGapResponse> {
    try {
      const response = await this.makeRequest<SkillGapResponse>('/learning/skill-gap');
      return response.data;
    } catch (error) {
      console.error('Failed to get skill gap analysis:', error);
      // Minimal fallback that won't break UI
      return {
        targetRole: 'Software Engineer',
        matchPercentage: 0,
        yourSkills: [],
        requiredSkills: [],
        missingSkills: [],
        prioritySkills: []
      };
    }
  }

  // ✅ Progress Summary
  async getProgressSummary(): Promise<ProgressSummaryResponse> {
    try {
      const response = await this.makeRequest<ProgressSummaryResponse>('/learning/progress/summary');
      return response.data;
    } catch (error) {
      console.error('Failed to get progress summary:', error);
      return {
        coursesCompleted: 0,
        hoursInvested: 0,
        skillsGained: 0,
        currentStreak: 0
      };
    }
  }

  // ✅ Weekly Progress
  async getWeeklyProgress(): Promise<WeeklyActivityDTO[]> {
    try {
      const response = await this.makeRequest<WeeklyActivityDTO[]>('/learning/progress/weekly');
      return response.data;
    } catch (error) {
      console.error('Failed to get weekly progress:', error);
      return [];
    }
  }

  // ✅ Learning Resources (generic list / per skill)
  async getLearningResources(skill?: string): Promise<LearningResource[]> {
    try {
      const endpoint = skill ? `/learning/resources?skill=${encodeURIComponent(skill)}` : '/learning/resources';
      const response = await this.makeRequest<LearningResource[]>(endpoint);
      return response.data;
    } catch (error) {
      console.error('Failed to get learning resources:', error);
      return [];
    }
  }

  // ✅ Track Progress – matches backend DTO: TrackProgressRequest(resourceId, timeSpentMinutes, lastPositionSeconds, durationSeconds, status)
  async trackProgress(
    resourceId: number,
    timeSpentMinutes: number,
    lastPositionSeconds: number | null,
    durationSeconds: number | null,  // ✅ Actual duration from player
    status: LearningResourceStatus = 'IN_PROGRESS'
  ): Promise<boolean> {
    try {
      const response = await this.makeRequest<void>('/learning/progress/track', {
        method: 'POST',
        body: JSON.stringify({
          resourceId,
          timeSpentMinutes,
          lastPositionSeconds,
          durationSeconds,  // ✅ Send actual duration to backend
          status
        })
      });
      return response.success;
    } catch (error) {
      console.error('Failed to track progress:', error);
      return false;
    }
  }

  // ✅ Real Learning Path from backend /learning/path
  async getLearningPath(): Promise<LearningPathResponse> {
    try {
      const response = await this.makeRequest<LearningPathResponse>('/learning/path');
      return response.data;
    } catch (error) {
      console.error('Failed to get learning path:', error);
      // Safe fallback
      return {
        targetRole: 'Full stack developer',
        matchPercentage: 0,
        coursesCompleted: 0,
        hoursInvested: 0,
        skillsGained: 0,
        currentStreak: 0,
        learningPath: []
      };
    }
  }

  // ✅ GET PROGRESS FOR SPECIFIC RESOURCE
  async getResourceProgress(resourceId: number): Promise<UserProgressData | null> {
    try {
      const response = await this.makeRequest<UserProgressData>(
        `/learning/progress/${resourceId}`
      );
      return response.data;
    } catch (error) {
      // Return null if 404 (not started) or any error
      console.error('Failed to get resource progress:', error);
      return null;
    }
  }
}

export const learningService = new LearningService();
