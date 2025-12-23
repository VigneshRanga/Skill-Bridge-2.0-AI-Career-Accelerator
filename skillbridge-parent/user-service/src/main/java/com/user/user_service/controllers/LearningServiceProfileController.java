package com.user.user_service.controllers;

import com.user.user_service.config.CurrentUser;
import com.user.user_service.services.ProfileService;
import com.user.user_service.dtos.*;
import com.user.user_service.entities.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

/**
 * Dedicated controller for Learning Service integration
 * This provides the specific endpoints that learning service expects
 */
@RestController
@RequestMapping("/api/v1.0/profiles") // Separate path for learning service
@RequiredArgsConstructor
@Slf4j
public class LearningServiceProfileController {

    private final ProfileService profileService;

    /**
     * Endpoint specifically for learning service skill gap analysis
     * Returns profile data in the format expected by learning service
     */
    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<LearningServiceProfileResponse>> getProfileForLearningService(@CurrentUser Long userId) {
        log.info("Learning service fetching profile for user: {}", userId);

        Optional<StudentProfile> profile = profileService.getProfileByUserId(userId);

        if (profile.isEmpty()) {
            // Return a default profile for learning service
            LearningServiceProfileResponse defaultProfile = LearningServiceProfileResponse.builder()
                    .targetRole("Software Engineer")
                    .skills(List.of("Java", "Spring Boot"))
                    .experienceLevel("Intermediate")
                    .readyForSkillGapAnalysis(true)
                    .build();

            return ResponseEntity.ok(ApiResponse.success(
                    "Profile not found, using default data for learning service",
                    defaultProfile
            ));
        }

        LearningServiceProfileResponse response = convertToLearningServiceProfile(profile.get());
        return ResponseEntity.ok(ApiResponse.success("Profile fetched for learning service", response));
    }

    /**
     * Endpoint for learning service to check if profile is ready for analysis
     */
    @GetMapping("/me/ready-for-analysis")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Boolean>> isReadyForAnalysis(@CurrentUser Long userId) {
        log.info("Learning service checking analysis readiness for user: {}", userId);

        Boolean isReady = profileService.isReadyForSkillGapAnalysis(userId);
        return ResponseEntity.ok(ApiResponse.success("Analysis readiness checked", isReady));
    }

    /**
     * Convert internal profile to learning service specific format
     */
    private LearningServiceProfileResponse convertToLearningServiceProfile(StudentProfile profile) {
        return LearningServiceProfileResponse.builder()
                .targetRole(profile.getTargetRole() != null ? profile.getTargetRole() : "Software Engineer")
                .skills(profile.getSkills() != null ? profile.getSkills() : List.of("Java", "Spring Boot"))
                .experienceLevel(profile.getExperienceLevel() != null ? profile.getExperienceLevel() : "Intermediate")
                .readyForSkillGapAnalysis(profile.isReadyForSkillGapAnalysis())
                .build();
    }
}