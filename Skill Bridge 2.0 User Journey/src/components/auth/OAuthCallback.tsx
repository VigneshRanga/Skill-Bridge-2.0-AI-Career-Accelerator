import { useEffect } from 'react';
import { toast } from 'sonner';
import { User } from '../../types/auth';

interface OAuthCallbackProps {
  onLogin: (userData: User) => void;
  onNavigate: (page: string) => void;
  setIsOAuthRedirect?: (isRedirect: boolean) => void;
}

export default function OAuthCallback({ onLogin, onNavigate, setIsOAuthRedirect }: OAuthCallbackProps) {
  useEffect(() => {
    const handleOAuthCallback = async () => {
      // Get URL parameters
      const urlParams = new URLSearchParams(window.location.search);
      
      const success = urlParams.get('success');
      const email = urlParams.get('email');
      const name = urlParams.get('name');
      const provider = urlParams.get('provider');
      const token = urlParams.get('token'); // ✅ This will ALWAYS be there now
      const userId = urlParams.get('userId');

      console.log('🔐 OAuth Callback - Token received:', token ? 'YES' : 'NO');

      if (success === 'true' && email && token) {
        try {
          // ✅ PERMANENT: Always store token in localStorage
          localStorage.setItem('accessToken', token);
          
          // Create complete user object
          const userData: User = {
            id: userId || `user-${Date.now()}`,
            name: name || email.split('@')[0],
            email: email,
            isVerified: true,
            provider: 'google',
            profileCompleteness: 0, // Will be fetched from API
            careerReadiness: 0,     // Will be fetched from API  
            skills: [],
            targetRole: ''
          };
          
          // ✅ Store user data
          localStorage.setItem('skillbridge_user', JSON.stringify(userData));
          
          console.log('✅ Google OAuth completed - token stored permanently');
          
          // Update auth state
          onLogin(userData);
          toast.success(`Welcome back, ${name || email}!`);
          
          // Clean up and redirect
          setIsOAuthRedirect?.(false);
          window.history.replaceState({}, '', '/'); // Clear URL
          onNavigate('dashboard');
          
        } catch (error) {
          console.error('OAuth callback error:', error);
          toast.error('Google login failed');
          setIsOAuthRedirect?.(false);
          onNavigate('login');
        }
      } else {
        console.error('OAuth failed - missing parameters:', { success, email, token });
        toast.error('Google login failed');
        setIsOAuthRedirect?.(false);
        onNavigate('login');
      }
    };

    handleOAuthCallback();
  }, [onLogin, onNavigate, setIsOAuthRedirect]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600">Completing Google login...</p>
      </div>
    </div>
  );
}