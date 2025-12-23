// src/components/interview/MockInterviews.tsx
import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Label } from '../ui/label';
import { Mic, Clock, Target, TrendingUp, Play } from 'lucide-react';
import { toast } from 'sonner';
import {
  aiInterviewService,
  InterviewSessionSummary,
  InterviewType,
  InterviewDifficulty,
} from '../../services/aiInterviewService';

interface MockInterviewsProps {
  onNavigate: (page: string) => void;
}

export default function MockInterviews({ onNavigate }: MockInterviewsProps) {
  const [selectedType, setSelectedType] = useState<InterviewType>('technical');
  const [selectedDuration, setSelectedDuration] = useState<string>('30');
  const [selectedDifficulty, setSelectedDifficulty] = useState<InterviewDifficulty>('mid');
  const [starting, setStarting] = useState(false);

  const [sessions, setSessions] = useState<InterviewSessionSummary[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);

  // Fallback static sessions
  const fallbackSessions: InterviewSessionSummary[] = useMemo(
    () => [
      {
        id: 1,
        type: 'technical',
        difficulty: 'mid',
        durationMinutes: 30,
        status: 'COMPLETED',
        overallScore: 78,
        createdAt: '2024-10-25T10:00:00Z',
      },
      {
        id: 2,
        type: 'behavioral',
        difficulty: 'senior',
        durationMinutes: 45,
        status: 'COMPLETED',
        overallScore: 85,
        createdAt: '2024-10-20T10:00:00Z',
      },
      {
        id: 3,
        type: 'system-design',
        difficulty: 'senior',
        durationMinutes: 45,
        status: 'COMPLETED',
        overallScore: 72,
        createdAt: '2024-10-15T10:00:00Z',
      },
      {
        id: 4,
        type: 'technical',
        difficulty: 'mid',
        durationMinutes: 30,
        status: 'COMPLETED',
        overallScore: 65,
        createdAt: '2024-10-10T10:00:00Z',
      },
    ],
    []
  );

  // Load recent sessions from backend
  useEffect(() => {
    const loadSessions = async () => {
      try {
        setLoadingSessions(true);
        const recent = await aiInterviewService.getRecentSessions(4);
        if (recent && recent.length > 0) {
          // latest first
          const sorted = [...recent].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          setSessions(sorted);
        } else {
          setSessions(fallbackSessions);
        }
      } catch (err) {
        console.error('Failed to load interview sessions:', err);
        setSessions(fallbackSessions);
      } finally {
        setLoadingSessions(false);
      }
    };

    loadSessions();
  }, [fallbackSessions]);

  const effectiveSessions = sessions.length > 0 ? sessions : fallbackSessions;

  const avgScore =
    effectiveSessions.length > 0
      ? Math.round(
          effectiveSessions.reduce((acc, s) => acc + (s.overallScore || 0), 0) /
            effectiveSessions.length
        )
      : 0;

  const getImprovementDelta = () => {
    if (effectiveSessions.length < 2) return 0;
    const sorted = [...effectiveSessions].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return (sorted[0].overallScore || 0) - (sorted[1].overallScore || 0);
  };

  const improvementDelta = getImprovementDelta();

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const scoreBadgeClass = (score: number) =>
    score >= 80
      ? 'bg-green-100 text-green-700 border-green-300'
      : score >= 70
      ? 'bg-yellow-100 text-yellow-700 border-yellow-300'
      : 'bg-red-100 text-red-700 border-red-300';

  const handleStartInterview = async () => {
    try {
      setStarting(true);
      toast.loading('Starting mock interview...', { id: 'start-interview' });

      const durationMinutes = Number(selectedDuration) || 30;

      // 🔗 Call backend /interviews/start
      const res = await aiInterviewService.startInterview({
        type: selectedType,
        difficulty: selectedDifficulty,
        durationMinutes,
      });

      // Save active session + first question for InterviewQA page
      localStorage.setItem(
        'skillbridge_activeInterviewSessionId',
        String(res.sessionId)
      );
      localStorage.setItem(
        'skillbridge_currentQuestion',
        JSON.stringify(res.firstQuestion)
      );

      // Also store as "last" so InterviewPerformance can show it later
      localStorage.setItem(
        'skillbridge_lastInterviewSessionId',
        String(res.sessionId)
      );

      toast.success('Mock interview started!', { id: 'start-interview' });

      // Go to Interview Q&A page
      onNavigate('interview-qa');
    } catch (error: any) {
      console.error('Failed to start interview:', error);
      toast.error(
        error?.message || 'Could not start mock interview. Please try again.'
      );
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Mock Interviews</h1>
        <p className="text-gray-600">
          Practice with AI-powered interview simulations connected to your real backend
        </p>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl mb-1">
              {loadingSessions ? '—' : effectiveSessions.length}
            </div>
            <p className="text-sm text-gray-600">Total Sessions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl mb-1">{loadingSessions ? '—' : `${avgScore}%`}</div>
            <p className="text-sm text-gray-600">Avg Score</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl mb-1">
              {loadingSessions ? '—' : `${improvementDelta >= 0 ? '+' : ''}${improvementDelta}%`}
            </div>
            <p className="text-sm text-gray-600">Last Session Change</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl mb-1">
              {loadingSessions ? '—' : `${Math.max(0, Math.min(100, avgScore + 5))}%`}
            </div>
            <p className="text-sm text-gray-600">Interview Readiness</p>
          </CardContent>
        </Card>
      </div>

      {/* Start New Interview */}
      <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Play className="w-5 h-5 text-blue-600" />
            Start New Mock Interview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Dialog>
            <DialogTrigger asChild>
              <Button size="lg" className="w-full md:w-auto" disabled={starting}>
                <Mic className="w-4 h-4 mr-2" />
                {starting ? 'Starting...' : 'Start Mock Interview'}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Configure Interview</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label>Interview Type</Label>
                  <Select
                    value={selectedType}
                    onValueChange={(v) => setSelectedType(v as InterviewType)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="technical">
                        Technical - Programming
                      </SelectItem>
                      <SelectItem value="behavioral">
                        Behavioral - STAR Method
                      </SelectItem>
                      <SelectItem value="system-design">System Design</SelectItem>
                      <SelectItem value="frontend">Frontend Specific</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Duration</Label>
                  <Select
                    value={selectedDuration}
                    onValueChange={setSelectedDuration}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="45">45 minutes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Difficulty Level</Label>
                  <Select
                    value={selectedDifficulty}
                    onValueChange={(v) =>
                      setSelectedDifficulty(v as InterviewDifficulty)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="junior">Junior Level</SelectItem>
                      <SelectItem value="mid">Mid Level</SelectItem>
                      <SelectItem value="senior">Senior Level</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-gray-700">
                  This interview will include <strong>{selectedType}</strong>{' '}
                  questions at <strong>{selectedDifficulty}</strong> level for{' '}
                  <strong>{selectedDuration} minutes</strong>.
                </div>

                <Button
                  onClick={handleStartInterview}
                  className="w-full"
                  disabled={starting}
                >
                  {starting ? 'Starting...' : 'Start Interview'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* Interview Types */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="pt-6">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
              💻
            </div>
            <h3 className="mb-2">Technical</h3>
            <p className="text-sm text-gray-600">
              Programming & algorithms questions
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="pt-6">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
              💬
            </div>
            <h3 className="mb-2">Behavioral</h3>
            <p className="text-sm text-gray-600">STAR method questions</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="pt-6">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-3">
              🏗️
            </div>
            <h3 className="mb-2">System Design</h3>
            <p className="text-sm text-gray-600">Architecture & scalability</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="pt-6">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-3">
              🎨
            </div>
            <h3 className="mb-2">Role-Specific</h3>
            <p className="text-sm text-gray-600">Based on target job</p>
          </CardContent>
        </Card>
      </div>

      {/* Previous Sessions */}
      <Card>
        <CardHeader>
          <CardTitle>Previous Sessions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loadingSessions && (
            <div className="py-4 text-sm text-gray-500">Loading sessions...</div>
          )}

          {!loadingSessions && effectiveSessions.length === 0 && (
            <div className="py-4 text-sm text-gray-500">
              No sessions yet. Start your first mock interview!
            </div>
          )}

          {!loadingSessions &&
            effectiveSessions.map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:shadow-sm transition-shadow"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      session.overallScore != null
                        ? scoreBadgeClass(session.overallScore)
                        : 'bg-gray-100 text-gray-500 border-gray-300'
                    }`}
                  >
                    {session.overallScore != null ? `${session.overallScore}%` : '--'}
                  </div>
                  <div>
                    <h3 className="mb-1 capitalize">
                      {session.type} Interview
                    </h3>
                    <div className="flex gap-2 text-sm text-gray-600 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {session.durationMinutes || 30} min
                      </span>
                      {session.difficulty && (
                        <>
                          <span>•</span>
                          <span>{session.difficulty}</span>
                        </>
                      )}
                      <span>•</span>
                      <span>{formatDate(session.createdAt)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      localStorage.setItem(
                        'skillbridge_lastInterviewSessionId',
                        String(session.id)
                      );
                      onNavigate('interview-performance');
                    }}
                  >
                    View Results
                  </Button>
                </div>
              </div>
            ))}
        </CardContent>
      </Card>

      {/* Tips */}
      <Card className="border-green-200 bg-green-50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center text-white flex-shrink-0">
              💡
            </div>
            <div>
              <h3 className="text-lg mb-2">Interview Tips</h3>
              <ul className="space-y-1 text-sm text-gray-700">
                <li>• Find a quiet environment without distractions</li>
                <li>• Speak clearly and take your time to think</li>
                <li>• Use the STAR method for behavioral questions</li>
                <li>• Practice regularly to build confidence</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
