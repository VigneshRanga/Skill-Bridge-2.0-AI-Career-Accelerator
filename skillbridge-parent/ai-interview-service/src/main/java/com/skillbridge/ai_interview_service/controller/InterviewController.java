package com.skillbridge.ai_interview_service.controller;

import com.skillbridge.ai_interview_service.dto.ApiResponse;
import com.skillbridge.ai_interview_service.dto.request.StartInterviewRequest;
import com.skillbridge.ai_interview_service.dto.request.SubmitAnswerRequest;
import com.skillbridge.ai_interview_service.dto.response.*;
import com.skillbridge.ai_interview_service.service.InterviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/interviews")
@RequiredArgsConstructor
@Slf4j
public class InterviewController {

    private final InterviewService interviewService;

    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getPrincipal() == null) {
            throw new IllegalStateException("No authenticated user");
        }
        return (Long) auth.getPrincipal();
    }

    private String getAuthHeader(@RequestHeader(value = "Authorization", required = false) String header) {
        return header;
    }

    @PostMapping("/start")
    public ResponseEntity<ApiResponse<StartInterviewResponse>> startInterview(
            @Valid @RequestBody StartInterviewRequest request,
            @RequestHeader(value = "Authorization", required = false) String authHeader
    ) {
        Long userId = getCurrentUserId();
        log.info("Starting interview for user {} with type={} difficulty={} duration={}",
                userId, request.getType(), request.getDifficulty(), request.getDurationMinutes());

        StartInterviewResponse response = interviewService.startInterview(request, userId, authHeader);

        return ResponseEntity.ok(ApiResponse.success("Interview started", response));
    }

    @PostMapping("/{sessionId}/answer")
    public ResponseEntity<ApiResponse<SubmitAnswerResponse>> submitAnswer(
            @PathVariable Long sessionId,
            @Valid @RequestBody SubmitAnswerRequest request
    ) {
        Long userId = getCurrentUserId();
        log.info("Submitting answer for session {} question {} by user {}",
                sessionId, request.getQuestionId(), userId);

        SubmitAnswerResponse response = interviewService.submitAnswer(sessionId, request, userId);

        return ResponseEntity.ok(ApiResponse.success("Answer evaluated", response));
    }

    @GetMapping("/{sessionId}/summary")
    public ResponseEntity<ApiResponse<InterviewSummaryResponse>> getSummary(
            @PathVariable Long sessionId
    ) {
        Long userId = getCurrentUserId();
        log.info("Fetching summary for session {} by user {}", sessionId, userId);

        InterviewSummaryResponse response = interviewService.getInterviewSummary(sessionId, userId);

        return ResponseEntity.ok(ApiResponse.success("Interview summary fetched", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<InterviewSessionSummaryResponse>>> getSessions(
            @RequestParam(value = "limit", required = false) Integer limit
    ) {
        Long userId = getCurrentUserId();
        log.info("Fetching sessions for user {} with limit={}", userId, limit);

        List<InterviewSessionSummaryResponse> sessions = interviewService.getUserSessions(userId, limit);

        return ResponseEntity.ok(ApiResponse.success("Sessions fetched", sessions));
    }

    @GetMapping("/{sessionId}/current")
    public ResponseEntity<ApiResponse<CurrentQuestionResponse>> getCurrentQuestion(
            @PathVariable Long sessionId
    ) {
        Long userId = getCurrentUserId();
        log.info("Fetching current question for session {} by user {}", sessionId, userId);

        CurrentQuestionResponse response = interviewService.getCurrentQuestion(sessionId, userId);

        return ResponseEntity.ok(ApiResponse.success("Current question fetched", response));
    }
}
