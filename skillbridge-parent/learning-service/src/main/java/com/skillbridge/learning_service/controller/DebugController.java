package com.skillbridge.learning_service.controller;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/debug") // This becomes /api/v1.0/debug
public class DebugController {

    @GetMapping("/security")
    public Map<String, Object> checkSecurity() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        Map<String, Object> result = new HashMap<>();
        result.put("authenticated", auth != null && auth.isAuthenticated());
        result.put("contextPath", "/api/v1.0");

        if (auth != null && auth.isAuthenticated()) {
            result.put("name", auth.getName());
            result.put("authorities", auth.getAuthorities().toString());
            result.put("principal", auth.getPrincipal().toString());
        } else {
            result.put("message", "Not authenticated or anonymous user");
        }
        return result;
    }

    @GetMapping("/auth")
    public Map<String, Object> checkAuth(Authentication auth) {
        Map<String, Object> result = new HashMap<>();
        result.put("authenticationProvided", auth != null);

        if (auth != null) {
            result.put("name", auth.getName());
            result.put("authenticated", auth.isAuthenticated());
            result.put("authorities", auth.getAuthorities());
        }
        return result;
    }

    @GetMapping("/test")
    public String testEndpoint() {
        return "Debug test endpoint - accessible without auth - Context Path: /api/v1.0";
    }
}