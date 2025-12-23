import { 
  StudentProfile, 
  BasicInfoRequest, 
  Education, 
  EducationRequest,
  WorkExperience,
  WorkExperienceRequest,
  Project,
  ProjectRequest,
  ProfileResponse,
  ApiResponse
} from '../types/profile';

const API_BASE_URL = 'http://localhost:8081/api';

class ProfileService {
  private getAuthHeaders() {
    const token = localStorage.getItem('accessToken');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  }

  private getAuthHeadersMultipart() {
    const token = localStorage.getItem('accessToken');
    return {
      'Authorization': `Bearer ${token}`,
    };
  }

  async getProfile(): Promise<ProfileResponse> {
    const response = await fetch(`${API_BASE_URL}/profiles/me`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch profile');
    }

    const apiResponse: ApiResponse<ProfileResponse> = await response.json();
    return apiResponse.data;
  }

  async updateBasicInfo(request: BasicInfoRequest): Promise<ProfileResponse> {
    const response = await fetch(`${API_BASE_URL}/profiles/basic-info`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error('Failed to update basic info');
    }

    const apiResponse: ApiResponse<ProfileResponse> = await response.json();
    return apiResponse.data;
  }

  // ✅ NEW METHODS FOR CAREER FIELDS
  async getProfileCompleteness(): Promise<number> {
    const response = await fetch(`${API_BASE_URL}/profiles/me/completeness`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch profile completeness');
    }

    const apiResponse: ApiResponse<number> = await response.json();
    return apiResponse.data;
  }

  async isReadyForSkillGapAnalysis(): Promise<boolean> {
    const response = await fetch(`${API_BASE_URL}/profiles/me/ready-for-analysis`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to check skill gap readiness');
    }

    const apiResponse: ApiResponse<boolean> = await response.json();
    return apiResponse.data;
  }

  // Education CRUD
  async getEducations(): Promise<Education[]> {
    const response = await fetch(`${API_BASE_URL}/profiles/me/education`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch education');
    }

    const apiResponse: ApiResponse<Education[]> = await response.json();
    return apiResponse.data;
  }

  async addEducation(request: EducationRequest): Promise<Education> {
    const response = await fetch(`${API_BASE_URL}/profiles/education`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error('Failed to add education');
    }

    const apiResponse: ApiResponse<Education> = await response.json();
    return apiResponse.data;
  }

  async updateEducation(id: number, request: EducationRequest): Promise<Education> {
    const response = await fetch(`${API_BASE_URL}/profiles/education/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error('Failed to update education');
    }

    const apiResponse: ApiResponse<Education> = await response.json();
    return apiResponse.data;
  }

  async deleteEducation(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/profiles/education/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete education');
    }
  }

  // Work Experience CRUD
  async getWorkExperiences(): Promise<WorkExperience[]> {
    const response = await fetch(`${API_BASE_URL}/profiles/me/experience`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch work experience');
    }

    const apiResponse: ApiResponse<WorkExperience[]> = await response.json();
    return apiResponse.data;
  }

  async addWorkExperience(request: WorkExperienceRequest): Promise<WorkExperience> {
    const response = await fetch(`${API_BASE_URL}/profiles/experience`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error('Failed to add work experience');
    }

    const apiResponse: ApiResponse<WorkExperience> = await response.json();
    return apiResponse.data;
  }

  async updateWorkExperience(id: number, request: WorkExperienceRequest): Promise<WorkExperience> {
    const response = await fetch(`${API_BASE_URL}/profiles/experience/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error('Failed to update work experience');
    }

    const apiResponse: ApiResponse<WorkExperience> = await response.json();
    return apiResponse.data;
  }

  async deleteWorkExperience(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/profiles/experience/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete work experience');
    }
  }

  // Projects CRUD
  async getProjects(): Promise<Project[]> {
    const response = await fetch(`${API_BASE_URL}/profiles/me/projects`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch projects');
    }

    const apiResponse: ApiResponse<Project[]> = await response.json();
    return apiResponse.data;
  }

  async addProject(request: ProjectRequest): Promise<Project> {
    const response = await fetch(`${API_BASE_URL}/profiles/projects`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error('Failed to add project');
    }

    const apiResponse: ApiResponse<Project> = await response.json();
    return apiResponse.data;
  }

  async updateProject(id: number, request: ProjectRequest): Promise<Project> {
    const response = await fetch(`${API_BASE_URL}/profiles/projects/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error('Failed to update project');
    }

    const apiResponse: ApiResponse<Project> = await response.json();
    return apiResponse.data;
  }

  async deleteProject(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/profiles/projects/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete project');
    }
  }

  // Skills Management
  async getSkills(): Promise<string[]> {
    const response = await fetch(`${API_BASE_URL}/profiles/me/skills`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch skills');
    }

    const apiResponse: ApiResponse<string[]> = await response.json();
    return apiResponse.data;
  }

  async addSkills(skills: string[]): Promise<string[]> {
    const response = await fetch(`${API_BASE_URL}/profiles/skills`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ skills }),
    });

    if (!response.ok) {
      throw new Error('Failed to add skills');
    }

    const apiResponse: ApiResponse<string[]> = await response.json();
    return apiResponse.data;
  }

  async removeSkills(skills: string[]): Promise<string[]> {
    const response = await fetch(`${API_BASE_URL}/profiles/skills`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ skills }),
    });

    if (!response.ok) {
      throw new Error('Failed to remove skills');
    }

    const apiResponse: ApiResponse<string[]> = await response.json();
    return apiResponse.data;
  }

  // Resume Upload
  async uploadResume(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/profiles/resume`, {
      method: 'POST',
      headers: this.getAuthHeadersMultipart(),
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to upload resume');
    }

    const apiResponse: ApiResponse<string> = await response.json();
    return apiResponse.data;
  }

  async getResumeText(): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/profiles/resume/text`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to fetch resume text');
    }

    const apiResponse: ApiResponse<string> = await response.json();
    return apiResponse.data;
  }
}

export const profileService = new ProfileService();