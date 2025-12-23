import { apiService } from './api';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  VerifyOtpRequest,
  ResetPasswordRequest,
  User,
} from '../types/auth';

export class AuthService {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await apiService.post<LoginResponse>('/login', credentials);
    
    if (response.success && response.data.tokens) {
      localStorage.setItem('accessToken', response.data.tokens.accessToken);
      localStorage.setItem('refreshToken', response.data.tokens.refreshToken);
      localStorage.setItem('skillbridge_user', JSON.stringify(response.data.user));
    }
    
    return response.data;
  }

  async register(userData: RegisterRequest): Promise<RegisterResponse> {
    try {
      console.log('📤 Register request data:', userData);
      const response = await apiService.post<RegisterResponse>('/register', userData);
      console.log('📥 Register response:', response);
      
      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (error: any) {
      console.error('❌ Registration service error:', error);
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      await apiService.post('/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('skillbridge_user');
    }
  }

  async isAuthenticated(): Promise<boolean> {
    try {
      const response = await apiService.get<{ authenticated: boolean }>('/is-authenticated');
      return response.data.authenticated;
    } catch (error) {
      return false;
    }
  }

  async sendOtp(email: string): Promise<void> {
    try {
      console.log('📤 Sending OTP for email:', email);
      
      // ✅ FIX: Use request body instead of query parameter
      const response = await fetch('http://localhost:8080/api/v1.0/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      console.log('📡 Send OTP response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to send OTP');
      }
      
      const result = await response.json();
      console.log('✅ OTP sent successfully:', result);
    } catch (error: any) {
      console.error('❌ Send OTP error:', error);
      throw new Error(error.message || 'Failed to send OTP');
    }
  }

  async verifyOtp(data: VerifyOtpRequest): Promise<void> {
    try {
      console.log('📤 Verifying OTP:', data);
      
      const response = await fetch('http://localhost:8080/api/v1.0/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: data.email,
          otp: data.otp
        }),
      });

      console.log('📡 Verify OTP response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to verify OTP');
      }
      
      const result = await response.json();
      console.log('✅ OTP verified successfully:', result);
    } catch (error: any) {
      console.error('❌ Verify OTP error:', error);
      throw new Error(error.message || 'Failed to verify OTP');
    }
  }

  async sendResetOtp(email: string): Promise<void> {
    try {
      console.log('📤 Sending reset OTP for email:', email);
      
      // ✅ FIX: Use URL parameter instead of request body
      const response = await fetch(`http://localhost:8080/api/v1.0/send-reset-otp?email=${encodeURIComponent(email)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // No body needed - email is in URL parameter
      });

      console.log('📡 Send reset OTP response status:', response.status);
      
      if (!response.ok) {
        // For security, backend always returns 200, but check for other errors
        if (response.status === 400 || response.status === 500) {
          throw new Error('Failed to send reset OTP');
        }
      }
      
      // Backend always returns success message for security
      console.log('✅ Reset OTP sent successfully');
    } catch (error: any) {
      console.error('❌ Send reset OTP error:', error);
      throw new Error(error.message || 'Failed to send reset OTP');
    }
  }

  async verifyResetOtp(email: string, otp: string): Promise<void> {
    try {
      console.log('📤 Verifying reset OTP:', { email, otp });
      
      const response = await fetch('http://localhost:8080/api/v1.0/verify-reset-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          otp: otp
        }),
      });

      console.log('📡 Verify reset OTP response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to verify OTP');
      }
      
      const result = await response.json();
      console.log('✅ Reset OTP verified successfully:', result);
    } catch (error: any) {
      console.error('❌ Verify reset OTP error:', error);
      throw error;
    }
  }

  async resetPassword(data: ResetPasswordRequest): Promise<void> {
    await apiService.post('/reset-password', data);
  }

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('skillbridge_user');
    return userStr ? JSON.parse(userStr) : null;
  }

  getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  isLoggedIn(): boolean {
    return !!this.getAccessToken() && !!this.getCurrentUser();
  }
}

export const authService = new AuthService();