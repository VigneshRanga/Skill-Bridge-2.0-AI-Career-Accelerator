package com.skillbridge.ai_interview_service.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class CurrentQuestionResponse {
    private Long sessionId;
    private String sessionStatus;          // "ONGOING" | "COMPLETED"
    private InterviewQuestionResponse question; // null if completed / none
}
