package com.skillbridge.ai_interview_service.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class QuestionReviewResponse {
    private Long id;
    private String question;
    private String yourAnswer;
    private String idealAnswer;
    private Integer score;
    private String status; // "good" | "fair" | "poor"
}
