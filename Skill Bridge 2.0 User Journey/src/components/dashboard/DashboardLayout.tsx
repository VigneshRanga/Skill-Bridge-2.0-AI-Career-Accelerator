// src/components/dashboard/DashboardLayout.tsx
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import MainDashboard from './MainDashboard';
import ProfilePage from '../profile/ProfilePage';
import JobSearch from '../jobs/JobSearch';
import JobMatches from '../jobs/JobMatches';
import SavedJobs from '../jobs/SavedJobs';
import Applications from '../jobs/Applications';
import LearningPath from '../learning/LearningPath';
import SkillGap from '../learning/SkillGap';
import Progress from '../learning/Progress';
import MockInterviews from '../interview/MockInterviews';
import InterviewQA from '../interview/InterviewQA';
import InterviewPerformance from '../interview/InterviewPerformance';
import Settings from '../settings/Settings';

interface DashboardLayoutProps {
  user: any;
  onLogout: () => void;
  currentPage: string;
  onNavigate: (page: string) => void;
  onUserUpdate?: (updatedUser: any) => void;
}

export default function DashboardLayout({
  user,
  onLogout,
  currentPage,
  onNavigate,
  onUserUpdate,
}: DashboardLayoutProps) {
  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <TopNav
        user={user}
        onLogout={onLogout}
        onNavigate={onNavigate}
        onUserUpdate={onUserUpdate}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar currentPage={currentPage} onNavigate={onNavigate} />
        <main className="flex-1 overflow-y-auto p-6">
          {currentPage === 'dashboard' && (
            <MainDashboard user={user} onNavigate={onNavigate} />
          )}
          {currentPage === 'profile' && <ProfilePage user={user} />}
          {currentPage === 'job-matches' && <JobMatches />}
          {currentPage === 'job-search' && <JobSearch />}
          {currentPage === 'saved-jobs' && <SavedJobs />}
          {currentPage === 'applications' && <Applications />}
          {currentPage === 'learning-path' && <LearningPath />}
          {currentPage === 'skill-gap' && <SkillGap />}
          {currentPage === 'progress' && <Progress />}
          {currentPage === 'mock-interviews' && (
            <MockInterviews onNavigate={onNavigate} />
          )}
          {currentPage === 'interview-qa' && <InterviewQA />}
          {currentPage === 'interview-performance' && (
            <InterviewPerformance onNavigate={onNavigate} />
          )}
          {currentPage === 'settings' && <Settings user={user} />}
        </main>
      </div>
    </div>
  );
}
