import { useState, useEffect } from "react";
import LandingPage from "./components/LandingPage";
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import ForgotPassword from "./components/auth/ForgotPassword";
import EmailVerification from "./components/auth/EmailVerification";
import DashboardLayout from "./components/dashboard/DashboardLayout";
import OAuthCallback from './components/auth/OAuthCallback';
import { Toaster } from "./components/ui/sonner";
import { authService } from "./services/authService";
import { User } from "./types/auth";

type Page =
  | "landing"
  | "login"
  | "register"
  | "forgot-password"
  | "verify-email"
  | "dashboard"
  | "profile"
  | "job-matches"
  | "job-search"
  | "saved-jobs"
  | "applications"
  | "learning-path"
  | "skill-gap"
  | "progress"
  | "mock-interviews"
  | "interview-qa"
  | "interview-performance"
  | "settings"
  | "oauth-callback";

function App() {
  const [currentPage, setCurrentPage] = useState<Page>("landing");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [emailForVerification, setEmailForVerification] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isOAuthRedirect, setIsOAuthRedirect] = useState(false);

  useEffect(() => {
    checkAuthentication();
  }, []);

  const checkAuthentication = async () => {
    try {
      // ✅ FIX: Always get the latest user data from localStorage
      const userStr = localStorage.getItem('skillbridge_user');
      const token = localStorage.getItem('accessToken');
      
      if (userStr && token) {
        const user = JSON.parse(userStr);
        setUser(user);
        setIsAuthenticated(true);
        setCurrentPage("dashboard");
        console.log('✅ User authenticated from localStorage:', user);
      } else {
        // ✅ Check for OAuth callback on initial load
        checkForOAuthCallback();
      }
    } catch (error) {
      console.error("Auth check error:", error);
      await authService.logout();
    } finally {
      setIsLoading(false);
    }
  };

  const checkForOAuthCallback = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('success');
    const email = urlParams.get('email');

    if (success === 'true' && email) {
      console.log('🔐 OAuth callback detected on initial load');
      setIsOAuthRedirect(true);
      setCurrentPage('oauth-callback');
    }
  };

  // ✅ Add user sync function
  const syncUserState = () => {
    try {
      const userStr = localStorage.getItem('skillbridge_user');
      const token = localStorage.getItem('accessToken');
      
      if (userStr && token) {
        const latestUser = JSON.parse(userStr);
        setUser(latestUser);
        console.log('🔄 User state synced:', latestUser);
      }
    } catch (error) {
      console.error('Error syncing user state:', error);
    }
  };

  const navigateTo = (page: Page) => {
    console.log('🔄 Navigating to:', page);
    setCurrentPage(page);
  };

  const handleLogin = (userData: User) => {
    console.log('✅ handleLogin called with:', userData);
    setUser(userData);
    setIsAuthenticated(true);
    setIsOAuthRedirect(false);
    setCurrentPage("dashboard");
  };

  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
    setIsAuthenticated(false);
    setIsOAuthRedirect(false);
    navigateTo("landing");
  };

  // ✅ Updated: Remove email verification redirect after registration
  const handleRegisterSuccess = () => {
    // No longer needed - registration now redirects to login directly
    console.log('Registration completed successfully');
  };

  // ✅ Check for OAuth callback on URL changes
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const success = urlParams.get('success');
    const email = urlParams.get('email');

    if (success === 'true' && email && currentPage !== 'oauth-callback') {
      console.log('🔐 OAuth callback detected in useEffect');
      setIsOAuthRedirect(true);
      setCurrentPage('oauth-callback');
    }
  }, [currentPage]);

  // Debug user state changes
  useEffect(() => {
    console.log('🔄 App user state updated:', user);
    console.log('💾 Current localStorage user:', localStorage.getItem('skillbridge_user'));
  }, [user]);

  // ✅ Redirect logic - Skip during OAuth flow
  useEffect(() => {
    console.log('🔄 Auth state update:', { 
      isAuthenticated, 
      currentPage, 
      isLoading, 
      isOAuthRedirect 
    });

    // If we're in OAuth callback, don't redirect
    if (currentPage === 'oauth-callback' || isOAuthRedirect) {
      console.log('⏸️ Skipping redirect - OAuth flow in progress');
      return;
    }

    // Redirect to dashboard if authenticated and on auth pages
    if (isAuthenticated && 
        ["landing", "login", "register", "forgot-password", "verify-email"].includes(currentPage)) {
      console.log('➡️ Redirecting to dashboard (authenticated)');
      setCurrentPage("dashboard");
      return;
    }

    // Redirect to login if not authenticated and trying to access protected pages
    const protectedPages: Page[] = [
      "dashboard", "profile", "job-matches", "job-search", "saved-jobs", 
      "applications", "learning-path", "skill-gap", "progress", 
      "mock-interviews", "interview-qa", "interview-performance", "settings"
    ];
    
    if (!isAuthenticated && !isLoading && protectedPages.includes(currentPage)) {
      console.log('⬅️ Redirecting to login (not authenticated)');
      setCurrentPage("login");
    }
  }, [isAuthenticated, currentPage, isLoading, isOAuthRedirect]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Toaster />
      {currentPage === "landing" && (
        <LandingPage onNavigate={navigateTo} />
      )}
      {currentPage === "login" && (
        <Login onLogin={handleLogin} onNavigate={navigateTo} />
      )}
      {currentPage === "register" && (
        <Register
          onNavigate={navigateTo}
          onRegisterSuccess={handleRegisterSuccess}
        />
      )}
      {currentPage === "forgot-password" && (
        <ForgotPassword onNavigate={navigateTo} />
      )}
      {currentPage === "verify-email" && (
        <EmailVerification
          onNavigate={navigateTo}
          email={emailForVerification}
        />
      )}
      {currentPage === "oauth-callback" && (
        <OAuthCallback 
          onLogin={handleLogin} 
          onNavigate={navigateTo} 
          setIsOAuthRedirect={setIsOAuthRedirect} 
        />
      )}
      {isAuthenticated && user && (
        <DashboardLayout
          user={user}
          onLogout={handleLogout}
          currentPage={currentPage}
          onNavigate={navigateTo}
          onUserUpdate={syncUserState} // ✅ Pass the sync function
        />
      )}
    </>
  );
}

export default App;