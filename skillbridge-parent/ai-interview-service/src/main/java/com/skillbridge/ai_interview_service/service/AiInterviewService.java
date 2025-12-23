package com.skillbridge.ai_interview_service.service;

import com.skillbridge.ai_interview_service.dto.AiGeneratedQuestion;
import com.skillbridge.ai_interview_service.dto.UserProfileSummary;
import com.skillbridge.ai_interview_service.dto.response.QuestionEvaluationResponse;
import com.skillbridge.ai_interview_service.entity.InterviewQuestion;
import com.skillbridge.ai_interview_service.entity.InterviewDifficulty;
import com.skillbridge.ai_interview_service.entity.InterviewType;

public interface AiInterviewService {

    AiGeneratedQuestion generateQuestion(
            UserProfileSummary profile,
            InterviewType type,
            InterviewDifficulty difficulty
    );

    QuestionEvaluationResponse evaluateAnswer(
            InterviewQuestion question,
            String userAnswer,
            UserProfileSummary profile
    );
}
