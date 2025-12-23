package com.skillbridge.ai_interview_service.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillbridge.ai_interview_service.dto.AiGeneratedQuestion;
import com.skillbridge.ai_interview_service.dto.UserProfileSummary;
import com.skillbridge.ai_interview_service.dto.response.QuestionEvaluationResponse;
import com.skillbridge.ai_interview_service.entity.InterviewDifficulty;
import com.skillbridge.ai_interview_service.entity.InterviewQuestion;
import com.skillbridge.ai_interview_service.entity.InterviewType;
import com.skillbridge.ai_interview_service.service.AiInterviewService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiInterviewServiceImpl implements AiInterviewService {

    @Value("${openai.api.key:}")
    private String apiKey;

    @Value("${openai.model:gpt-4o-mini}")
    private String model;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private RestClient getClient() {
        return RestClient.builder()
                .baseUrl("https://api.openai.com/v1")
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    @Override
    public AiGeneratedQuestion generateQuestion(UserProfileSummary profile,
                                                InterviewType type,
                                                InterviewDifficulty difficulty) {

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("OpenAI API key is not configured");
        }

        String role = profile != null && profile.getTargetRole() != null
                ? profile.getTargetRole()
                : "Software Engineer";

        String experience = profile != null && profile.getExperienceLevel() != null
                ? profile.getExperienceLevel()
                : "entry";

        String typeLabel = switch (type) {
            case BEHAVIORAL -> "behavioral";
            case SYSTEM_DESIGN -> "system design";
            case FRONTEND -> "frontend / JavaScript";
            case ROLE_SPECIFIC -> "role-specific";
            default -> "technical programming";
        };

        String difficultyLabel = switch (difficulty) {
            case JUNIOR -> "junior level";
            case MID -> "mid level";
            case SENIOR -> "senior level";
        };

        String systemPrompt = """
                You are an expert technical interviewer.
                Generate interview questions tailored to the candidate's target role, experience, and skills.
                Always respond in valid JSON with EXACTLY these fields:
                {
                  "questionText": "...",
                  "category": "...",
                  "idealAnswer": "..."
                }
                Do NOT include any extra fields or commentary.
                """;

        String userPrompt = String.format("""
                Candidate profile:
                - Target role: %s
                - Experience level: %s
                - Interview type: %s
                - Difficulty: %s
                - Skills: %s

                Generate ONE high-quality interview question for this candidate.
                """,
                role,
                experience,
                typeLabel,
                difficultyLabel,
                profile != null && profile.getSkills() != null ? profile.getSkills() : "not specified"
        );

        try {
            ChatRequest request = new ChatRequest();
            request.setModel(model);
            request.setMessages(List.of(
                    new Message("system", systemPrompt),
                    new Message("user", userPrompt)
            ));
            request.setTemperature(0.4);

            ChatResponse response = getClient().post()
                    .uri("/chat/completions")
                    .body(request)
                    .retrieve()
                    .body(ChatResponse.class);

            if (response == null || response.getChoices() == null || response.getChoices().isEmpty()) {
                throw new RuntimeException("No choices returned from OpenAI");
            }

            String content = response.getChoices().get(0).getMessage().getContent();
            Map<String, Object> raw = objectMapper.readValue(content, Map.class);

            String questionText = (String) raw.getOrDefault("questionText", content);
            String category = (String) raw.getOrDefault("category", typeLabel);
            String idealAnswer = (String) raw.getOrDefault("idealAnswer", "");

            return AiGeneratedQuestion.builder()
                    .questionText(questionText)
                    .category(category)
                    .idealAnswer(idealAnswer)
                    .build();

        } catch (Exception e) {
            log.error("Error calling OpenAI for question generation: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to generate question via OpenAI", e);
        }
    }

    @Override
    public QuestionEvaluationResponse evaluateAnswer(InterviewQuestion question,
                                                     String userAnswer,
                                                     UserProfileSummary profile) {

        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("OpenAI API key is not configured");
        }

        String systemPrompt = """
                You are an expert interviewer evaluating a candidate's answer.
                You MUST respond with a STRICT JSON object with these fields:
                {
                  "score": 0-100,
                  "status": "good" | "fair" | "poor",
                  "technicalScore": 0-100,
                  "communicationScore": 0-100,
                  "problemSolvingScore": 0-100,
                  "codeQualityScore": 0-100,
                  "strengthsFeedback": "...",
                  "improvementFeedback": "..."
                }
                Do NOT include any extra explanations or text outside this JSON.
                """;

        String userPrompt = String.format("""
                Interview question:
                %s

                Ideal answer (reference):
                %s

                Candidate's answer:
                %s

                Candidate context:
                - Target role: %s
                - Experience level: %s
                - Skills: %s

                Evaluate the candidate's answer according to the schema.
                """,
                question.getQuestionText(),
                question.getIdealAnswer(),
                userAnswer,
                profile != null ? profile.getTargetRole() : "Software Engineer",
                profile != null ? profile.getExperienceLevel() : "entry",
                profile != null && profile.getSkills() != null ? profile.getSkills() : "not specified"
        );

        try {
            ChatRequest request = new ChatRequest();
            request.setModel(model);
            request.setMessages(List.of(
                    new Message("system", systemPrompt),
                    new Message("user", userPrompt)
            ));
            request.setTemperature(0.2);

            ChatResponse response = getClient().post()
                    .uri("/chat/completions")
                    .body(request)
                    .retrieve()
                    .body(ChatResponse.class);

            if (response == null || response.getChoices() == null || response.getChoices().isEmpty()) {
                throw new RuntimeException("No choices returned from OpenAI");
            }

            String content = response.getChoices().get(0).getMessage().getContent();

            AiEvaluationJson eval = objectMapper.readValue(content, AiEvaluationJson.class);

            return QuestionEvaluationResponse.builder()
                    .score(eval.getScore())
                    .status(eval.getStatus())
                    .technicalScore(eval.getTechnicalScore())
                    .communicationScore(eval.getCommunicationScore())
                    .problemSolvingScore(eval.getProblemSolvingScore())
                    .codeQualityScore(eval.getCodeQualityScore())
                    .strengthsFeedback(eval.getStrengthsFeedback())
                    .improvementFeedback(eval.getImprovementFeedback())
                    .build();

        } catch (Exception e) {
            log.error("Error calling OpenAI for answer evaluation: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to evaluate answer via OpenAI", e);
        }
    }

    // ====== Inner DTOs for OpenAI chat ======

    @Data
    static class ChatRequest {
        private String model;
        private List<Message> messages;
        private Double temperature;
    }

    @Data
    static class Message {
        private String role;
        private String content;

        public Message() {}

        public Message(String role, String content) {
            this.role = role;
            this.content = content;
        }
    }

    @Data
    static class ChatResponse {
        private List<Choice> choices;
    }

    @Data
    static class Choice {
        private Message message;
    }

    @Data
    static class AiEvaluationJson {
        private Integer score;
        private String status;
        private Integer technicalScore;
        private Integer communicationScore;
        private Integer problemSolvingScore;
        private Integer codeQualityScore;
        private String strengthsFeedback;
        private String improvementFeedback;
    }
}
