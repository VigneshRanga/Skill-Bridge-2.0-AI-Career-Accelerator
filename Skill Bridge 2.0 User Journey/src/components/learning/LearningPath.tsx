import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import {
  BookOpen,
  CheckCircle2,
  Lock,
  Play,
  Clock,
  Award,
  Loader,
  AlertCircle
} from 'lucide-react';
import {
  learningService,
  LearningPathResponse,
  LearningPathSkill,
  LearningPathResource,
  LearningResourceStatus
} from '../../services/learningService';
import InlineYouTubeModal from './InlineYouTubeModal';
import { useDebouncedSave } from '../../hooks/useDebouncedSave';
import { extractVideoId, isYouTubeUrl } from '../../utils/youtubeUtils';

export default function LearningPath() {
  const [learningData, setLearningData] = useState<LearningPathResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [modalResource, setModalResource] = useState<LearningPathResource | null>(null);
  const [modalStartSeconds, setModalStartSeconds] = useState(0);

  useEffect(() => {
    loadLearningData();
  }, []);

  const loadLearningData = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      // ✅ Fetch learning path with progress data included (no N+1 queries!)
      const data = await learningService.getLearningPath();

      // Backend now includes all progress fields in each resource:
      // - lastPositionSeconds
      // - durationSeconds  
      // - timeSpentMinutes
      // - status
      // - progressPercent (calculated server-side)

      setLearningData(data);
    } catch (error) {
      console.error('Error loading learning data:', error);
      setError('Failed to load learning path. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTrackResource = async (
    resource: LearningPathResource,
    statusOverride?: LearningResourceStatus
  ): Promise<void> => {
    try {
      setIsUpdating(true);

      const status: LearningResourceStatus =
        statusOverride || (resource.status === 'NOT_STARTED' ? 'IN_PROGRESS' : resource.status);

      // Small chunk for "continue", full duration-ish for "complete"
      const timeSpentMinutes =
        status === 'COMPLETED'
          ? resource.durationMinutes || 30
          : 15;

      await learningService.trackProgress(resource.resourceId, timeSpentMinutes, null, status);
      await loadLearningData();
    } catch (error) {
      console.error('Error tracking progress:', error);
      setError('Failed to update progress. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleOpenResource = async (resource: LearningPathResource, isWatchAgain: boolean = false): Promise<void> => {
    // Check if it's a YouTube video
    if (isYouTubeUrl(resource.url)) {
      const videoId = extractVideoId(resource.url);
      if (videoId) {
        // Get saved progress to determine start position
        const progress = await learningService.getResourceProgress(resource.resourceId);

        // Watch Again: start at 0, otherwise use lastPositionSeconds
        const startSeconds = isWatchAgain ? 0 : (progress?.lastPositionSeconds || 0);

        setModalStartSeconds(startSeconds);
        setModalResource(resource);
        return;
      }
    }

    // Not a YouTube video or couldn't extract ID - open in new tab
    window.open(resource.url, '_blank');
  };

  // ✅ OPTIMISTIC UI UPDATE - Update resource progress immediately
  const handleProgressUpdate = (resourceId: number, update: {
    maxWatchedSeconds: number;
    accumulatedPlaySeconds: number;
    durationSeconds: number; // Accurate duration from player
    status: LearningResourceStatus;
  }) => {
    if (!learningData) return;

    setLearningData(prev => {
      if (!prev) return prev;

      // Find the resource in learning path and update it
      const updatedPath = prev.learningPath.map(skill => ({
        ...skill,
        resources: skill.resources.map(resource => {
          if (resource.resourceId === resourceId) {
            // Use ACCURATE duration from player, not backend durationMinutes
            const newProgressPercent = update.durationSeconds > 0
              ? Math.min(100, (update.maxWatchedSeconds / update.durationSeconds) * 100)
              : resource.progressPercent;

            return {
              ...resource,
              progressPercent: newProgressPercent,
              status: update.status,
              lastPositionSeconds: Math.floor(update.maxWatchedSeconds) // Track for Resume button
            };
          }
          return resource;
        })
      }));

      return {
        ...prev,
        learningPath: updatedPath
      };
    });
  };

  const handleCloseModal = () => {
    setModalResource(null);
    setModalStartSeconds(0);
    // Optionally reload data to reconcile with server (but optimistic update already happened)
    // loadLearningData();
  };

  // Helper: Get button label based on status and lastPositionSeconds
  const getButtonLabel = (resource: LearningPathResource): string => {
    if (resource.status === 'COMPLETED') return 'Completed';

    // Show Resume only if user has opened before (lastPositionSeconds > 0)
    if (resource.lastPositionSeconds && resource.lastPositionSeconds > 0) {
      return 'Resume';
    }

    return 'Open';
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl mb-2">Learning Path</h1>
          <p className="text-gray-600">Your personalized journey to career readiness</p>
        </div>
        <div className="flex items-center justify-center h-64">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Loading your learning path...</span>
        </div>
      </div>
    );
  }

  if (!learningData) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl mb-2">Learning Path</h1>
          <p className="text-gray-600">Your personalized journey to career readiness</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Unable to load learning path</h3>
              <p className="text-gray-600 mb-4">
                {error || 'Please check your connection and try again.'}
              </p>
              <Button onClick={loadLearningData}>Retry</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { targetRole, matchPercentage, coursesCompleted, hoursInvested, skillsGained, currentStreak, learningPath } =
    learningData;

  const allResources: LearningPathResource[] = learningPath.flatMap(
    (skill: LearningPathSkill) => skill.resources
  );

  const currentResource: LearningPathResource | undefined =
    allResources.find((r) => r.status === 'IN_PROGRESS') || allResources[0];

  const currentSkill: LearningPathSkill | undefined = currentResource
    ? learningPath.find((s) => s.resources.some((r) => r.resourceId === currentResource.resourceId))
    : undefined;

  // ✅ Calculate ACTUAL hours invested from timeSpentMinutes in progress data
  const totalMinutesSpent = allResources.reduce(
    (sum, r) => sum + (r.timeSpentMinutes || 0),
    0
  );
  const actualHoursInvested = (totalMinutesSpent / 60).toFixed(1);

  const totalPlannedMinutes = allResources.reduce(
    (sum, r) => sum + (r.durationMinutes || 0),
    0
  );
  const totalPlannedHours = Math.round(totalPlannedMinutes / 60);

  // ⭐ Helper: decide what progress to show on UI
  const getDisplayProgress = (resource: LearningPathResource): number => {
    let progress = resource.progressPercent ?? 0;

    // If backend marks as COMPLETED but percent is low/zero, force 100 visually
    if (resource.status === 'COMPLETED') {
      progress = Math.max(progress, 100);
    }
    // If IN_PROGRESS but 0 or very low, show a minimum progress so bar "moves"
    else if (resource.status === 'IN_PROGRESS') {
      if (!progress || progress < 5) {
        progress = 20;
      }
    }

    // Clamp between 0 and 100
    if (progress < 0) progress = 0;
    if (progress > 100) progress = 100;

    return progress;
  };

  const currentResourceProgress = currentResource ? getDisplayProgress(currentResource) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl mb-2">Learning Path</h1>
        <p className="text-gray-600">Your personalized journey to career readiness</p>
        {error && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mt-2">
            <p className="text-yellow-800 text-sm">{error}</p>
          </div>
        )}
      </div>

      {/* Top Stats + Match */}
      <div className="grid md:grid-cols-5 gap-4">
        <Card className="md:col-span-2 border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Target Role</span>
              <Badge variant="outline">{targetRole}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-3">
              Your learning plan is tailored for <strong>{targetRole}</strong>.
            </p>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full border-8 border-blue-600 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-xl text-blue-600 font-semibold">
                    {matchPercentage}%
                  </div>
                  <div className="text-xs text-gray-600">Skill Match</div>
                </div>
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-700 mb-2">
                  {matchPercentage >= 70
                    ? 'You are very close to job ready. Focus on a few remaining skills.'
                    : matchPercentage >= 40
                      ? 'Solid foundation. Keep building your skills consistently.'
                      : 'You are at the early stages. Start with the High Priority skills.'}
                </p>
                <Progress value={matchPercentage} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl mb-1">{coursesCompleted}</div>
            <p className="text-sm text-gray-600">Courses Completed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl mb-1">
              {actualHoursInvested}h
            </div>
            <p className="text-sm text-gray-600">Hours Invested</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl mb-1">
              {skillsGained}
            </div>
            <p className="text-sm text-gray-600">Skills Gained</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl mb-1">
              {currentStreak} {currentStreak > 0 ? '🔥' : ''}
            </div>
            <p className="text-sm text-gray-600">Day Streak</p>
          </CardContent>
        </Card>
      </div>

      {/* Current Focus Card */}
      {currentResource && (
        <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="w-5 h-5 text-blue-600" />
              Continue Learning
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-start gap-4">
              <div className="w-20 h-20 bg-blue-600 rounded-lg flex items-center justify-center text-white text-2xl flex-shrink-0">
                📚
              </div>
              <div className="flex-1">
                <h3 className="text-xl mb-1">{currentResource.title}</h3>
                {currentSkill && (
                  <p className="text-sm text-gray-600 mb-2">
                    Skill: <span className="font-medium">{currentSkill.skillName}</span> •{' '}
                    <span>{currentSkill.priority}</span>
                  </p>
                )}
                <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {currentResource.durationMinutes
                      ? `${Math.round(currentResource.durationMinutes / 60)}h total`
                      : 'Duration not specified'}
                  </span>
                  <span>{currentResourceProgress.toFixed(0)}% complete</span>
                  {currentResource.provider && (
                    <Badge variant="outline" className="text-xs">
                      {currentResource.provider}
                    </Badge>
                  )}
                </div>
                <Progress value={currentResourceProgress} className="mb-3" />
                <p className="text-sm text-gray-600 mb-4">
                  Next: Continue watching / practising this resource for at least 15 minutes.
                </p>
                <div className="flex gap-3 flex-wrap">
                  {currentResource.status === 'COMPLETED' ? (
                    <>
                      <Button disabled>
                        Completed
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleOpenResource(currentResource, true)}
                      >
                        Watch Again
                      </Button>
                    </>
                  ) : (
                    <Button
                      onClick={() => handleOpenResource(currentResource, false)}
                    >
                      {getButtonLabel(currentResource)}
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    disabled={isUpdating || currentResource.status === 'COMPLETED'}
                    onClick={() => handleTrackResource(currentResource, 'COMPLETED')}
                  >
                    {isUpdating ? 'Updating...' : 'Mark as Completed'}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Learning Path by Skills */}
      <Card>
        <CardHeader>
          <CardTitle>Your Learning Journey by Skill</CardTitle>
        </CardHeader>
        <CardContent>
          {learningPath.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>No learning path available yet</p>
              <p className="text-sm mt-1">Complete your profile to get personalized recommendations</p>
            </div>
          ) : (
            <div className="space-y-6">
              {learningPath.map((skillBlock) => (
                <div
                  key={skillBlock.skillName}
                  className="border rounded-lg p-4 bg-white shadow-sm"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-lg mb-1 font-semibold flex items-center gap-2">
                        {skillBlock.skillName}
                        {skillBlock.completed && (
                          <Badge className="bg-green-100 text-green-700 border-green-300">
                            Completed
                          </Badge>
                        )}
                      </h3>
                      <div className="flex gap-2 flex-wrap">
                        <Badge
                          className={
                            skillBlock.priority === 'High Priority'
                              ? 'bg-red-100 text-red-700 border-red-300'
                              : skillBlock.priority.includes('Quick')
                                ? 'bg-green-100 text-green-700 border-green-300'
                                : 'bg-yellow-100 text-yellow-700 border-yellow-300'
                          }
                        >
                          {skillBlock.priority}
                        </Badge>
                        <Badge variant="outline">
                          Time to learn: {skillBlock.timeToLearn}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {skillBlock.resources.length === 0 ? (
                    <p className="text-sm text-gray-500">
                      No resources available yet for this skill.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {skillBlock.resources.map((resource) => {
                        const status = resource.status;
                        const isCompleted = status === 'COMPLETED';
                        const isInProgress = status === 'IN_PROGRESS';
                        const isLocked = false; // Backend doesn't send locked; you can extend later.
                        const displayProgress = getDisplayProgress(resource);

                        return (
                          <div
                            key={resource.resourceId}
                            className={`flex gap-4 p-3 rounded-lg border transition-shadow hover:shadow-sm ${isCompleted
                              ? 'border-green-300 bg-green-50'
                              : isInProgress
                                ? 'border-blue-300 bg-blue-50'
                                : 'border-gray-200 bg-gray-50'
                              }`}
                          >
                            <div
                              className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${isCompleted
                                ? 'bg-green-600 text-white'
                                : isInProgress
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-gray-300 text-gray-600'
                                }`}
                            >
                              {isCompleted ? (
                                <CheckCircle2 className="w-6 h-6" />
                              ) : isInProgress ? (
                                <BookOpen className="w-6 h-6" />
                              ) : isLocked ? (
                                <Lock className="w-6 h-6" />
                              ) : (
                                <Play className="w-6 h-6" />
                              )}
                            </div>

                            <div className="flex-1">
                              <div className="flex justify-between items-start mb-1">
                                <div>
                                  <h4 className="font-medium">{resource.title}</h4>
                                  <p className="text-xs text-gray-600">
                                    {resource.durationMinutes
                                      ? `${Math.round(resource.durationMinutes / 60)}h`
                                      : 'Duration not specified'}
                                  </p>
                                </div>
                                <div className="flex gap-2 items-center">
                                  {resource.provider && (
                                    <Badge variant="outline" className="text-xs">
                                      {resource.provider}
                                    </Badge>
                                  )}
                                  <Badge
                                    className={
                                      isCompleted
                                        ? 'bg-green-100 text-green-700 border-green-300'
                                        : isInProgress
                                          ? 'bg-blue-100 text-blue-700 border-blue-300'
                                          : 'bg-gray-100 text-gray-700 border-gray-300'
                                    }
                                  >
                                    {status.replace('_', ' ')}
                                  </Badge>
                                </div>
                              </div>

                              <div className="mt-2">
                                <Progress value={displayProgress} className="mb-1" />
                                <p className="text-xs text-gray-600 mb-2">
                                  {displayProgress.toFixed(0)}% complete
                                </p>
                              </div>

                              <div className="flex flex-wrap gap-2">
                                {isCompleted ? (
                                  <>
                                    <Button size="sm" disabled>
                                      Completed
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleOpenResource(resource, true)}
                                    >
                                      Watch Again
                                    </Button>
                                  </>
                                ) : (
                                  <Button
                                    size="sm"
                                    onClick={() => handleOpenResource(resource, false)}
                                  >
                                    {getButtonLabel(resource)}
                                  </Button>
                                )}
                                {!isCompleted && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={isUpdating}
                                    onClick={() =>
                                      handleTrackResource(resource, 'COMPLETED')
                                    }
                                  >
                                    {isUpdating ? 'Updating...' : 'Mark Completed'}
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            Learning Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div
              className={`text-center p-4 rounded-lg border ${coursesCompleted > 0
                ? 'bg-yellow-50 border-yellow-200'
                : 'bg-gray-50 border-gray-200 opacity-50'
                }`}
            >
              <div className="text-3xl mb-2">🏆</div>
              <p>Quick Start</p>
              <p className="text-xs text-gray-500 mt-1">Completed first course</p>
            </div>
            <div
              className={`text-center p-4 rounded-lg border ${coursesCompleted >= 5
                ? 'bg-blue-50 border-blue-200'
                : 'bg-gray-50 border-gray-200 opacity-50'
                }`}
            >
              <div className="text-3xl mb-2">📚</div>
              <p>Knowledge Seeker</p>
              <p className="text-xs text-gray-500 mt-1">5 courses completed</p>
            </div>
            <div
              className={`text-center p-4 rounded-lg border ${currentStreak >= 7
                ? 'bg-purple-50 border-purple-200'
                : 'bg-gray-50 border-gray-200 opacity-50'
                }`}
            >
              <div className="text-3xl mb-2">🔥</div>
              <p>Week Warrior</p>
              <p className="text-xs text-gray-500 mt-1">7-day learning streak</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inline YouTube Modal */}
      {modalResource && (
        <ModalProgressHandler
          resource={modalResource}
          startSeconds={modalStartSeconds}
          onClose={handleCloseModal}
          onProgressSaved={handleProgressUpdate}
        />
      )}
    </div>
  );
}

// Wrapper component to handle debounced save for the modal
function ModalProgressHandler({
  resource,
  startSeconds,
  onClose,
  onProgressSaved,
}: {
  resource: LearningPathResource;
  startSeconds: number;
  onClose: () => void;
  onProgressSaved: (resourceId: number, update: {
    maxWatchedSeconds: number;
    accumulatedPlaySeconds: number;
    durationSeconds: number; // Accurate duration from player
    status: LearningResourceStatus;
  }) => void;
}) {
  const { updateProgress, flush } = useDebouncedSave(
    resource.resourceId,
    resource.durationMinutes
  );

  const handleProgressUpdate = (update: {
    accumulatedPlaySeconds: number;
    maxWatchedSeconds: number;
    durationSeconds: number; // Accurate duration from player
    status: LearningResourceStatus;
    isSeekForward?: boolean;
  }) => {
    // Call debounced save
    (updateProgress as any)(update, update.isSeekForward);

    // Immediately update parent UI (optimistic update)
    onProgressSaved(resource.resourceId, {
      maxWatchedSeconds: update.maxWatchedSeconds,
      accumulatedPlaySeconds: update.accumulatedPlaySeconds,
      durationSeconds: update.durationSeconds,
      status: update.status
    });
  };

  const handleClose = async () => {
    await flush();
    onClose();
  };

  const videoId = extractVideoId(resource.url);
  if (!videoId) {
    // Fallback if video ID couldn't be extracted
    window.open(resource.url, '_blank');
    onClose();
    return null;
  }

  const durationSeconds = resource.durationMinutes ? resource.durationMinutes * 60 : null;

  return (
    <InlineYouTubeModal
      resourceId={resource.resourceId}
      videoId={videoId}
      startSeconds={startSeconds}
      durationSeconds={durationSeconds}
      title={resource.title}
      onClose={handleClose}
      onProgressUpdate={handleProgressUpdate}
    />
  );
}
