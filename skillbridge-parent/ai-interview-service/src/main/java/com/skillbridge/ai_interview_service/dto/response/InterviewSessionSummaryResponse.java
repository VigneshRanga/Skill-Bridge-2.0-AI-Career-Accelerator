package com.skillbridge.ai_interview_service.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class InterviewSessionSummaryResponse {
    private Long id;
    private String type;         // "Technical", "Behavioral", etc.
    private String difficulty;   // "Mid", "Junior", "Senior"
    private Integer score;       // overallScore
    private String date;         // "2024-10-25"
    private String duration;     // "30 min"
    private String status;       // "COMPLETED", etc.
}
