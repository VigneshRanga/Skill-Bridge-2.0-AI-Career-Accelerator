package com.skillbridge.ai_interview_service.client;

import com.skillbridge.ai_interview_service.dto.ApiResponse;
import com.skillbridge.ai_interview_service.dto.UserProfileSummary;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
public class UserServiceClientFallback implements UserServiceClient {

    @Override
    public ApiResponse<UserProfileSummary> getCurrentProfile(String token) {
        log.warn("Fallback: user-service unavailable, using default profile");

        UserProfileSummary profile = UserProfileSummary.builder()
                .userId(null)
                .targetRole("Software Engineer")
                .experienceLevel("entry")
                .skills(List.of("Java", "Spring Boot"))
                .careerGoals("Grow as a backend engineer and crack product-based roles.")
                .build();

        return ApiResponse.<UserProfileSummary>builder()
                .success(true)
                .message("Using fallback profile - user-service unavailable")
                .data(profile)
                .statusCode(200)
                .build();
    }
}
