import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Target, Mail, Check, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { authService } from '../../services/authService';

interface ForgotPasswordProps {
  onNavigate: (page: string) => void;
}

export default function ForgotPassword({ onNavigate }: ForgotPasswordProps) {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

const handleSendResetOtp = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsLoading(true);

  try {
    // ✅ FIX: Use the corrected method
    await authService.sendResetOtp(email);
    toast.success('Reset OTP sent to your email');
    setStep(2);
  } catch (error: any) {
    toast.error(error.message || 'Failed to send reset OTP');
  } finally {
    setIsLoading(false);
  }
};

const handleVerifyResetOtp = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsLoading(true);

  try {
    // ✅ FIX: Use the corrected method
    await authService.verifyResetOtp(email, otp);
    toast.success('OTP verified successfully');
    setStep(3);
  } catch (error: any) {
    toast.error(error.message || 'Invalid OTP');
  } finally {
    setIsLoading(false);
  }
};

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    setIsLoading(true);
    try {
      await authService.resetPassword({
        email,
        otp,
        newPassword
      });
      toast.success('Password reset successfully');
      onNavigate('login');
    } catch (error: any) {
      toast.error(error.message || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <button onClick={() => onNavigate('landing')} className="flex items-center justify-center gap-2 mb-8 cursor-pointer">
          <Target className="w-8 h-8 text-blue-600" />
          <span className="text-2xl">Skill Bridge 2.0</span>
        </button>

        <div className="bg-white rounded-lg shadow-lg p-8">
          {step === 1 && (
            <>
              <button 
                onClick={() => onNavigate('login')}
                className="flex items-center gap-2 text-sm text-gray-600 mb-4 hover:text-gray-800"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Sign In
              </button>

              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="w-6 h-6 text-blue-600" />
              </div>
              <h1 className="text-2xl mb-2 text-center">Forgot Password?</h1>
              <p className="text-gray-600 text-center mb-6">
                Enter your email and we'll send you a reset OTP
              </p>

              <form onSubmit={handleSendResetOtp} className="space-y-4">
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isLoading}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Sending OTP...' : 'Send Reset OTP'}
                </Button>
              </form>
            </>
          )}

          {step === 2 && (
            <>
              <button 
                onClick={() => setStep(1)}
                className="flex items-center gap-2 text-sm text-gray-600 mb-4 hover:text-gray-800"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="w-6 h-6 text-blue-600" />
              </div>
              <h1 className="text-2xl mb-2 text-center">Enter OTP</h1>
              <p className="text-gray-600 text-center mb-6">
                We sent a 6-digit OTP to:
                <br />
                <span className="text-gray-900 font-medium">{email}</span>
              </p>

              <form onSubmit={handleVerifyResetOtp} className="space-y-4">
                <div>
                  <Label htmlFor="otp">OTP Code</Label>
                  <Input
                    id="otp"
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    required
                    disabled={isLoading}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Verifying...' : 'Verify OTP'}
                </Button>
              </form>

              <div className="mt-4 text-center">
                <button 
                  onClick={handleSendResetOtp}
                  className="text-sm text-blue-600 hover:underline"
                  disabled={isLoading}
                >
                  Resend OTP
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <button 
                onClick={() => setStep(2)}
                className="flex items-center gap-2 text-sm text-gray-600 mb-4 hover:text-gray-800"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-6 h-6 text-green-600" />
              </div>
              <h1 className="text-2xl mb-2 text-center">New Password</h1>
              <p className="text-gray-600 text-center mb-6">
                Create your new password
              </p>

              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    disabled={isLoading}
                    minLength={8}
                  />
                </div>

                <div>
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={isLoading}
                    minLength={8}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Resetting Password...' : 'Reset Password'}
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}