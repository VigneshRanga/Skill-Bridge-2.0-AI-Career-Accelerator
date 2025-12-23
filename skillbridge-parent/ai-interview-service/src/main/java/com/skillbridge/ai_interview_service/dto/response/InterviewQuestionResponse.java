package com.skillbridge.ai_interview_service.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class InterviewQuestionResponse {
    private Long id;
    private String question;
    private String category;
    private Integer orderIndex;
}
