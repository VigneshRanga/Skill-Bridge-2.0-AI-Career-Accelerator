package com.skillbridge.ai_interview_service.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CategoryScoreResponse {
    private String name;     // "Technical Knowledge"
    private Integer score;   // 0–100
    private String feedback; // short description
}
