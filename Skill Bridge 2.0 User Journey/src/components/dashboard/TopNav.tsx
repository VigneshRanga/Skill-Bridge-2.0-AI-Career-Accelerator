import { useState } from 'react'; // Remove useEffect import
import { Bell, Search, Target, LogOut, Mail, Check, X } from 'lucide-react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { toast } from 'sonner';

interface TopNavProps {
  user: any;
  onLogout: () => void;
  onNavigate: (page: string) => void;
  onUserUpdate?: (updatedUser: any) => void;
}

export default function TopNav({ user, onLogout, onNavigate, onUserUpdate }: TopNavProps) {
  const [notificationCount] = useState(3);
  const [showVerifyEmail, setShowVerifyEmail] = useState(false);
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // ✅ CORRECT: Trust the backend response from login
  const shouldShowVerifyEmail = user?.provider === 'email' && !user?.isVerified;

  // Get the authentication token
  const getAuthToken = () => {
    return localStorage.getItem('accessToken');
  };

  const handleSendVerificationOtp = async () => {
    if (countdown > 0) return;

    setIsSendingOtp(true);
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('No authentication token found. Please log in again.');
      }

      console.log('📤 Sending OTP request with token:', token ? 'Token exists' : 'No token');

      const response = await fetch('http://localhost:8080/api/v1.0/send-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      console.log('📡 Send OTP response status:', response.status);

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Authentication failed. Please log in again.');
        }
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to send verification code');
      }

      const result = await response.json();
      console.log('✅ OTP sent successfully:', result);

      toast.success('Verification code sent to your email!');
      setCountdown(60);
      setShowVerifyEmail(true);
      
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
    } catch (error: any) {
      console.error('❌ Send OTP error:', error);
      toast.error(error.message || 'Failed to send verification code');
      
      if (error.message.includes('Authentication failed')) {
        setTimeout(() => {
          onLogout();
        }, 2000);
      }
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (otp.length !== 6) {
      toast.error('Please enter a valid 6-digit code');
      return;
    }

    setIsLoading(true);
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('No authentication token found. Please log in again.');
      }

      console.log('📤 Verifying OTP with token:', token ? 'Token exists' : 'No token');

      const response = await fetch('http://localhost:8080/api/v1.0/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ otp: otp }),
      });

      console.log('📡 Verify OTP response status:', response.status);

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Authentication failed. Please log in again.');
        }
        
        const errorText = await response.text();
        let errorMessage = 'Invalid verification code';
        
        if (errorText) {
          try {
            const errorData = JSON.parse(errorText);
            errorMessage = errorData.message || errorMessage;
          } catch {
            errorMessage = errorText || errorMessage;
          }
        }
        
        throw new Error(errorMessage);
      }

      // ✅ SUCCESS: Update verification status
      console.log('✅ OTP verified successfully (empty response)');

      const updatedUser = { 
        ...user, 
        isVerified: true 
      };
      
      localStorage.setItem('skillbridge_user', JSON.stringify(updatedUser));
      
      if (onUserUpdate) {
        onUserUpdate(updatedUser);
      }

      toast.success('Email verified successfully!');
      
      setShowVerifyEmail(false);
      setOtp('');
      setCountdown(0);
      
      // ✅ Force refresh to update the UI
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      
    } catch (error: any) {
      console.error('❌ Verify OTP error:', error);
      toast.error(error.message || 'Invalid verification code');
      
      if (error.message.includes('Authentication failed')) {
        setTimeout(() => {
          onLogout();
        }, 2000);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseVerifyEmail = () => {
    setShowVerifyEmail(false);
    setOtp('');
    setCountdown(0);
  };

  return (
    <header className="h-16 border-b bg-white flex items-center justify-between px-6 gap-4">
      {/* Left Section - Logo */}
      <div className="flex items-center">
        <button 
          onClick={() => onNavigate('dashboard')} 
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <Target className="w-6 h-6 text-blue-600" />
          <span className="text-lg font-semibold">Skill Bridge</span>
        </button>
      </div>

      {/* Middle Section - Search Bar */}
      <div className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search jobs, skills, courses..."
            className="pl-10"
          />
        </div>
      </div>

      {/* Right Section - Notifications & User Menu */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5" />
              {notificationCount > 0 && (
                <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 text-xs bg-red-500 text-white">
                  {notificationCount}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="max-h-96 overflow-y-auto">
              <div className="p-3 hover:bg-gray-50 cursor-pointer border-b">
                <p className="text-sm">New job match: Senior Frontend Developer</p>
                <p className="text-xs text-gray-500 mt-1">2 hours ago</p>
              </div>
              <div className="p-3 hover:bg-gray-50 cursor-pointer border-b">
                <p className="text-sm">You earned the "Profile Complete" badge!</p>
                <p className="text-xs text-gray-500 mt-1">5 hours ago</p>
              </div>
              <div className="p-3 hover:bg-gray-50 cursor-pointer">
                <p className="text-sm">Continue your Java course - 40% complete</p>
                <p className="text-xs text-gray-500 mt-1">1 day ago</p>
              </div>
            </div>
            <DropdownMenuSeparator />
            <div className="p-2">
              <Button variant="ghost" size="sm" className="w-full">
                View All Notifications
              </Button>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Menu - Only Avatar */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="p-2 hover:bg-gray-100 rounded-full">
              <Avatar className="w-8 h-8 border">
                <AvatarFallback className={`${user?.isVerified ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'} font-semibold`}>
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel className="flex flex-col p-4">
              <span className="font-semibold text-base">{user?.name || 'User'}</span>
              <span className="text-sm text-gray-500 mt-1">{user?.email}</span>
              <div className="flex items-center gap-1 mt-2">
                {user?.isVerified ? (
                  <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">
                    <Check className="w-3 h-3 mr-1" />
                    Verified
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 text-xs">
                    <Mail className="w-3 h-3 mr-1" />
                    Not Verified
                  </Badge>
                )}
              </div>
            </DropdownMenuLabel>
            
            <DropdownMenuSeparator />

            {/* Verify Email Option - Only show if user is actually not verified */}
            {shouldShowVerifyEmail && (
              <>
                <DropdownMenuItem 
                  onClick={handleSendVerificationOtp}
                  className="flex items-center gap-2 cursor-pointer text-blue-600 p-3"
                  disabled={isSendingOtp || countdown > 0}
                >
                  <Mail className="w-4 h-4" />
                  <span>
                    {isSendingOtp ? 'Sending...' : countdown > 0 ? `Resend in ${countdown}s` : 'Verify Email'}
                  </span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}

            {/* Logout Option */}
            <DropdownMenuItem 
              onClick={onLogout} 
              className="flex items-center gap-2 cursor-pointer text-red-600 p-3"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Email Verification Modal */}
      {showVerifyEmail && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Verify Your Email</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleCloseVerifyEmail}
                className="h-8 w-8 rounded-full hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <p className="text-gray-600 mb-4">
              We've sent a 6-digit verification code to:
              <br />
              <strong className="text-gray-900">{user?.email}</strong>
            </p>

            <div className="space-y-4">
              <div>
                <label htmlFor="otp-input" className="text-sm font-medium mb-2 block">
                  Enter Verification Code
                </label>
                <Input
                  id="otp-input"
                  type="text"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="text-center text-lg font-mono tracking-widest border-2 focus:border-blue-500"
                  maxLength={6}
                  disabled={isLoading}
                />
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleCloseVerifyEmail}
                  variant="outline"
                  className="flex-1"
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleVerifyEmail}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  disabled={isLoading || otp.length !== 6}
                >
                  {isLoading ? 'Verifying...' : 'Verify Email'}
                </Button>
              </div>

              <div className="text-center">
                <button
                  onClick={handleSendVerificationOtp}
                  disabled={isSendingOtp || countdown > 0}
                  className="text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-400 disabled:cursor-not-allowed"
                >
                  {isSendingOtp ? 'Sending...' : countdown > 0 ? `Resend code in ${countdown}s` : 'Resend code'}
                </button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded p-3">
                <p className="text-sm text-blue-800">
                  💡 <strong>Tip:</strong> Check your spam folder if you don't see the email within a few minutes.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}