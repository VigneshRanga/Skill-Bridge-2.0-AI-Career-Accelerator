// src/components/interview/InterviewQA.tsx
import { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Search as SearchIcon, MessageSquare, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { toast } from 'sonner';
import {
  aiInterviewService,
  InterviewQuestionResponse,
  QuestionEvaluationResponse,
} from '../../services/aiInterviewService';

interface InterviewQAProps {
  onNavigate?: (page: string) => void;
}

export default function InterviewQA({ onNavigate }: InterviewQAProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // ========= ACTIVE INTERVIEW (BACKEND INTEGRATED) =========

  const [sessionId, setSessionId] = useState<number | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<InterviewQuestionResponse | null>(null);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<QuestionEvaluationResponse | null>(null);
  const [sessionStatus, setSessionStatus] = useState<'ONGOING' | 'COMPLETED' | null>(null);

  useEffect(() => {
    const storedSession = localStorage.getItem('skillbridge_activeInterviewSessionId');
    const storedQuestion = localStorage.getItem('skillbridge_currentQuestion');

    if (storedSession) {
      const id = Number(storedSession);
      if (!Number.isNaN(id)) setSessionId(id);
    }

    if (storedQuestion) {
      try {
        const q: InterviewQuestionResponse = JSON.parse(storedQuestion);
        setCurrentQuestion(q);
      } catch {
        // ignore parse errors
      }
    }
  }, []);

  const handleSubmitAnswer = async () => {
    if (!sessionId || !currentQuestion) {
      toast.error('No active interview session. Start one from Mock Interviews.');
      return;
    }
    if (!answer.trim()) {
      toast.error('Please enter your answer first.');
      return;
    }

    try {
      setSubmitting(true);
      toast.loading('Evaluating your answer...', { id: 'submit-answer' });

      // const res = await aiInterviewService.submitAnswer(sessionId, {
      //   questionId: currentQuestion.id,
      //   answer: answer.trim(),
      // });

      const res = await aiInterviewService.submitAnswer(sessionId, {
        questionId: currentQuestion.id,
        userAnswer: answer.trim(),
        });

      setEvaluation(res.evaluation || null);
      setSessionStatus(res.sessionStatus);

      if (res.nextQuestion && res.sessionStatus === 'ONGOING') {
        setCurrentQuestion(res.nextQuestion);
        setAnswer('');
        localStorage.setItem(
          'skillbridge_currentQuestion',
          JSON.stringify(res.nextQuestion)
        );
        toast.success('Answer evaluated. Moving to next question...', {
          id: 'submit-answer',
        });
      } else if (res.sessionStatus === 'COMPLETED') {
        // Mark completed
        localStorage.removeItem('skillbridge_activeInterviewSessionId');
        localStorage.removeItem('skillbridge_currentQuestion');
        localStorage.setItem(
          'skillbridge_lastInterviewSessionId',
          String(res.sessionId)
        );
        toast.success('Interview completed! Check your performance.', {
          id: 'submit-answer',
        });
      } else {
        toast.success('Answer evaluated.', { id: 'submit-answer' });
      }
    } catch (err: any) {
      console.error('Submit answer error:', err);
      toast.error(err.message || 'Failed to submit answer', {
        id: 'submit-answer',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoToPerformance = () => {
    if (onNavigate) {
      onNavigate('interview-performance');
    } else {
      window.location.href = '/';
    }
  };

  // ========= STATIC QUESTION BANK (YOUR ORIGINAL UI) =========

  const questionBank = {
    technical: [
      {
        id: 1,
        question: 'Explain the difference between var, let, and const in JavaScript',
        answer:
          'var is function-scoped, let and const are block-scoped. const cannot be reassigned while let can. var has hoisting issues that let and const avoid.',
        difficulty: 'Easy',
        category: 'JavaScript',
      },
      {
        id: 2,
        question: 'What is closure in JavaScript?',
        answer:
          'A closure is a function that has access to variables in its outer (enclosing) lexical scope, even after the outer function has returned.',
        difficulty: 'Medium',
        category: 'JavaScript',
      },
      {
        id: 3,
        question: 'Explain React hooks and when to use them',
        answer:
          'Hooks are functions that let you use state and other React features in functional components. Common hooks include useState, useEffect, useContext, etc.',
        difficulty: 'Medium',
        category: 'React',
      },
    ],
    behavioral: [
      {
        id: 1,
        question: 'Tell me about a time you faced a difficult challenge at work',
        answer:
          'Use the STAR method: Situation (set context), Task (explain challenge), Action (what you did), Result (outcome and learning).',
        difficulty: 'Common',
        category: 'Problem Solving',
      },
      {
        id: 2,
        question: 'How do you handle conflict with team members?',
        answer:
          'Focus on communication, understanding different perspectives, finding common ground, and maintaining professionalism.',
        difficulty: 'Common',
        category: 'Teamwork',
      },
    ],
    systemDesign: [
      {
        id: 1,
        question: 'Design a URL shortener like bit.ly',
        answer:
          'Key components: API for creating short URLs, database for mapping, redirect service, analytics. Consider scalability, caching, and collision handling.',
        difficulty: 'Hard',
        category: 'System Design',
      },
      {
        id: 2,
        question: "How would you design Twitter's timeline?",
        answer:
          "Discuss fan-out approaches, caching strategies, database sharding, read vs write optimization, and real-time updates.",
        difficulty: 'Hard',
        category: 'System Design',
      },
    ],
  };

  // Optional: basic filtering by search query
  const filteredBank = useMemo(() => {
    if (!searchQuery.trim()) return questionBank;
    const q = searchQuery.toLowerCase();

    const filterList = (list: typeof questionBank.technical) =>
      list.filter(
        (item) =>
          item.question.toLowerCase().includes(q) ||
          item.answer.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      );

    return {
      technical: filterList(questionBank.technical),
      behavioral: filterList(questionBank.behavioral),
      systemDesign: filterList(questionBank.systemDesign),
    };
  }, [searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl mb-2">Interview Q&A</h1>
        <p className="text-gray-600">
          Practice live with AI and explore common interview questions & ideal answers
        </p>
      </div>

      {/* Active Interview Section */}
      <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-600" />
            Live Mock Interview Q&A
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!sessionId || !currentQuestion ? (
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5" />
              <div>
                <p className="text-sm mb-2 text-gray-700">
                  No active interview session found. Start a new mock interview to
                  get AI-generated questions and feedback.
                </p>
                <Button
                  size="sm"
                  onClick={() => (onNavigate ? onNavigate('mock-interviews') : null)}
                >
                  Go to Mock Interviews
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div>
                <p className="text-xs uppercase text-gray-500 mb-1">
                  Current Question
                </p>
                <h2 className="text-lg font-semibold mb-1">
                  {currentQuestion.question}
                </h2>
                <p className="text-xs text-gray-500">
                  Category: {currentQuestion.category} • Q#
                  {currentQuestion.orderIndex ?? 1}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Your Answer
                </label>
                <textarea
                  className="w-full border rounded-md p-3 text-sm min-h-[120px] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Type your answer here as you would speak in a real interview..."
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={submitting || sessionStatus === 'COMPLETED'}
                />
              </div>

              <div className="flex flex-wrap gap-2 items-center">
                <Button
                  onClick={handleSubmitAnswer}
                  disabled={submitting || sessionStatus === 'COMPLETED'}
                >
                  {submitting ? 'Evaluating...' : 'Submit Answer'}
                </Button>

                {sessionStatus === 'COMPLETED' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleGoToPerformance}
                  >
                    View Performance
                  </Button>
                )}
              </div>

              {evaluation && (
                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-blue-100 text-blue-700 border-blue-300">
                      Score: {evaluation.score}%
                    </Badge>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm mb-1 font-semibold">Feedback</p>
                    <p className="text-sm text-gray-700">{evaluation.feedback}</p>
                  </div>
                  {evaluation.idealAnswer && (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                      <p className="text-sm mb-1 font-semibold">Ideal Answer</p>
                      <p className="text-sm text-gray-700">
                        {evaluation.idealAnswer}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search questions in the library..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl mb-1">150+</div>
            <p className="text-sm text-gray-600">Total Questions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl mb-1">45</div>
            <p className="text-sm text-gray-600">Practiced</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl mb-1">30%</div>
            <p className="text-sm text-gray-600">Coverage</p>
          </CardContent>
        </Card>
      </div>

      {/* Question Categories / Library */}
      <Tabs defaultValue="technical">
        <TabsList>
          <TabsTrigger value="technical">Technical</TabsTrigger>
          <TabsTrigger value="behavioral">Behavioral</TabsTrigger>
          <TabsTrigger value="systemDesign">System Design</TabsTrigger>
        </TabsList>

        {/* Technical */}
        <TabsContent value="technical" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Technical Questions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredBank.technical.length === 0 && (
                <p className="text-sm text-gray-500">
                  No questions match your search.
                </p>
              )}
              <Accordion type="single" collapsible>
                {filteredBank.technical.map((item) => (
                  <AccordionItem key={item.id} value={`tech-${item.id}`}>
                    <AccordionTrigger>
                      <div className="flex items-center gap-3 flex-1 text-left">
                        <span className="flex-1">{item.question}</span>
                        <div className="flex gap-2">
                          <Badge variant="outline">{item.category}</Badge>
                          <Badge
                            className={
                              item.difficulty === 'Easy'
                                ? 'bg-green-100 text-green-700 border-green-300'
                                : item.difficulty === 'Medium'
                                ? 'bg-yellow-100 text-yellow-700 border-yellow-300'
                                : 'bg-red-100 text-red-700 border-red-300'
                            }
                          >
                            {item.difficulty}
                          </Badge>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-sm mb-2 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-blue-600" />
                          <strong>Ideal Answer:</strong>
                        </p>
                        <p className="text-sm text-gray-700">{item.answer}</p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Behavioral */}
        <TabsContent value="behavioral" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Behavioral Questions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
                <p className="text-sm mb-2">
                  <strong>💡 STAR Method:</strong>
                </p>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>
                    <strong>S</strong>ituation: Set the context
                  </li>
                  <li>
                    <strong>T</strong>ask: Explain the challenge
                  </li>
                  <li>
                    <strong>A</strong>ction: Describe what you did
                  </li>
                  <li>
                    <strong>R</strong>esult: Share the outcome
                  </li>
                </ul>
              </div>

              {filteredBank.behavioral.length === 0 && (
                <p className="text-sm text-gray-500">
                  No questions match your search.
                </p>
              )}

              <Accordion type="single" collapsible>
                {filteredBank.behavioral.map((item) => (
                  <AccordionItem key={item.id} value={`beh-${item.id}`}>
                    <AccordionTrigger>
                      <div className="flex items-center gap-3 flex-1 text-left">
                        <span className="flex-1">{item.question}</span>
                        <Badge variant="outline">{item.category}</Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-sm mb-2 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-blue-600" />
                          <strong>Approach:</strong>
                        </p>
                        <p className="text-sm text-gray-700">{item.answer}</p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Design */}
        <TabsContent value="systemDesign" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                System Design Questions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredBank.systemDesign.length === 0 && (
                <p className="text-sm text-gray-500">
                  No questions match your search.
                </p>
              )}

              <Accordion type="single" collapsible>
                {filteredBank.systemDesign.map((item) => (
                  <AccordionItem key={item.id} value={`sys-${item.id}`}>
                    <AccordionTrigger>
                      <div className="flex items-center gap-3 flex-1 text-left">
                        <span className="flex-1">{item.question}</span>
                        <Badge className="bg-red-100 text-red-700 border-red-300">
                          {item.difficulty}
                        </Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-sm mb-2 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-blue-600" />
                          <strong>Key Considerations:</strong>
                        </p>
                        <p className="text-sm text-gray-700">{item.answer}</p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
