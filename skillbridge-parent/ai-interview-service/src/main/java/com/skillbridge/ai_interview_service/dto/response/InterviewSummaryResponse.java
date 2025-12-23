package com.skillbridge.ai_interview_service.dto.response;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class InterviewSummaryResponse {
    private Long sessionId;
    private String type;            // "Technical Interview"
    private String date;            // "2024-10-25"
    private String duration;        // "30 min"
    private Integer overallScore;

    private List<CategoryScoreResponse> categories;
    private List<QuestionReviewResponse> questions;

    private List<String> strengths;
    private List<String> improvements;

    // For "Performance Trend" UI (last N scores)
    private List<Integer> trendScores;
}
