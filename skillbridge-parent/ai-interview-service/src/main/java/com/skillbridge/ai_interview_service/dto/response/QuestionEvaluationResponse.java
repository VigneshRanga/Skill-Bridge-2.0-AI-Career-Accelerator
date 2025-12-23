package com.skillbridge.ai_interview_service.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class QuestionEvaluationResponse {
    private Integer score;              // 0–100
    private String status;              // "good" | "fair" | "poor"
    private Integer technicalScore;
    private Integer communicationScore;
    private Integer problemSolvingScore;
    private Integer codeQualityScore;
    private String strengthsFeedback;
    private String improvementFeedback;
}
