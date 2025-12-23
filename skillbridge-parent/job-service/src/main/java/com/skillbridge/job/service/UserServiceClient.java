package com.skillbridge.job.service;

import com.skillbridge.job.dto.external.UserProfileDto;
import com.skillbridge.job.dto.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.Duration;

/**
 * UserServiceClient - Fetch user profiles from User Service
 *
 * Purpose: Get user skills, experience, preferences for job matching
 *
 * Source: User Service (Port 8081)
 * Endpoint used for matching:
 *   GET /api/profiles/internal/job-profile/{userId}
 *
 * Caching: 5 minutes TTL (profiles don't change frequently)
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class UserServiceClient {

    @Qualifier("userServiceWebClient")
    private final WebClient userServiceWebClient;

    /**
     * Get user profile by userId (from JWT token)
     * Cached to reduce load on User Service
     *
     * Returns a UserProfileDto that matches JobMatchingProfileResponse
     * from user-service.
     */
    @Cacheable(value = "userProfiles", key = "#userId", unless = "#result == null")
    public UserProfileDto getUserProfile(Long userId) {
        log.debug("🔍 Fetching user profile for userId: {}", userId);

        try {
            ApiResponse<UserProfileDto> apiResponse = userServiceWebClient
                    .get()
                    // Base URL should already include "/api" – this adds "/profiles/internal/job-profile/{userId}"
                    .uri("/profiles/internal/job-profile/{userId}", userId)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<ApiResponse<UserProfileDto>>() {})
                    .timeout(Duration.ofSeconds(5))
                    .block();

            if (apiResponse == null || apiResponse.getData() == null || Boolean.FALSE.equals(apiResponse.getSuccess())) {
                log.warn("⚠️ User job profile not found or unsuccessful for userId: {}", userId);
                return null;
            }

            UserProfileDto profile = apiResponse.getData();
            log.debug("✅ User job profile fetched successfully for userId {}: {}", userId, profile.getEmail());
            return profile;

        } catch (Exception e) {
            log.error("❌ Failed to fetch user job profile for userId {}: {}", userId, e.getMessage());
            return null; // Return null and let matching service handle gracefully
        }
    }

    /**
     * Get user profile async (for background operations)
     */
    public Mono<UserProfileDto> getUserProfileAsync(Long userId) {
        log.debug("🔍 Fetching user profile async for userId: {}", userId);

        return userServiceWebClient
                .get()
                .uri("/profiles/internal/job-profile/{userId}", userId)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<ApiResponse<UserProfileDto>>() {})
                .timeout(Duration.ofSeconds(5))
                .map(apiResponse -> {
                    if (apiResponse == null || apiResponse.getData() == null || Boolean.FALSE.equals(apiResponse.getSuccess())) {
                        log.warn("⚠️ Async user job profile not found or unsuccessful for userId: {}", userId);
                        return null;
                    }
                    return apiResponse.getData();
                })
                .doOnSuccess(profile ->
                        log.debug("✅ User job profile fetched async for userId {}: {}",
                                userId, profile != null ? profile.getEmail() : "null"))
                .doOnError(error ->
                        log.error("❌ Failed to fetch user profile async for userId {}: {}", userId, error.getMessage()));
    }

    /**
     * Check if user exists
     *
     * Uses the public profile endpoint:
     *   GET /api/profiles/{userId}
     * and simply checks if data != null.
     */
    public boolean userExists(Long userId) {
        try {
            ApiResponse<?> apiResponse = userServiceWebClient
                    .get()
                    .uri("/profiles/{userId}", userId)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<ApiResponse<?>>() {})
                    .timeout(Duration.ofSeconds(3))
                    .block();

            boolean exists = apiResponse != null
                    && Boolean.TRUE.equals(apiResponse.getSuccess())
                    && apiResponse.getData() != null;

            log.debug("👤 userExists({}) -> {}", userId, exists);
            return exists;
        } catch (Exception e) {
            log.error("❌ Failed to check user existence for userId {}: {}", userId, e.getMessage());
            return false;
        }
    }
}
