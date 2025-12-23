package com.skillbridge.ai_interview_service.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class SubmitAnswerResponse {
    private Long sessionId;
    private QuestionEvaluationResponse evaluation;
    private InterviewQuestionResponse nextQuestion; // null if no more
    private String sessionStatus;                   // "ONGOING" | "COMPLETED"
}
