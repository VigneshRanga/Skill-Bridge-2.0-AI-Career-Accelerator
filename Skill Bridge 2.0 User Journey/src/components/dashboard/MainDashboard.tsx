import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import {
  Target,
  TrendingUp,
  CheckCircle2,
  Heart,
  MapPin,
  DollarSign,
  Clock,
  BookOpen,
  Briefcase,
  Award,
  AlertCircle
} from 'lucide-react';
import { profileService } from '../../services/profileService';
import { StudentProfile } from '../../types/profile';
import { jobService } from '../../services/jobService';
import { Job } from '../../types/job';
import { toast } from 'sonner';

interface MainDashboardProps {
  user: any;
  onNavigate: (page: string) => void;
}

interface DashboardData {
  profile: StudentProfile | null;
  profileCompleteness: number;
  isReadyForSkillGapAnalysis: boolean;
  isLoading: boolean;
}

// Fallback jobs for demo, shown if API gives no matches
const fallbackJobRecommendations = [
  {
    id: 1,
    title: 'Senior Frontend Developer',
    company: 'TechCorp Inc.',
    location: 'San Francisco, CA',
    salary: '$120k - $160k',
    matchScore: 92,
    type: 'Full-time',
    skills: ['React', 'TypeScript', 'Node.js'],
    posted: '2 days ago'
  },
  {
    id: 2,
    title: 'React Developer',
    company: 'StartupXYZ',
    location: 'Remote',
    salary: '$100k - $140k',
    matchScore: 88,
    type: 'Full-time',
    skills: ['React', 'JavaScript', 'CSS'],
    posted: '1 week ago'
  },
  {
    id: 3,
    title: 'Full Stack Engineer',
    company: 'Innovation Labs',
    location: 'New York, NY',
    salary: '$110k - $150k',
    matchScore: 85,
    type: 'Full-time',
    skills: ['React', 'Node.js', 'MongoDB'],
    posted: '3 days ago'
  },
  {
    id: 4,
    title: 'Frontend Engineer',
    company: 'Digital Solutions',
    location: 'Austin, TX',
    salary: '$95k - $130k',
    matchScore: 82,
    type: 'Full-time',
    skills: ['Vue.js', 'JavaScript', 'HTML/CSS'],
    posted: '5 days ago'
  }
];

export default function MainDashboard({ user, onNavigate }: MainDashboardProps) {
  // Main dashboard stats/profile state
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    profile: null,
    profileCompleteness: 0,
    isReadyForSkillGapAnalysis: false,
    isLoading: true
  });

  // Backend job recommendations state
  const [recommendedJobs, setRecommendedJobs] = useState<Job[]>([]);
  const [jobsLoading, setJobsLoading] = useState(true);

  // Pretty date for the header
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Load dashboard stats/profile and jobs on mount
  useEffect(() => {
    loadDashboardData();
    loadJobRecommendations();
  }, []);

  // Fetch profile stats + completeness
  const loadDashboardData = async () => {
    try {
      setDashboardData(prev => ({ ...prev, isLoading: true }));
      const [profile, completeness, skillGapReady] = await Promise.all([
        profileService.getProfile().catch(() => null),
        profileService.getProfileCompleteness().catch(() => 0),
        profileService.isReadyForSkillGapAnalysis().catch(() => false)
      ]);
      setDashboardData({
        profile,
        profileCompleteness: completeness,
        isReadyForSkillGapAnalysis: skillGapReady,
        isLoading: false
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setDashboardData(prev => ({ ...prev, isLoading: false }));
    }
  };

  // Fetch jobs from your backend, show fallback on error/empty
  const loadJobRecommendations = async () => {
    try {
      setJobsLoading(true);
      let jobs = await jobService.getJobMatches(0, 5);
      if (jobs.length === 0) {
        jobs = await jobService.searchJobs({ page: 0, size: 5 });
      }
      setRecommendedJobs(jobs);
    } catch (error: any) {
      toast.error('Could not load recommendations');
      setRecommendedJobs([]);
    } finally {
      setJobsLoading(false);
    }
  };

  // Derived stats
  const calculateCareerReadiness = (): number => {
    if (dashboardData.isLoading) return 0;
    const baseScore = dashboardData.profileCompleteness;
    let adjustment = 0;
    if (dashboardData.profile?.skills && dashboardData.profile.skills.length >= 5) adjustment += 10;
    if (dashboardData.profile?.workExperiences && dashboardData.profile.workExperiences.length > 0) adjustment += 15;
    if (dashboardData.profile?.education && dashboardData.profile.education.length > 0) adjustment += 10;
    return Math.min(baseScore + adjustment, 100);
  };

  const careerReadiness = Math.round(calculateCareerReadiness());
  const calculateSkillsReadiness = (): number => (
    Math.round(dashboardData.profile?.skills ? Math.min(dashboardData.profile.skills.length * 10, 100) : 0)
  );
  const skillsReadiness = calculateSkillsReadiness();

  // UI helpers for profile/role status
  const getTargetRoleText = () => {
    const targetRole = dashboardData.profile?.targetRole;
    return targetRole ? `for ${targetRole}` : 'for your target role';
  };

  // Dynamic priority tasks
  const getPriorityTasks = () => {
    const tasks = [];
    if (!dashboardData.profile?.targetRole) {
      tasks.push({
        id: 1, title: 'Set your target role',
        description: 'Required for skill gap analysis',
        icon: <Target className="w-5 h-5 text-orange-600 mt-0.5" />,
        bgColor: 'bg-orange-50', borderColor: 'border-orange-200',
        onClick: () => onNavigate('profile')
      });
    }
    if (dashboardData.profileCompleteness < 80) {
      tasks.push({
        id: 2, title: 'Complete your profile',
        description: `Currently at ${Math.round(dashboardData.profileCompleteness)}% - aim for 80%`,
        icon: <CheckCircle2 className="w-5 h-5 text-blue-600 mt-0.5" />,
        bgColor: 'bg-blue-50', borderColor: 'border-blue-200',
        onClick: () => onNavigate('profile')
      });
    }
    if (!dashboardData.isReadyForSkillGapAnalysis && dashboardData.profile?.targetRole) {
      tasks.push({
        id: 3, title: 'Add skills for analysis',
        description: 'Add more skills to enable skill gap analysis',
        icon: <TrendingUp className="w-5 h-5 text-purple-600 mt-0.5" />,
        bgColor: 'bg-purple-50', borderColor: 'border-purple-200',
        onClick: () => onNavigate('skills')
      });
    }
    if (dashboardData.isReadyForSkillGapAnalysis) {
      tasks.push({
        id: 4, title: 'Check skill gap analysis',
        description: 'See what skills you need for your target role',
        icon: <Target className="w-5 h-5 text-green-600 mt-0.5" />,
        bgColor: 'bg-green-50', borderColor: 'border-green-200',
        onClick: () => onNavigate('skill-gap')
      });
    }
    if (tasks.length === 0) {
      tasks.push(
        {
          id: 5, title: 'Apply to recommended jobs',
          description: '3 new matches available today',
          icon: <Briefcase className="w-5 h-5 text-green-600 mt-0.5" />,
          bgColor: 'bg-green-50', borderColor: 'border-green-200',
          onClick: () => onNavigate('job-matches')
        },
        {
          id: 6, title: 'Practice mock interviews',
          description: 'Improve your interview skills',
          icon: <Target className="w-5 h-5 text-purple-600 mt-0.5" />,
          bgColor: 'bg-purple-50', borderColor: 'border-purple-200',
          onClick: () => onNavigate('mock-interviews')
        }
      );
    }
    return tasks.slice(0, 3);
  };

  // If loading, show dashboard spinner
  if (dashboardData.isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl mb-2">Welcome back, {user?.name?.split(' ')[0] || 'there'}! 👋</h1>
          <p className="text-gray-600">{today}</p>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p>Loading your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header/introduction */}
      <div>
        <h1 className="text-3xl mb-2">Welcome back, {user?.name?.split(' ')[0] || 'there'}! 👋</h1>
        <p className="text-gray-600">{today}</p>
        {dashboardData.profile?.targetRole && (
          <p className="text-blue-600 mt-1">
            Ready to advance your career as a <strong>{dashboardData.profile.targetRole}</strong>
          </p>
        )}
      </div>

      {/* Main metric and quick stats */}
      <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-600" />
            Career Readiness Score
            {dashboardData.isReadyForSkillGapAnalysis && (
              <Badge className="bg-green-100 text-green-700 border-green-300 text-xs ml-2">
                Ready for Analysis
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-8">
            <div className="relative">
              <div className="w-32 h-32 rounded-full border-8 border-blue-600 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-3xl text-blue-600">{careerReadiness}%</div>
                  <div className="text-xs text-gray-600">Ready</div>
                </div>
              </div>
            </div>
            <div className="flex-1 space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm">Profile Completeness</span>
                  <span className="text-sm">{Math.round(dashboardData.profileCompleteness)}%</span>
                </div>
                <Progress value={dashboardData.profileCompleteness} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm">Skills Readiness</span>
                  <span className="text-sm">{skillsReadiness}%</span>
                </div>
                <Progress value={skillsReadiness} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm">Career Setup</span>
                  <span className="text-sm">
                    {dashboardData.profile?.targetRole ? 'Complete' : 'Incomplete'}
                  </span>
                </div>
                <Progress value={dashboardData.profile?.targetRole ? 100 : 30} className="h-2" />
                {!dashboardData.profile?.targetRole && (
                  <p className="text-xs text-orange-600 mt-1">
                    Set your target role to unlock personalized features
                  </p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => onNavigate('profile')}>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p>Complete Profile</p>
                <p className="text-sm text-gray-500">
                  {dashboardData.profileCompleteness < 80 ? `${Math.round(dashboardData.profileCompleteness)}% complete` : 'Profile complete!'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => onNavigate('mock-interviews')}>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Target className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p>Take Mock Interview</p>
                <p className="text-sm text-gray-500">Practice this week</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow cursor-pointer"
          onClick={() => onNavigate(dashboardData.isReadyForSkillGapAnalysis ? 'skill-gap' : 'profile')}>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${dashboardData.isReadyForSkillGapAnalysis ? 'bg-green-100' : 'bg-gray-100'}`}>
                <TrendingUp className={`w-5 h-5 ${dashboardData.isReadyForSkillGapAnalysis ? 'text-green-600' : 'text-gray-400'}`} />
              </div>
              <div>
                <p>Skill Gap Analysis</p>
                <p className="text-sm text-gray-500">
                  {dashboardData.isReadyForSkillGapAnalysis ? 'Ready to view' : 'Setup required'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Priority Tasks & This Week column */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Priority Tasks</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {getPriorityTasks().map(task => (
                <div key={task.id}
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer hover:shadow-sm transition-all ${task.bgColor} ${task.borderColor}`}
                  onClick={task.onClick}
                >
                  {task.icon}
                  <div className="flex-1">
                    <p className="text-sm">{task.title}</p>
                    <p className="text-xs text-gray-500 mt-1">{task.description}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">This Week</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Profile Progress</span>
                <span className="text-xl">{Math.round(dashboardData.profileCompleteness)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Skills Added</span>
                <span className="text-xl">{dashboardData.profile?.skills?.length || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Career Readiness</span>
                <span className="text-xl">+{Math.round(careerReadiness - (dashboardData.profileCompleteness || 0))}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Target Role</span>
                <span className="text-xl">{dashboardData.profile?.targetRole ? '✓' : '—'}</span>
              </div>
            </CardContent>
          </Card>
        </div>
        {/* Job Recommendations column (backend or fallback, loading UI) */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>
                  Recommended Jobs {dashboardData.profile?.targetRole && `for ${dashboardData.profile.targetRole}`}
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => onNavigate('job-matches')}>View All</Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {jobsLoading ? (
                <div className="py-8 text-center">
                  <div className="w-6 h-6 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                  <p className="text-sm text-gray-600">Loading job recommendations...</p>
                </div>
              ) : (recommendedJobs.length > 0 ? recommendedJobs : fallbackJobRecommendations).map((job) => (
                <div key={job.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg mb-1">{job.title}</h3>
                      <p className="text-gray-600 mb-2">{job.company}</p>
                      <div className="flex flex-wrap gap-2 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4" />
                          {job.salary}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {job.posted}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {typeof job.matchScore !== 'undefined' && (
                        <Badge className="bg-green-100 text-green-700 border-green-300">{job.matchScore}% Match</Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {job.skills?.map((skill: string) => (
                      <Badge key={skill} variant="outline">{skill}</Badge>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1" onClick={() => onNavigate('job-matches')}>Apply Now</Button>
                    <Button size="sm" variant="outline">
                      <Heart className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Learning Progress & Achievements - your code, unchanged */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Career Development
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {dashboardData.isReadyForSkillGapAnalysis ? (
              <>
                <div>
                  <div className="flex justify-between mb-2">
                    <div>
                      <p>Skill Gap Analysis Ready</p>
                      <p className="text-sm text-gray-500">
                        Personalized recommendations {getTargetRoleText()}
                      </p>
                    </div>
                    <Badge className="bg-green-100 text-green-700 border-green-300">Ready</Badge>
                  </div>
                  <Progress value={100} />
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm mb-2">
                    {dashboardData.profile?.targetRole 
                      ? `Your profile is ready for detailed skill gap analysis for ${dashboardData.profile.targetRole}`
                      : 'Your profile is ready for skill gap analysis'
                    }
                  </p>
                  <Button variant="link" size="sm" className="mt-2 p-0" onClick={() => onNavigate('skill-gap')}>
                    View Skill Gap Analysis →
                  </Button>
                </div>
              </>
            ) : (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm mb-2">
                      {!dashboardData.profile?.targetRole 
                        ? 'Set your target role to enable personalized skill gap analysis'
                        : 'Add more skills to your profile to enable skill gap analysis'
                      }
                    </p>
                    <Button
                      variant="link"
                      size="sm"
                      className="p-0 text-orange-600"
                      onClick={() => onNavigate('profile')}
                    >
                      {!dashboardData.profile?.targetRole ? 'Set Target Role' : 'Add Skills'} →
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            Your Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className={`text-center p-4 rounded-lg border ${dashboardData.profileCompleteness >= 80 ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
              <div className="text-3xl mb-2">{dashboardData.profileCompleteness >= 80 ? '🏆' : '📝'}</div>
              <p>{dashboardData.profileCompleteness >= 80 ? 'Profile Complete' : 'Profile Progress'}</p>
              <p className="text-xs text-gray-500 mt-1">
                {dashboardData.profileCompleteness >= 80
                  ? 'Great job!'
                  : `${Math.round(dashboardData.profileCompleteness)}% complete`
                }
              </p>
            </div>
            <div className={`text-center p-4 rounded-lg border ${dashboardData.profile?.skills && dashboardData.profile.skills.length >= 5 ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}`}>
              <div className="text-3xl mb-2">{dashboardData.profile?.skills && dashboardData.profile.skills.length >= 5 ? '💪' : '📚'}</div>
              <p>Skills Mastered</p>
              <p className="text-xs text-gray-500 mt-1">
                {dashboardData.profile?.skills?.length || 0} skills added
              </p>
            </div>
            <div className={`text-center p-4 rounded-lg border ${dashboardData.isReadyForSkillGapAnalysis ? 'bg-purple-50 border-purple-200' : 'bg-gray-50 border-gray-200'}`}>
              <div className="text-3xl mb-2">{dashboardData.isReadyForSkillGapAnalysis ? '🎯' : '⏳'}</div>
              <p>Career Setup</p>
              <p className="text-xs text-gray-500 mt-1">
                {dashboardData.isReadyForSkillGapAnalysis
                  ? 'Ready for analysis'
                  : 'Setup in progress'
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
