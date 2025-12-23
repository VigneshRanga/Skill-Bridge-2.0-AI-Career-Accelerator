// src/services/aiInterviewService.ts
import { authService } from './authService';

const API_BASE_URL = 'http://localhost:8085/api/v1.0';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
}

// =======================
// REQUEST TYPES
// =======================

export type InterviewType = 'technical' | 'behavioral' | 'system-design' | 'frontend';
export type InterviewDifficulty = 'junior' | 'mid' | 'senior';

export interface StartInterviewRequest {
  type: InterviewType;
  difficulty: InterviewDifficulty;
  durationMinutes: number;
}

export interface SubmitAnswerRequest {
  questionId: number;
  userAnswer: string;
}


// =======================
// RESPONSE TYPES (MATCHING YOUR BACKEND)
// =======================

export interface InterviewQuestionResponse {
  id: number;
  question: string;
  category: string;
  orderIndex: number;
}

export interface StartInterviewResponse {
  sessionId: number;
  firstQuestion: InterviewQuestionResponse;
}

export interface QuestionEvaluationResponse {
  score: number;
  feedback: string;
  idealAnswer: string;
}

export interface SubmitAnswerResponse {
  sessionId: number;
  evaluation: QuestionEvaluationResponse;
  nextQuestion?: InterviewQuestionResponse | null;
  sessionStatus: 'ONGOING' | 'COMPLETED';
}

export interface InterviewCategoryScore {
  name: string;
  score: number;
  feedback: string;
}

export type QuestionStatus = 'good' | 'fair' | 'poor' | string;

export interface InterviewQuestionReview {
  id: number;
  question: string;
  yourAnswer: string;
  idealAnswer: string;
  score: number;
  status: QuestionStatus;
}

export interface InterviewSummary {
  sessionId: number;
  type: string;
  date: string;       // ISO string like "2024-10-25"
  duration: string;   // "30 min"
  overallScore: number;
  categories: InterviewCategoryScore[];
  questions: InterviewQuestionReview[];
  improvements: string[];
  strengths: string[];
  trendScores: number[];
}

export interface InterviewSessionSummary {
  id: number;
  type: string;
  difficulty?: string;
  status: string;
  overallScore?: number;
  durationMinutes?: number;
  createdAt: string;
}

// =======================
// SERVICE
// =======================

class AiInterviewService {
  private baseURL: string;

  constructor() {
    this.baseURL = API_BASE_URL;
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
      ...options,
    });

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      const message = json?.message || `HTTP error! status: ${response.status}`;
      throw new Error(message);
    }

    return json as ApiResponse<T>;
  }

  // ✅ Start a new mock interview -> /interviews/start
  async startInterview(request: StartInterviewRequest): Promise<StartInterviewResponse> {
    const res = await this.makeRequest<StartInterviewResponse>('/interviews/start', {
      method: 'POST',
      body: JSON.stringify(request),
    });

    return res.data;
  }

  // ✅ Get recent sessions -> GET /interviews?limit=
  async getRecentSessions(limit = 5): Promise<InterviewSessionSummary[]> {
    const res = await this.makeRequest<InterviewSessionSummary[]>(
      `/interviews?limit=${limit}`
    );
    return res.data || [];
  }

  // ✅ Get summary for a specific session -> GET /interviews/{sessionId}/summary
  async getInterviewSummary(sessionId: number): Promise<InterviewSummary> {
    const res = await this.makeRequest<InterviewSummary>(
      `/interviews/${sessionId}/summary`
    );
    return res.data;
  }

  // ✅ Submit answer -> POST /interviews/{sessionId}/answer
  async submitAnswer(
    sessionId: number,
    req: SubmitAnswerRequest
  ): Promise<SubmitAnswerResponse> {
    const res = await this.makeRequest<SubmitAnswerResponse>(
      `/interviews/${sessionId}/answer`,
      {
        method: 'POST',
        body: JSON.stringify(req),
      }
    );
    return res.data;
  }

  // (Optional) If you want to use /interviews/{sessionId}/current later
  // async getCurrentQuestion(sessionId: number): Promise<InterviewQuestionResponse> {
  //   const res = await this.makeRequest<InterviewQuestionResponse>(
  //     `/interviews/${sessionId}/current`
  //   );
  //   return res.data;
  // }
}

export const aiInterviewService = new AiInterviewService();
