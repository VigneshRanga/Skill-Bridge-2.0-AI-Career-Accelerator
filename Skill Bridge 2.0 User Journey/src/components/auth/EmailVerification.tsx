import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Target, Mail, Clock, Check } from 'lucide-react';
import { toast } from 'sonner';

interface EmailVerificationProps {
  onNavigate: (page: string) => void;
  email: string;
}

export default function EmailVerification({ onNavigate, email }: EmailVerificationProps) {
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const handleResend = async () => {
    setIsLoading(true);
    try {
      console.log('📤 Resending OTP to:', email);
      
      // ✅ FIX: This endpoint requires authentication - use authService instead
      const token = localStorage.getItem('accessToken');
      if (!token) {
        throw new Error('Please log in first to verify your email');
      }

      const response = await fetch('http://localhost:8080/api/v1.0/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        // ✅ REMOVED: No body needed - backend gets email from security context
      });

      console.log('📡 Resend OTP response status:', response.status);
      
      if (response.ok) {
        const result = await response.json();
        console.log('✅ OTP resent successfully:', result);
        toast.success('Verification code sent to your email!');
        setCountdown(60);
        setCanResend(false);
      } else {
        const errorData = await response.json();
        console.error('❌ Resend OTP failed:', errorData);
        toast.error(errorData.message || 'Failed to resend verification code.');
      }
    } catch (error: any) {
      console.error('❌ Resend OTP error:', error);
      toast.error(error.message || 'Failed to resend verification code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (otp.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    setIsLoading(true);
    try {
      console.log('📤 Verifying OTP:', { email, otp });
      
      // ✅ FIX: This endpoint requires authentication
      const token = localStorage.getItem('accessToken');
      if (!token) {
        throw new Error('Please log in first to verify your email');
      }

      const response = await fetch('http://localhost:8080/api/v1.0/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          otp: otp 
          // ✅ FIX: Don't send email - backend gets it from security context
        }),
      });

      console.log('📡 OTP verification response status:', response.status);
      
      if (response.ok) {
        // Backend returns void/empty response for verify-otp
        console.log('✅ OTP verification successful (empty response)');
        
        toast.success('Email verified successfully!');
        setIsVerified(true);
        
        // Redirect to login after 2 seconds
        setTimeout(() => {
          onNavigate('login');
        }, 2000);
      } else {
        const errorData = await response.json();
        console.error('❌ OTP verification failed:', errorData);
        toast.error(errorData.message || 'Invalid OTP. Please try again.');
      }
    } catch (error: any) {
      console.error('❌ OTP verification error:', error);
      toast.error(error.message || 'Verification failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isVerified) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <button onClick={() => onNavigate('landing')} className="flex items-center justify-center gap-2 mb-8 cursor-pointer">
            <Target className="w-8 h-8 text-blue-600" />
            <span className="text-2xl">Skill Bridge 2.0</span>
          </button>

          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-green-600" />
            </div>

            <h1 className="text-2xl mb-2">Email Verified!</h1>
            <p className="text-gray-600 mb-6">
              Your email has been successfully verified.
              <br />
              Redirecting to login...
            </p>

            <Button onClick={() => onNavigate('login')} className="w-full">
              Continue to Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <button onClick={() => onNavigate('landing')} className="flex items-center justify-center gap-2 mb-8 cursor-pointer">
          <Target className="w-8 h-8 text-blue-600" />
          <span className="text-2xl">Skill Bridge 2.0</span>
        </button>

        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-blue-600" />
          </div>

          <h1 className="text-2xl mb-2 text-center">Verify Your Email</h1>
          <p className="text-gray-600 text-center mb-6">
            We've sent a verification OTP to:
            <br />
            <span className="text-gray-900 font-medium">{email}</span>
          </p>

          <form onSubmit={handleVerifyOtp} className="space-y-4 mb-6">
            <div>
              <Label htmlFor="otp">Enter OTP</Label>
              <Input
                id="otp"
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                required
                disabled={isLoading}
                maxLength={6}
              />
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Verifying...' : 'Verify Email'}
            </Button>
          </form>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-700">
              Please check your inbox and enter the 6-digit OTP to verify your email address.
            </p>
          </div>

          <div className="space-y-3">
            {!canResend ? (
              <Button disabled className="w-full" variant="outline">
                <Clock className="w-4 h-4 mr-2" />
                Resend in {countdown}s
              </Button>
            ) : (
              <Button onClick={handleResend} className="w-full" variant="outline" disabled={isLoading}>
                {isLoading ? 'Sending...' : 'Resend Verification OTP'}
              </Button>
            )}

            <Button onClick={() => onNavigate('login')} className="w-full" variant="ghost">
              Back to Sign In
            </Button>
          </div>

          <p className="mt-6 text-center text-sm text-gray-500">
            Didn't receive the OTP? Check your spam folder
          </p>
        </div>
      </div>
    </div>
  );
}