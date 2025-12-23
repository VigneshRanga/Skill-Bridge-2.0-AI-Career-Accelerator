package com.skillbridge.learning_service.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.HashMap;
import java.util.Map;

@RestController
public class HealthController {

    @GetMapping("/health")  // This maps to /api/v1.0/health
    public Map<String, String> health() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "UP");
        response.put("service", "learning-service");
        response.put("timestamp", java.time.Instant.now().toString());
        return response;
    }
}