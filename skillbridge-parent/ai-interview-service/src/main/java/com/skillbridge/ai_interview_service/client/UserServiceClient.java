package com.skillbridge.ai_interview_service.client;

import com.skillbridge.ai_interview_service.dto.ApiResponse;
import com.skillbridge.ai_interview_service.dto.UserProfileSummary;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(
        name = "user-service",
        url = "${service.user.base-url}",
        fallback = UserServiceClientFallback.class
)
public interface UserServiceClient {

    @GetMapping("/profiles/me")
    ApiResponse<UserProfileSummary> getCurrentProfile(@RequestHeader("Authorization") String token);
}
