package com.skillbridge.learning_service.client;

import com.skillbridge.learning_service.dto.ApiResponse;
import com.skillbridge.learning_service.dto.ProfileResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(
        name = "user-service",
        url = "${service.user.base-url}",
        fallback = UserServiceClientFallback.class
)
public interface UserServiceClient {

    @GetMapping("/profiles/me")  // Remove /api/v1.0 since it's in the base URL
    ApiResponse<ProfileResponse> getCurrentProfile(@RequestHeader("Authorization") String token);

    @GetMapping("/profiles/me/ready-for-analysis")
    ApiResponse<Boolean> isReadyForAnalysis(@RequestHeader("Authorization") String token);
}