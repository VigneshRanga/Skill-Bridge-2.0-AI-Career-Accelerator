import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import {
  Target,
  CheckCircle2,
  XCircle,
  TrendingUp,
  BookOpen,
  AlertCircle,
  Loader
} from 'lucide-react';
import { profileService } from '../../services/profileService';
import {
  learningService,
  SkillGapResponse,
  LearningPathResponse
} from '../../services/learningService';
import { StudentProfile } from '../../types/profile';

interface SkillGapProps {
  user?: any;
}

export default function SkillGap({ user }: SkillGapProps) {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [skillGapData, setSkillGapData] = useState<SkillGapResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isReadyForAnalysis, setIsReadyForAnalysis] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [launchingSkill, setLaunchingSkill] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      const [profileData, skillData] = await Promise.all([
        profileService.getProfile().catch(() => null),
        learningService.getSkillGapAnalysis()
      ]);

      setProfile(profileData);
      setSkillGapData(skillData);

      const ready = !!(
        skillData.targetRole &&
        (skillData.yourSkills.length > 0 || skillData.requiredSkills.length > 0)
      );
      setIsReadyForAnalysis(ready);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load skill gap analysis. Please try again later.');
      setIsReadyForAnalysis(false);
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ New: Start Learning handler – opens the first resource video for that skill
  const handleStartLearning = async (skillName: string): Promise<void> => {
    try {
      setLaunchingSkill(skillName);
      setError(null);

      const learningPathData: LearningPathResponse = await learningService.getLearningPath();

      // Find the skill block with the same name
      const skillBlock = learningPathData.learningPath.find(
        (s) => s.skillName.toLowerCase() === skillName.toLowerCase()
      );

      // Pick the first resource for that skill
      const firstResource = skillBlock?.resources?.[0];

      if (firstResource && firstResource.url) {
        // Open the video / course in a new tab
        window.open(firstResource.url, '_blank');
      } else {
        // Fallback – at least navigate user to the Learning Path page
        window.location.href = '/dashboard/learning-path';
      }
    } catch (error) {
      console.error('Error starting learning for skill:', skillName, error);
      setError('Unable to open learning resource for this skill right now.');
    } finally {
      setLaunchingSkill(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl mb-2">Skill Gap Analysis</h1>
          <p className="text-gray-600">Compare your skills with your target role</p>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
            <p>Loading your skill analysis...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isReadyForAnalysis || !skillGapData) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl mb-2">Skill Gap Analysis</h1>
          <p className="text-gray-600">Compare your skills with your target role</p>
        </div>

        <Card className="border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-white">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center text-white flex-shrink-0">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl mb-2">Setup Required</h3>
                <p className="text-gray-600 mb-4">
                  {error
                    ? error
                    : 'You need to set up your profile with skills and target role to enable skill gap analysis. This helps us provide personalized recommendations for your career goals.'}
                </p>
                <div className="flex gap-3 flex-wrap">
                  <Button onClick={() => (window.location.href = '/dashboard/profile')}>
                    Set Up Profile
                  </Button>
                  <Button variant="outline" onClick={loadData}>
                    Check Again
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { targetRole, matchPercentage, yourSkills, requiredSkills, missingSkills, prioritySkills } =
    skillGapData;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Skill Gap Analysis</h1>
        <p className="text-gray-600">Compare your skills with your target role</p>
        {error && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mt-2">
            <p className="text-yellow-800 text-sm">{error}</p>
          </div>
        )}
      </div>

      {/* Target Role */}
      <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-white">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Target Role</p>
              <h2 className="text-2xl mb-2">{targetRole}</h2>
              <p className="text-gray-600">
                {yourSkills.length} skills • {matchPercentage}% match with required skills
                {profile?.experienceLevel && (
                  <span className="ml-2 text-purple-600">
                    ({profile.experienceLevel} level)
                  </span>
                )}
              </p>
            </div>
            <div className="w-24 h-24 rounded-full border-8 border-purple-600 flex items-center justify-center">
              <div className="text-center">
                <div className="text-xl text-purple-600">{matchPercentage}%</div>
                <div className="text-xs text-gray-600">Match</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Skills Comparison */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Your Skills */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              Your Current Skills
              <Badge variant="outline" className="ml-2">
                {yourSkills.length} skills
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {yourSkills.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <AlertCircle className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No skills identified yet</p>
                <p className="text-sm mt-1">Add skills to your profile to see them here</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => (window.location.href = '/dashboard/profile?tab=skills')}
                >
                  Add Skills
                </Button>
              </div>
            ) : (
              yourSkills.map((skill) => (
                <div key={skill.name}>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium">{skill.name}</span>
                    <span className="text-sm text-gray-600">
                      {skill.yourLevel ?? skill.level}%
                    </span>
                  </div>
                  <Progress value={skill.yourLevel ?? skill.level} className="bg-green-100" />
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Required Skills */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-600" />
              Required Skills for {targetRole}
              <Badge variant="outline" className="ml-2">
                {requiredSkills.length} skills
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {requiredSkills.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Target className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No required skills data available</p>
                <p className="text-sm mt-1">Try refreshing or check back later</p>
              </div>
            ) : (
              requiredSkills.map((skill) => (
                <div
                  key={skill.name}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-2 flex-1">
                    {skill.hasSkill ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span
                          className={`font-medium ${
                            skill.hasSkill ? 'text-green-700' : 'text-red-700'
                          }`}
                        >
                          {skill.name}
                        </span>
                        <span className="text-xs text-gray-500">
                          Required: {skill.level}%
                        </span>
                      </div>
                      {skill.hasSkill && skill.yourLevel !== undefined && (
                        <div className="text-xs text-gray-600">
                          Your level: {skill.yourLevel}%
                          {skill.yourLevel >= skill.level ? (
                            <span className="text-green-600 ml-1">✓ Proficient</span>
                          ) : (
                            <span className="text-orange-600 ml-1">
                              ({skill.level - skill.yourLevel}% to target)
                            </span>
                          )}
                        </div>
                      )}
                      {!skill.hasSkill && (
                        <div className="text-xs text-red-600">Skill gap identified</div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Priority Matrix */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Priority Skills to Learn
              <Badge variant="outline" className="ml-2">
                {missingSkills.length} skills to learn
              </Badge>
            </CardTitle>
            <Button onClick={() => (window.location.href = '/dashboard/learning-path')}>
              Generate Learning Plan
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {prioritySkills.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {missingSkills.length === 0 ? (
                <>
                  <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-green-400" />
                  <p className="text-lg text-green-600 mb-2">Great job! 🎉</p>
                  <p>You have all the required skills for your target role.</p>
                  <p className="text-sm mt-1">
                    Consider adding more advanced skills to stand out.
                  </p>
                </>
              ) : (
                <>
                  <AlertCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>No priority recommendations available</p>
                  <p className="text-sm mt-1">
                    Check back later for personalized learning suggestions
                  </p>
                </>
              )}
            </div>
          ) : (
            prioritySkills.map((skill) => (
              <div
                key={skill.name}
                className="border rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg mb-1 font-semibold">{skill.name}</h3>
                    <div className="flex gap-2 mb-2 flex-wrap">
                      <Badge
                        className={
                          skill.priority === 'High Priority'
                            ? 'bg-red-100 text-red-700 border-red-300'
                            : skill.priority.includes('Quick')
                            ? 'bg-green-100 text-green-700 border-green-300'
                            : 'bg-yellow-100 text-yellow-700 border-yellow-300'
                        }
                      >
                        {skill.priority}
                      </Badge>
                      <Badge variant="outline">Impact: {skill.impact}</Badge>
                      <Badge variant="outline">Effort: {skill.effort}</Badge>
                    </div>
                    <p className="text-sm text-gray-600">
                      Estimated time: <strong>{skill.timeToLearn}</strong>
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleStartLearning(skill.name)}
                    disabled={launchingSkill === skill.name}
                  >
                    <BookOpen className="w-4 h-4 mr-2" />
                    {launchingSkill === skill.name ? 'Opening...' : 'Start Learning'}
                  </Button>
                </div>

                <div>
                  <p className="text-sm mb-2 font-medium">Recommended Resources:</p>
                  <ul className="space-y-1">
                    {skill.resources.map((resource, idx) => (
                      <li
                        key={idx}
                        className="text-sm text-gray-600 flex items-start gap-2"
                      >
                        <span className="text-blue-600 mt-1">•</span>
                        <span>{resource}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Learning Path Preview */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white flex-shrink-0">
              🎯
            </div>
            <div className="flex-1">
              <h3 className="text-lg mb-2">
                {missingSkills.length > 0
                  ? 'Ready to Bridge the Gap?'
                  : 'Career Advancement Opportunities'}
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                {missingSkills.length > 0
                  ? `We've identified ${missingSkills.length} key skills to focus on for your target role (${targetRole}). Follow a personalized learning path to become job-ready.`
                  : `You have a strong foundation for ${targetRole}! Consider exploring advanced topics or adjacent technologies to further enhance your career prospects.`}
              </p>
              <div className="flex gap-2 flex-wrap">
                <Button
                  onClick={() => (window.location.href = '/dashboard/learning-path')}
                >
                  {missingSkills.length > 0
                    ? 'View Learning Path'
                    : 'Explore Advanced Topics'}
                </Button>
                <Button variant="outline" onClick={loadData}>
                  Refresh Analysis
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
