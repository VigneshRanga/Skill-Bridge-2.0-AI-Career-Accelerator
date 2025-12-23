package com.skillbridge.learning_service.client;

import com.skillbridge.learning_service.dto.ProfileResponse;
import com.skillbridge.learning_service.dto.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class UserServiceClientFallback implements UserServiceClient {

    @Override
    public ApiResponse<ProfileResponse> getCurrentProfile(String token) {
        log.warn("Fallback: User service is unavailable - returning empty profile");

        ProfileResponse fallbackProfile = ProfileResponse.builder()
                .targetRole("Software Engineer")
                .skills(java.util.List.of("Java", "Spring Boot"))
                .experienceLevel("Intermediate")
                .readyForSkillGapAnalysis(true)
                .build();

        return ApiResponse.<ProfileResponse>builder()
                .success(true)
                .message("Using fallback data - user service unavailable")
                .data(fallbackProfile)
                .statusCode(200)
                .build();
    }

    @Override
    public ApiResponse<Boolean> isReadyForAnalysis(String token) {
        log.warn("Fallback: User service is unavailable - assuming ready for analysis");
        return ApiResponse.<Boolean>builder()
                .success(true)
                .message("Using fallback data")
                .data(true)
                .statusCode(200)
                .build();
    }
}