package com.skillbridge.learning_service.controller;

import com.skillbridge.learning_service.dto.ApiResponse;
import com.skillbridge.learning_service.dto.response.LearningPathResponse;
import com.skillbridge.learning_service.service.LearningPathService;
import com.skillbridge.learning_service.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/learning/path")
@RequiredArgsConstructor
public class LearningPathController {

    private final LearningPathService learningPathService;
    private final JwtUtil jwtUtil;

    @GetMapping
    public ApiResponse<LearningPathResponse> getLearningPath(@RequestHeader("Authorization") String token) {

        Long userId = jwtUtil.extractUserId(token.replace("Bearer ", ""));

        LearningPathResponse response =
                learningPathService.getLearningPath(token, userId);

        return ApiResponse.<LearningPathResponse>builder()
                .success(true)
                .message("Dynamic learning path generated")
                .data(response)
                .statusCode(200)
                .build();
    }
}
