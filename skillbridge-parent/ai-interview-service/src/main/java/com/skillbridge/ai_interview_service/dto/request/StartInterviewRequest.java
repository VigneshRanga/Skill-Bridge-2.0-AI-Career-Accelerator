package com.skillbridge.ai_interview_service.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class StartInterviewRequest {

    @NotBlank
    private String type; // "technical", "behavioral", "system-design", "frontend", "role-specific"

    @NotBlank
    private String difficulty; // "junior", "mid", "senior"

    @NotNull
    @Min(10)
    @Max(90)
    private Integer durationMinutes; // 15, 30, 45 etc.
}
