package com.skillbridge.ai_interview_service.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AiGeneratedQuestion {
    private String questionText;
    private String category;
    private String idealAnswer;
}
