package com.skillbridge.learning_service.controller;

import com.skillbridge.learning_service.client.UserServiceClient;
import com.skillbridge.learning_service.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/test") // This becomes /api/v1.0/test
@RequiredArgsConstructor
@Slf4j
public class TestController {

    private final UserServiceClient userServiceClient;

    @GetMapping("/user-service")
    public Map<String, Object> testUserService(@RequestHeader(value = "Authorization", required = false) String token) {
        try {
            log.info("Testing user service connectivity...");

            if (token == null) {
                Map<String, Object> result = new HashMap<>();
                result.put("success", true);
                result.put("message", "Public test endpoint - no token required");
                result.put("service", "learning-service");
                return result;
            }

            ApiResponse<?> response = userServiceClient.getCurrentProfile(token);

            Map<String, Object> result = new HashMap<>();
            result.put("success", true);
            result.put("userServiceResponse", response);
            result.put("message", "User service is reachable");

            return result;
        } catch (Exception e) {
            log.error("User service test failed: {}", e.getMessage(), e);

            Map<String, Object> result = new HashMap<>();
            result.put("success", false);
            result.put("error", e.getMessage());
            result.put("message", "User service is not reachable");

            return result;
        }
    }

    @GetMapping("/simple")
    public Map<String, String> simpleTest() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "SUCCESS");
        response.put("message", "Test controller is working!");
        response.put("timestamp", java.time.Instant.now().toString());
        response.put("contextPath", "/api/v1.0");
        return response;
    }
}