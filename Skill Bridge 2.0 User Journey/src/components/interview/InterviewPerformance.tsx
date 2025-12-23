// src/components/interview/InterviewPerformance.tsx
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Button } from '../ui/button';
import {
  TrendingUp,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  aiInterviewService,
  InterviewSummary,
} from '../../services/aiInterviewService';

interface InterviewPerformanceProps {
  onNavigate: (page: string) => void;
}

export default function InterviewPerformance({ onNavigate }: InterviewPerformanceProps) {
  const [summary, setSummary] = useState<InterviewSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Load latest summary based on last sessionId from localStorage
  useEffect(() => {
    const loadSummary = async () => {
      try {
        setLoading(true);
        setError(null);

        // 1️⃣ Try last used session id
        const storedId = localStorage.getItem('skillbridge_lastInterviewSessionId');
        let sessionId: number | null = storedId ? Number(storedId) : null;

        // 2️⃣ If none, get the most recent session from backend
        if (!sessionId || Number.isNaN(sessionId)) {
          const sessions = await aiInterviewService.getRecentSessions(1);
          if (!sessions.length) {
            setError('No mock interview sessions found. Start a new one first.');
            setSummary(null);
            return;
          }
          sessionId = sessions[0].id;
          localStorage.setItem('skillbridge_lastInterviewSessionId', String(sessionId));
        }

        // 3️⃣ Fetch summary for this session
        const data = await aiInterviewService.getInterviewSummary(sessionId);
        setSummary(data);
      } catch (err: any) {
        console.error('Failed to load interview summary:', err);
        setError(err?.message || 'Failed to load interview summary');
        toast.error('Could not load interview summary');
      } finally {
        setLoading(false);
      }
    };

    loadSummary();
  }, []);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getCategoryBadgeClass = (score: number) =>
    score >= 80
      ? 'bg-green-100 text-green-700 border-green-300'
      : score >= 70
      ? 'bg-yellow-100 text-yellow-700 border-yellow-300'
      : 'bg-red-100 text-red-700 border-red-300';

  const getQuestionBadgeClass = (status: string, score: number) => {
    if (status === 'good') return 'bg-green-100 text-green-700 border-green-300';
    if (status === 'fair') return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    if (status === 'poor') return 'bg-red-100 text-red-700 border-red-300';

    // Fallback by score
    return getCategoryBadgeClass(score);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl mb-2">Interview Performance</h1>
          <p className="text-gray-600">Loading your latest session...</p>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm text-gray-600">Fetching interview summary...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl mb-2">Interview Performance</h1>
          <p className="text-gray-600">Detailed results and feedback</p>
        </div>

        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
              <div>
                <p className="text-sm text-red-700 mb-2">
                  {error || 'Unable to load interview summary.'}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onNavigate('mock-interviews')}
                  >
                    Go to Mock Interviews
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      localStorage.removeItem('skillbridge_lastInterviewSessionId');
                      window.location.reload();
                    }}
                  >
                    Try Again
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const latestSession = summary;
  const formattedDate = formatDate(latestSession.date);

  const trend = latestSession.trendScores && latestSession.trendScores.length > 0
    ? latestSession.trendScores
    : [65, 70, 72, 75, latestSession.overallScore];

  const trendImprovement =
    trend.length > 1 ? trend[trend.length - 1] - trend[0] : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl mb-2">Interview Performance</h1>
        <p className="text-gray-600">
          Detailed results and feedback from your latest session
        </p>
      </div>

      {/* Overall Score */}
      <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">
                {latestSession.type || 'Mock Interview'}
              </p>
              <h2 className="text-2xl mb-2">{formattedDate}</h2>
              <p className="text-gray-600">
                Duration: {latestSession.duration || '—'}
              </p>
            </div>
            <div className="w-32 h-32 rounded-full border-8 border-blue-600 flex items-center justify-center">
              <div className="text-center">
                <div className="text-3xl text-blue-600">
                  {latestSession.overallScore}%
                </div>
                <div className="text-xs text-gray-600">Overall</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Breakdown */}
      {latestSession.categories && latestSession.categories.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Performance by Category
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {latestSession.categories.map((category) => (
              <div key={category.name} className="border rounded-lg p-4">
                <div className="flex justify-between mb-2">
                  <span>{category.name}</span>
                  <Badge className={getCategoryBadgeClass(category.score)}>
                    {category.score}%
                  </Badge>
                </div>
                <Progress value={category.score} className="mb-2" />
                {category.feedback && (
                  <p className="text-sm text-gray-600">{category.feedback}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* AI Feedback */}
      {(latestSession.strengths.length > 0 ||
        latestSession.improvements.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              AI Feedback & Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {latestSession.strengths.length > 0 && (
                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-green-700">
                    <CheckCircle2 className="w-5 h-5" />
                    Strengths
                  </h3>
                  <ul className="space-y-2">
                    {latestSession.strengths.map((strength, idx) => (
                      <li
                        key={idx}
                        className="text-sm flex items-start gap-2"
                      >
                        <span className="text-green-600">✓</span>
                        {strength}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {latestSession.improvements.length > 0 && (
                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-orange-700">
                    <AlertCircle className="w-5 h-5" />
                    Areas for Improvement
                  </h3>
                  <ul className="space-y-2">
                    {latestSession.improvements.map((improvement, idx) => (
                      <li
                        key={idx}
                        className="text-sm flex items-start gap-2"
                      >
                        <span className="text-orange-600">→</span>
                        {improvement}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Question Review */}
      {latestSession.questions && latestSession.questions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Question-by-Question Review</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {latestSession.questions.map((q) => (
              <div key={q.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg flex-1">{q.question}</h3>
                  <Badge className={getQuestionBadgeClass(q.status, q.score)}>
                    {q.score}%
                  </Badge>
                </div>

                <div className="space-y-3">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-sm mb-1">
                      <strong>Your Answer:</strong>
                    </p>
                    <p className="text-sm text-gray-700">
                      {q.yourAnswer || 'No answer recorded'}
                    </p>
                  </div>

                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-sm mb-1">
                      <strong>Ideal Answer:</strong>
                    </p>
                    <p className="text-sm text-gray-700">
                      {q.idealAnswer || 'No ideal answer available'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Next Steps */}
      <Card className="border-green-200 bg-green-50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center text-white flex-shrink-0">
              🎯
            </div>
            <div className="flex-1">
              <h3 className="text-lg mb-2">Recommended Next Steps</h3>
              <ul className="space-y-2 text-sm mb-4 text-gray-700">
                <li>• Review questions where your score was below 70%</li>
                <li>• Practice explaining your solutions out loud</li>
                <li>• Take another mock interview this week to track improvement</li>
              </ul>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => onNavigate('mock-interviews')}>
                  Schedule Another Interview
                </Button>
                <Button
                  variant="outline"
                  onClick={() => onNavigate('interview-qa')}
                >
                  Practice Live Q&A
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Trend */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-2 mb-4">
            {trend.map((score, idx) => (
              <div key={idx} className="text-center">
                <div className="text-xs text-gray-600 mb-2">
                  Session {idx + 1}
                </div>
                <div
                  className="h-32 rounded flex items-end justify-center p-2"
                  style={{ backgroundColor: `rgba(37, 99, 235, ${Math.max(score, 10) / 100})` }}
                >
                  <div className="text-xs text-white">{score}%</div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center gap-2 text-sm text-green-600">
            <TrendingUp className="w-4 h-4" />
            <span>
              {trendImprovement >= 0 ? '+' : ''}
              {trendImprovement}% improvement over {trend.length} sessions
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
