import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress as ProgressBar } from '../ui/progress';
import { Button } from '../ui/button';
import { TrendingUp, Award, Clock, BookOpen, Target, Loader } from 'lucide-react';
import { learningService } from '../../services/learningService';

interface WeeklyActivity {
  day: string;
  hours: number;
  applications: number;
}

interface ProgressSummary {
  coursesCompleted: number;
  hoursInvested: number;
  skillsGained: number;
  currentStreak: number;
  overallProgress: number;
}

interface SkillGrowth {
  skill: string;
  previous: number;
  current: number;
  growth: number;
}

// Helper function to format numbers to 1 decimal place
const formatToOneDecimal = (num: number): string => {
  return num.toFixed(1);
};

// Helper function to format without decimals (for milestones)
const formatWithoutDecimals = (num: number): string => {
  return Math.round(num).toString();
};

export default function Progress() {
  const [weeklyActivity, setWeeklyActivity] = useState<WeeklyActivity[]>([]);
  const [progressSummary, setProgressSummary] = useState<ProgressSummary | null>(null);
  const [skillGrowth, setSkillGrowth] = useState<SkillGrowth[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProgressData();
  }, []);

  const loadProgressData = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      const [weeklyData, summaryData, skillGapData] = await Promise.all([
        learningService.getWeeklyProgress(),
        learningService.getProgressSummary(),
        learningService.getSkillGapAnalysis()
      ]);

      setWeeklyActivity(weeklyData);

      const transformedSummary: ProgressSummary = {
        ...summaryData,
        overallProgress: Math.min(
          100,
          skillGapData.matchPercentage || (summaryData.coursesCompleted / 10) * 100
        )
      };
      setProgressSummary(transformedSummary);

      const growthData: SkillGrowth[] = skillGapData.yourSkills
        .filter((skill) => skill.yourLevel !== undefined)
        .map((skill) => ({
          skill: skill.name,
          previous: Math.max(0, (skill.yourLevel || 0) - 15),
          current: skill.yourLevel || 0,
          growth: 15
        }));
      setSkillGrowth(growthData);
    } catch (error) {
      console.error('Error loading progress data:', error);
      setError('Failed to load progress data. Please try again later.');

      setWeeklyActivity([]);
      setProgressSummary({
        coursesCompleted: 0,
        hoursInvested: 0,
        skillsGained: 0,
        currentStreak: 0,
        overallProgress: 0
      });
      setSkillGrowth([]);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl mb-2">Progress Tracking</h1>
          <p className="text-gray-600">Monitor your learning journey and achievements</p>
        </div>
        <div className="flex items-center justify-center h-64">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Loading your progress...</span>
        </div>
      </div>
    );
  }

  const totalHours = weeklyActivity.reduce((total, day) => total + day.hours, 0);
  const totalApplications = weeklyActivity.reduce((total, day) => total + day.applications, 0);

  // Format numbers to 1 decimal place
  const formattedTotalHours = formatToOneDecimal(totalHours);
  const formattedHoursInvested = progressSummary ? formatToOneDecimal(progressSummary.hoursInvested) : '0.0';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Progress Tracking</h1>
        <p className="text-gray-600">Monitor your learning journey and achievements</p>
        {error && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mt-2">
            <p className="text-yellow-800 text-sm">{error}</p>
          </div>
        )}
      </div>

      {/* Overall Progress */}
      {progressSummary && (
        <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader>
            <CardTitle>Career Readiness Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <div className="flex justify-between mb-2">
                <span>Overall Progress</span>
                <span>{progressSummary.overallProgress}%</span>
              </div>
              <ProgressBar value={progressSummary.overallProgress} className="h-3" />
            </div>
            <p className="text-sm text-gray-600">
              {progressSummary.overallProgress >= 80 ? (
                <strong>Excellent progress! You're getting close to job readiness.</strong>
              ) : progressSummary.overallProgress >= 50 ? (
                <strong>Good progress! Keep building your skills consistently.</strong>
              ) : (
                <strong>Getting started! Focus on building foundational skills.</strong>
              )}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Weekly Activity - FIXED SECTION */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            This Week's Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          {weeklyActivity.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Clock className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>No activity data for this week</p>
              <p className="text-sm mt-1">Start learning to see your progress here</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-7 gap-2 mb-6">
                {weeklyActivity.map((day) => (
                  <div key={day.day} className="text-center">
                    <div className="text-xs text-gray-600 mb-2">{day.day}</div>
                    <div
                      className="h-24 rounded flex items-end justify-center p-2 relative"
                      style={{
                        backgroundColor:
                          day.hours > 0
                            ? `rgba(37, 99, 235, ${Math.min(day.hours / 3, 1)})`
                            : '#f3f4f6'
                      }}
                    >
                      {/* FLOORED TEXT AT BOTTOM */}
                      <div
                        className={`text-xs absolute bottom-2 left-0 right-0 ${
                          day.hours > 0 ? 'text-white' : 'text-gray-400'
                        }`}
                      >
                        {/* Format individual day hours to 1 decimal place */}
                        {formatToOneDecimal(day.hours)}h
                      </div>
                    </div>
                    {day.applications > 0 && (
                      <Badge variant="outline" className="text-xs mt-2">
                        {day.applications} app
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  {/* Format total hours to 1 decimal place */}
                  <div className="text-2xl mb-1">{formattedTotalHours}h</div>
                  <p className="text-sm text-gray-600">Learning Hours</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl mb-1">{totalApplications}</div>
                  <p className="text-sm text-gray-600">Applications</p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl mb-1">
                    {progressSummary?.currentStreak || 0}
                  </div>
                  <p className="text-sm text-gray-600">Day Streak</p>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Skill Growth */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Skill Growth Over Time
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {skillGrowth.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <TrendingUp className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>No skill growth data available</p>
              <p className="text-sm mt-1">Complete courses to track skill growth</p>
            </div>
          ) : (
            skillGrowth.map((item) => (
              <div key={item.skill}>
                <div className="flex justify-between mb-2">
                  <span>{item.skill}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">{formatToOneDecimal(item.previous)}%</span>
                    <span className="text-sm">→</span>
                    <span className="text-sm">{formatToOneDecimal(item.current)}%</span>
                    <Badge className="bg-green-100 text-green-700 border-green-300">
                      +{formatToOneDecimal(item.growth)}%
                    </Badge>
                  </div>
                </div>
                <div className="relative">
                  <ProgressBar value={item.current} className="bg-gray-200" />
                  <div
                    className="absolute top-0 h-full bg-gray-300 rounded-full opacity-50"
                    style={{ width: `${item.previous}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            Recent Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {progressSummary && progressSummary.coursesCompleted > 0 && (
              <div className="flex items-start gap-3 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="text-3xl">🏆</div>
                <div>
                  <p>Course Completer</p>
                  <p className="text-sm text-gray-600">
                    Completed {progressSummary.coursesCompleted} course
                    {progressSummary.coursesCompleted !== 1 ? 's' : ''}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Ongoing</p>
                </div>
              </div>
            )}

            {progressSummary && progressSummary.hoursInvested >= 10 && (
              <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="text-3xl">⏱️</div>
                <div>
                  <p>Dedicated Learner</p>
                  <p className="text-sm text-gray-600">
                    {/* Format hoursInvested to 1 decimal place */}
                    Invested {formattedHoursInvested} hours in learning
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Ongoing</p>
                </div>
              </div>
            )}

            {progressSummary && progressSummary.currentStreak >= 3 && (
              <div className="flex items-start gap-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
                <div className="text-3xl">💪</div>
                <div>
                  <p>Consistent Learner</p>
                  <p className="text-sm text-gray-600">
                    {progressSummary.currentStreak}-day learning streak
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Active</p>
                </div>
              </div>
            )}

            {progressSummary && progressSummary.skillsGained > 0 && (
              <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="text-3xl">📚</div>
                <div>
                  <p>Skill Builder</p>
                  <p className="text-sm text-gray-600">
                    Gained {progressSummary.skillsGained} new skill
                    {progressSummary.skillsGained !== 1 ? 's' : ''}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Ongoing</p>
                </div>
              </div>
            )}

            {(!progressSummary || progressSummary.coursesCompleted === 0) && (
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200 opacity-50">
                <div className="text-3xl">🚀</div>
                <div>
                  <p>First Course</p>
                  <p className="text-sm text-gray-600">Complete your first course</p>
                  <p className="text-xs text-gray-500 mt-1">Locked</p>
                </div>
              </div>
            )}

            {(!progressSummary || progressSummary.hoursInvested < 10) && (
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200 opacity-50">
                <div className="text-3xl">🌟</div>
                <div>
                  <p>Learning Champion</p>
                  <p className="text-sm text-gray-600">Reach 10 learning hours</p>
                  <p className="text-xs text-gray-500 mt-1">Locked</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Milestones - UPDATED: No decimal points here */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Upcoming Milestones
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-3 p-3 border rounded-lg">
            <BookOpen className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="flex-1">
              <p>Complete 5 Courses</p>
              <p className="text-sm text-gray-600">
                {progressSummary
                  ? `${formatWithoutDecimals(progressSummary.coursesCompleted)}/5 courses completed`
                  : '0/5 courses completed'}
              </p>
              <ProgressBar
                value={
                  progressSummary
                    ? Math.min((progressSummary.coursesCompleted / 5) * 100, 100)
                    : 0
                }
                className="mt-2"
              />
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 border rounded-lg">
            <Target className="w-5 h-5 text-purple-600 mt-0.5" />
            <div className="flex-1">
              <p>Reach 80% Career Readiness</p>
              <p className="text-sm text-gray-600">
                {progressSummary ? `${formatWithoutDecimals(progressSummary.overallProgress)}/80%` : '0/80%'}
              </p>
              <ProgressBar
                value={progressSummary ? progressSummary.overallProgress : 0}
                className="mt-2"
              />
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 border rounded-lg">
            <Award className="w-5 h-5 text-green-600 mt-0.5" />
            <div className="flex-1">
              <p>Build 5 Skills</p>
              <p className="text-sm text-gray-600">
                {progressSummary ? `${formatWithoutDecimals(progressSummary.skillsGained)}/5 skills` : '0/5 skills'}
              </p>
              <ProgressBar
                value={
                  progressSummary
                    ? Math.min((progressSummary.skillsGained / 5) * 100, 100)
                    : 0
                }
                className="mt-2"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Refresh Button */}
      <div className="flex justify-center">
        <Button
          onClick={loadProgressData}
          variant="outline"
          className="flex items-center gap-2"
        >
          <Loader className="w-4 h-4" />
          Refresh Progress Data
        </Button>
      </div>
    </div>
  );
}