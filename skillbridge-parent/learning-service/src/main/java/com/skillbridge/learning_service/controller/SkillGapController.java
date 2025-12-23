package com.skillbridge.learning_service.controller;

import com.skillbridge.learning_service.service.MockSkillGapAnalysisService;
import com.skillbridge.learning_service.service.SkillGapAnalysisService;
import com.skillbridge.learning_service.dto.response.SkillGapResponse;
import com.skillbridge.learning_service.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.security.core.Authentication;

@RestController
@RequestMapping("/learning") // This becomes /api/v1.0/learning
@RequiredArgsConstructor
@Slf4j
public class SkillGapController {

    private final SkillGapAnalysisService skillGapService;
    private final MockSkillGapAnalysisService mockSkillGapService;

    @GetMapping("/skill-gap")
    public ResponseEntity<ApiResponse<SkillGapResponse>> getSkillGap(
            Authentication auth,
            @RequestHeader("Authorization") String token) {

        try {
            log.info("Skill-gap endpoint called by user: {}", auth.getName());

            SkillGapResponse response;
            String message;

            try {
                // Try real service first
                response = skillGapService.analyzeSkillGap(token);
                message = "Skill gap analysis complete";
            } catch (Exception e) {
                // Fallback to mock service
                log.warn("Real skill gap service failed, using mock data: {}", e.getMessage());
                response = mockSkillGapService.analyzeSkillGap(token);
                message = "Skill gap analysis complete (using mock data - user service unavailable)";
            }

            ApiResponse<SkillGapResponse> apiResponse = ApiResponse.<SkillGapResponse>builder()
                    .success(true)
                    .message(message)
                    .data(response)
                    .statusCode(200)
                    .build();

            return ResponseEntity.ok(apiResponse);

        } catch (Exception e) {
            log.error("Error in skill gap analysis: {}", e.getMessage(), e);
            ApiResponse<SkillGapResponse> errorResponse = ApiResponse.<SkillGapResponse>builder()
                    .success(false)
                    .message("Error in skill gap analysis: " + e.getMessage())
                    .statusCode(500)
                    .build();
            return ResponseEntity.status(500).body(errorResponse);
        }
    }
}