package com.skillbridge.ai_interview_service.service;

import com.skillbridge.ai_interview_service.dto.request.StartInterviewRequest;
import com.skillbridge.ai_interview_service.dto.request.SubmitAnswerRequest;
import com.skillbridge.ai_interview_service.dto.response.*;

import java.util.List;

public interface InterviewService {

    StartInterviewResponse startInterview(StartInterviewRequest request, Long userId, String authHeader);

    SubmitAnswerResponse submitAnswer(Long sessionId, SubmitAnswerRequest request, Long userId);

    InterviewSummaryResponse getInterviewSummary(Long sessionId, Long userId);

    List<InterviewSessionSummaryResponse> getUserSessions(Long userId, Integer limit);

    CurrentQuestionResponse getCurrentQuestion(Long sessionId, Long userId);
}
