package com.skillbridge.ai_interview_service.service.impl;

import com.skillbridge.ai_interview_service.dto.request.StartInterviewRequest;
import com.skillbridge.ai_interview_service.dto.request.SubmitAnswerRequest;
import com.skillbridge.ai_interview_service.dto.response.*;
import com.skillbridge.ai_interview_service.entity.*;
import com.skillbridge.ai_interview_service.repository.InterviewAnswerRepository;
import com.skillbridge.ai_interview_service.repository.InterviewQuestionRepository;
import com.skillbridge.ai_interview_service.repository.InterviewSessionRepository;
import com.skillbridge.ai_interview_service.service.InterviewService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class InterviewServiceImpl implements InterviewService {

    private final InterviewSessionRepository sessionRepository;
    private final InterviewQuestionRepository questionRepository;
    private final InterviewAnswerRepository answerRepository;

    private final com.skillbridge.ai_interview_service.client.UserServiceClient userServiceClient;
    private final com.skillbridge.ai_interview_service.service.AiInterviewService aiInterviewService;

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    @Override
    @Transactional
    public StartInterviewResponse startInterview(StartInterviewRequest request, Long userId, String authHeader) {

        InterviewType type = mapType(request.getType());
        InterviewDifficulty difficulty = mapDifficulty(request.getDifficulty());

        // 1) Create session first
        InterviewSession session = InterviewSession.builder()
                .userId(userId)
                .type(type)
                .difficulty(difficulty)
                .durationMinutes(request.getDurationMinutes())
                .status(InterviewStatus.ONGOING)
                .build();

        session = sessionRepository.save(session);

        // 2) Fetch profile from user-service (if header present)
        com.skillbridge.ai_interview_service.dto.UserProfileSummary profile = null;
        try {
            if (authHeader != null && !authHeader.isBlank()) {
                var profileResponse = userServiceClient.getCurrentProfile(authHeader);
                if (profileResponse != null && Boolean.TRUE.equals(profileResponse.getSuccess())) {
                    profile = profileResponse.getData();
                }
            }
        } catch (Exception e) {
            log.warn("Failed to fetch profile from user-service, using null profile. Reason: {}", e.getMessage());
        }

        // 3) Generate question via AI, with fallback
        String questionText;
        String category;
        String idealAnswer;

        try {
            var aiQuestion = aiInterviewService.generateQuestion(profile, type, difficulty);
            questionText = aiQuestion.getQuestionText();
            category = aiQuestion.getCategory();
            idealAnswer = aiQuestion.getIdealAnswer();
        } catch (Exception e) {
            log.warn("AI question generation failed, using fallback static question. Reason: {}", e.getMessage());
            questionText = generateFirstQuestionText(type);
            category = generateFirstQuestionCategory(type);
            idealAnswer = generateFirstQuestionIdealAnswer(type);
        }

        InterviewQuestion question = InterviewQuestion.builder()
                .session(session)
                .questionText(questionText)
                .type(type)
                .category(category)
                .idealAnswer(idealAnswer)
                .orderIndex(1)
                .build();

        question = questionRepository.save(question);

        InterviewQuestionResponse questionResponse = InterviewQuestionResponse.builder()
                .id(question.getId())
                .question(question.getQuestionText())
                .category(question.getCategory())
                .orderIndex(question.getOrderIndex())
                .build();

        return StartInterviewResponse.builder()
                .sessionId(session.getId())
                .firstQuestion(questionResponse)
                .build();
    }


    @Override
    @Transactional
    public SubmitAnswerResponse submitAnswer(Long sessionId, SubmitAnswerRequest request, Long userId) {
        InterviewSession session = getSessionForUser(sessionId, userId);

        InterviewQuestion question = questionRepository.findById(request.getQuestionId())
                .orElseThrow(() -> new EntityNotFoundException("Question not found"));

        if (!question.getSession().getId().equals(session.getId())) {
            throw new IllegalArgumentException("Question does not belong to this session");
        }

        // Fetch profile again (optional; can be null)
        com.skillbridge.ai_interview_service.dto.UserProfileSummary profile = null;
        // We don't have authHeader here; if you want, you can change method signature later to pass it down.
        // For now, we'll evaluate mostly based on question + answer.

        QuestionEvaluationResponse evaluation;

        try {
            evaluation = aiInterviewService.evaluateAnswer(question, request.getUserAnswer(), profile);
        } catch (Exception e) {
            log.warn("AI evaluation failed, using simple local evaluation. Reason: {}", e.getMessage());
            evaluation = evaluateAnswerSimple(question.getQuestionText(), request.getUserAnswer());
        }

        AnswerStatus status = mapStatus(evaluation.getScore());

        InterviewAnswer answer = InterviewAnswer.builder()
                .question(question)
                .userAnswerText(request.getUserAnswer())
                .score(evaluation.getScore())
                .status(status)
                .technicalScore(evaluation.getTechnicalScore())
                .communicationScore(evaluation.getCommunicationScore())
                .problemSolvingScore(evaluation.getProblemSolvingScore())
                .codeQualityScore(evaluation.getCodeQualityScore())
                .strengthsFeedback(evaluation.getStrengthsFeedback())
                .improvementFeedback(evaluation.getImprovementFeedback())
                .aiRawEvaluation(null) // could store raw JSON later if needed
                .build();

        answer = answerRepository.save(answer);
        question.setAnswer(answer);
        questionRepository.save(question);

        // For now, end session after one question (we can expand later)
        session.setStatus(InterviewStatus.COMPLETED);
        session.setOverallScore(evaluation.getScore());
        session.setSummaryStrengths(evaluation.getStrengthsFeedback());
        session.setSummaryImprovements(evaluation.getImprovementFeedback());
        sessionRepository.save(session);

        return SubmitAnswerResponse.builder()
                .sessionId(session.getId())
                .evaluation(evaluation)
                .nextQuestion(null) // future: generate next AI question here
                .sessionStatus(session.getStatus().name())
                .build();
    }


    @Override
    @Transactional(readOnly = true)
    public InterviewSummaryResponse getInterviewSummary(Long sessionId, Long userId) {
        InterviewSession session = getSessionForUser(sessionId, userId);

        List<InterviewQuestion> questions = session.getQuestions()
                .stream()
                .sorted(Comparator.comparing(InterviewQuestion::getOrderIndex))
                .toList();

        List<QuestionReviewResponse> questionReviews = new ArrayList<>();
        List<Integer> technicalScores = new ArrayList<>();
        List<Integer> communicationScores = new ArrayList<>();
        List<Integer> problemScores = new ArrayList<>();
        List<Integer> codeScores = new ArrayList<>();

        for (InterviewQuestion q : questions) {
            InterviewAnswer a = q.getAnswer();
            if (a == null) continue;

            questionReviews.add(QuestionReviewResponse.builder()
                    .id(q.getId())
                    .question(q.getQuestionText())
                    .yourAnswer(a.getUserAnswerText())
                    .idealAnswer(q.getIdealAnswer())
                    .score(a.getScore())
                    .status(a.getStatus() != null ? a.getStatus().name().toLowerCase() : null)
                    .build());

            if (a.getTechnicalScore() != null) technicalScores.add(a.getTechnicalScore());
            if (a.getCommunicationScore() != null) communicationScores.add(a.getCommunicationScore());
            if (a.getProblemSolvingScore() != null) problemScores.add(a.getProblemSolvingScore());
            if (a.getCodeQualityScore() != null) codeScores.add(a.getCodeQualityScore());
        }

        int overallScore = session.getOverallScore() != null ? session.getOverallScore() : averageScoreFromAnswers(questions);

        List<CategoryScoreResponse> categories = buildCategoryScores(
                technicalScores, communicationScores, problemScores, codeScores
        );

        List<String> strengths = splitSummaryLines(session.getSummaryStrengths());
        List<String> improvements = splitSummaryLines(session.getSummaryImprovements());

        // Simple trend for now: last 5 sessions' scores
        List<Integer> trend = buildTrendScores(session.getUserId(), overallScore);

        return InterviewSummaryResponse.builder()
                .sessionId(session.getId())
                .type(buildSessionTypeLabel(session.getType()))
                .date(session.getCreatedAt() != null ? session.getCreatedAt().toLocalDate().format(DATE_FORMAT) : null)
                .duration(session.getDurationMinutes() != null ? session.getDurationMinutes() + " min" : null)
                .overallScore(overallScore)
                .categories(categories)
                .questions(questionReviews)
                .strengths(strengths)
                .improvements(improvements)
                .trendScores(trend)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<InterviewSessionSummaryResponse> getUserSessions(Long userId, Integer limit) {
        List<InterviewSession> sessions = sessionRepository.findByUserIdOrderByCreatedAtDesc(userId);

        if (limit != null && limit > 0 && sessions.size() > limit) {
            sessions = sessions.subList(0, limit);
        }

        List<InterviewSessionSummaryResponse> result = new ArrayList<>();
        for (InterviewSession s : sessions) {
            result.add(InterviewSessionSummaryResponse.builder()
                    .id(s.getId())
                    .type(buildSessionTypeLabel(s.getType()))
                    .difficulty(buildDifficultyLabel(s.getDifficulty()))
                    .score(s.getOverallScore())
                    .date(s.getCreatedAt() != null ? s.getCreatedAt().toLocalDate().format(DATE_FORMAT) : null)
                    .duration(s.getDurationMinutes() != null ? s.getDurationMinutes() + " min" : null)
                    .status(s.getStatus() != null ? s.getStatus().name() : null)
                    .build());
        }
        return result;
    }

    @Override
    @Transactional(readOnly = true)
    public CurrentQuestionResponse getCurrentQuestion(Long sessionId, Long userId) {
        InterviewSession session = getSessionForUser(sessionId, userId);

        if (session.getStatus() == InterviewStatus.COMPLETED) {
            return CurrentQuestionResponse.builder()
                    .sessionId(session.getId())
                    .sessionStatus(session.getStatus().name())
                    .question(null)
                    .build();
        }

        // For now: first question (only one). Later: find unanswered / latest.
        InterviewQuestion question = session.getQuestions()
                .stream()
                .sorted(Comparator.comparing(InterviewQuestion::getOrderIndex))
                .findFirst()
                .orElse(null);

        InterviewQuestionResponse qResp = null;
        if (question != null) {
            qResp = InterviewQuestionResponse.builder()
                    .id(question.getId())
                    .question(question.getQuestionText())
                    .category(question.getCategory())
                    .orderIndex(question.getOrderIndex())
                    .build();
        }

        return CurrentQuestionResponse.builder()
                .sessionId(session.getId())
                .sessionStatus(session.getStatus().name())
                .question(qResp)
                .build();
    }

    // ===================== Helper methods =====================

    private InterviewSession getSessionForUser(Long sessionId, Long userId) {
        InterviewSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new EntityNotFoundException("Session not found"));

        if (!session.getUserId().equals(userId)) {
            throw new IllegalArgumentException("Session does not belong to current user");
        }
        return session;
    }

    private InterviewType mapType(String type) {
        if (type == null) return InterviewType.TECHNICAL;
        return switch (type.toLowerCase()) {
            case "behavioral" -> InterviewType.BEHAVIORAL;
            case "system-design", "system_design" -> InterviewType.SYSTEM_DESIGN;
            case "frontend" -> InterviewType.FRONTEND;
            case "role-specific", "role_specific" -> InterviewType.ROLE_SPECIFIC;
            default -> InterviewType.TECHNICAL;
        };
    }

    private InterviewDifficulty mapDifficulty(String difficulty) {
        if (difficulty == null) return InterviewDifficulty.MID;
        return switch (difficulty.toLowerCase()) {
            case "junior" -> InterviewDifficulty.JUNIOR;
            case "senior" -> InterviewDifficulty.SENIOR;
            default -> InterviewDifficulty.MID;
        };
    }

    private String generateFirstQuestionText(InterviewType type) {
        return switch (type) {
            case BEHAVIORAL -> "Tell me about a time you faced a challenging situation and how you handled it.";
            case SYSTEM_DESIGN -> "Design a URL shortener service like bit.ly.";
            case FRONTEND -> "Explain the difference between var, let, and const in JavaScript.";
            case ROLE_SPECIFIC -> "Walk me through one of your recent projects that is most relevant to your target role.";
            default -> "What is your approach to solving a new technical problem you have never seen before?";
        };
    }

    private String generateFirstQuestionCategory(InterviewType type) {
        return switch (type) {
            case BEHAVIORAL -> "Behavioral";
            case SYSTEM_DESIGN -> "System Design";
            case FRONTEND -> "JavaScript";
            case ROLE_SPECIFIC -> "Projects";
            default -> "General Technical";
        };
    }

    private String generateFirstQuestionIdealAnswer(InterviewType type) {
        return switch (type) {
            case BEHAVIORAL ->
                    "Use the STAR method: Situation, Task, Action, Result. Highlight clear communication, ownership, and learning.";
            case SYSTEM_DESIGN ->
                    "Discuss requirements, API design, data model, short URL generation, hashing, database choice, caching, scalability, and fault tolerance.";
            case FRONTEND ->
                    "Explain var as function-scoped with hoisting issues, let and const as block-scoped, const for non-reassignable bindings, and best practices for modern JS.";
            case ROLE_SPECIFIC ->
                    "Describe goal, technologies, your responsibilities, key challenges, how you solved them, and the impact of the project.";
            default ->
                    "Explain how you analyze a problem, break it into smaller parts, choose the right tools, and iterate on your solution.";
        };
    }

    private QuestionEvaluationResponse evaluateAnswerSimple(String questionText, String userAnswer) {
        // Very basic scoring for now just to have something working:
        int baseScore = 70;

        if (userAnswer.length() > 300) {
            baseScore += 10;
        } else if (userAnswer.length() < 50) {
            baseScore -= 10;
        }

        int technical = Math.min(100, Math.max(40, baseScore + 5));
        int communication = Math.min(100, Math.max(40, baseScore));
        int problemSolving = Math.min(100, Math.max(40, baseScore - 5));
        int codeQuality = Math.min(100, Math.max(40, baseScore - 5));

        int overall = (technical + communication + problemSolving + codeQuality) / 4;
        AnswerStatus status = mapStatus(overall);

        String strengths = switch (status) {
            case GOOD -> "Good depth and clarity in your explanation.";
            case FAIR -> "Decent understanding, but could be more structured and detailed.";
            case POOR -> "Answer is too brief or missing key points. Try expanding with more examples.";
        };

        String improvements = switch (status) {
            case GOOD -> "You can improve by giving more concrete, real-world examples.";
            case FAIR -> "Practice structuring your answer using frameworks (like STAR or step-by-step reasoning).";
            case POOR -> "Review the core concept and practice speaking out loud with a clear structure.";
        };

        return QuestionEvaluationResponse.builder()
                .score(overall)
                .status(status.name().toLowerCase())
                .technicalScore(technical)
                .communicationScore(communication)
                .problemSolvingScore(problemSolving)
                .codeQualityScore(codeQuality)
                .strengthsFeedback(strengths)
                .improvementFeedback(improvements)
                .build();
    }

    private AnswerStatus mapStatus(Integer score) {
        if (score == null) return AnswerStatus.FAIR;
        if (score >= 80) return AnswerStatus.GOOD;
        if (score >= 60) return AnswerStatus.FAIR;
        return AnswerStatus.POOR;
    }

    private int averageScoreFromAnswers(List<InterviewQuestion> questions) {
        List<Integer> scores = questions.stream()
                .map(InterviewQuestion::getAnswer)
                .filter(a -> a != null && a.getScore() != null)
                .map(InterviewAnswer::getScore)
                .toList();

        if (scores.isEmpty()) return 0;

        int sum = scores.stream().mapToInt(Integer::intValue).sum();
        return sum / scores.size();
    }

    private List<CategoryScoreResponse> buildCategoryScores(
            List<Integer> technical,
            List<Integer> communication,
            List<Integer> problemSolving,
            List<Integer> codeQuality
    ) {
        List<CategoryScoreResponse> result = new ArrayList<>();

        if (!technical.isEmpty()) {
            int avg = (int) technical.stream().mapToInt(Integer::intValue).average().orElse(0);
            result.add(CategoryScoreResponse.builder()
                    .name("Technical Knowledge")
                    .score(avg)
                    .feedback(avg >= 80 ? "Strong understanding of core concepts" :
                            avg >= 60 ? "Decent knowledge, but there are gaps" :
                                    "Needs more work on fundamentals")
                    .build());
        }

        if (!communication.isEmpty()) {
            int avg = (int) communication.stream().mapToInt(Integer::intValue).average().orElse(0);
            result.add(CategoryScoreResponse.builder()
                    .name("Communication")
                    .score(avg)
                    .feedback(avg >= 80 ? "Clear and concise explanations" :
                            avg >= 60 ? "Understandable but could be more structured" :
                                    "Work on clarity and structure")
                    .build());
        }

        if (!problemSolving.isEmpty()) {
            int avg = (int) problemSolving.stream().mapToInt(Integer::intValue).average().orElse(0);
            result.add(CategoryScoreResponse.builder()
                    .name("Problem Solving")
                    .score(avg)
                    .feedback(avg >= 80 ? "Good approach to breaking down problems" :
                            avg >= 60 ? "Basic approach, can be improved with more depth" :
                                    "Practice breaking problems into smaller steps")
                    .build());
        }

        if (!codeQuality.isEmpty()) {
            int avg = (int) codeQuality.stream().mapToInt(Integer::intValue).average().orElse(0);
            result.add(CategoryScoreResponse.builder()
                    .name("Code Quality")
                    .score(avg)
                    .feedback(avg >= 80 ? "Clean, readable code structure" :
                            avg >= 60 ? "Code works but can be cleaned up" :
                                    "Focus on readability and structure")
                    .build());
        }

        return result;
    }

    private List<String> splitSummaryLines(String text) {
        if (text == null || text.isBlank()) return List.of();
        // Split by '.', ';', or newline, keep non-empty
        String[] parts = text.split("[\\.;\\n]");
        List<String> result = new ArrayList<>();
        for (String p : parts) {
            String trimmed = p.trim();
            if (!trimmed.isEmpty()) {
                result.add(trimmed);
            }
        }
        return result;
    }

    private List<Integer> buildTrendScores(Long userId, int currentScore) {
        // Simple placeholder trend: fetch last 4 sessions + current
        List<InterviewSession> sessions = sessionRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<Integer> scores = new ArrayList<>();

        for (InterviewSession s : sessions) {
            if (s.getOverallScore() != null) {
                scores.add(s.getOverallScore());
            }
            if (scores.size() >= 4) break;
        }

        // Reverse to chronological order (oldest → newest)
        Collections.reverse(scores);

        // Add current score as the latest point
        scores.add(currentScore);

        // Limit to 5
        if (scores.size() > 5) {
            scores = scores.subList(scores.size() - 5, scores.size());
        }
        return scores;
    }

    private String buildSessionTypeLabel(InterviewType type) {
        if (type == null) return "Interview";
        return switch (type) {
            case BEHAVIORAL -> "Behavioral Interview";
            case SYSTEM_DESIGN -> "System Design Interview";
            case FRONTEND -> "Frontend Interview";
            case ROLE_SPECIFIC -> "Role-Specific Interview";
            default -> "Technical Interview";
        };
    }

    private String buildDifficultyLabel(InterviewDifficulty difficulty) {
        if (difficulty == null) return "Mid";
        return switch (difficulty) {
            case JUNIOR -> "Junior";
            case SENIOR -> "Senior";
            default -> "Mid";
        };
    }
}
