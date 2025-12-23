export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: {
    id: string;
    name: string;
    email: string;
    isVerified: boolean;
    provider?: string; // ✅ Add provider field
    profileCompleteness: number;
    careerReadiness: number;
    skills: string[];
    targetRole: string;
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  };
}

export interface RegisterRequest {
  name: string;        // Changed from fullName to name
  email: string;
  password: string;
  careerInterest?: string;
  experienceLevel?: string;
}

export interface RegisterResponse {
  user: {
    id: string;
    name: string;
    email: string;
    isVerified: boolean;
    provider?: string; // ✅ Add provider field
  };
  message: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  newPassword: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  isVerified: boolean;
  provider?: string; // ✅ Add optional provider field
  profileCompleteness: number;
  careerReadiness: number;
  skills: string[];
  targetRole: string;
  careerInterest?: string;
  experienceLevel?: string;
}