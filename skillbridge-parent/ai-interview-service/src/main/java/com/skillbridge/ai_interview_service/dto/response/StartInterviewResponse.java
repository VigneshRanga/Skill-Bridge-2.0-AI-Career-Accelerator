package com.skillbridge.ai_interview_service.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class StartInterviewResponse {
    private Long sessionId;
    private InterviewQuestionResponse firstQuestion;
}
