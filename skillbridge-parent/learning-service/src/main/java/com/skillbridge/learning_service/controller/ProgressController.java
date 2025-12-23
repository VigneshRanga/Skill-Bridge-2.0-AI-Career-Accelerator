package com.skillbridge.learning_service.controller;

import com.skillbridge.learning_service.dto.ApiResponse;
import com.skillbridge.learning_service.dto.request.TrackProgressRequest;
import com.skillbridge.learning_service.dto.response.ProgressSummaryResponse;
import com.skillbridge.learning_service.dto.response.UserProgressResponse;
import com.skillbridge.learning_service.dto.response.WeeklyActivityDTO;
import com.skillbridge.learning_service.service.ProgressTrackingService;
import com.skillbridge.learning_service.util.JwtUtil;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/learning/progress")
@RequiredArgsConstructor
public class ProgressController {

        private final ProgressTrackingService progressService;
        private final JwtUtil jwtUtil;

        // ✅ FIXED: JSON BODY BASED TRACKING + LAST POSITION
        @PostMapping("/track")
        public ApiResponse<Void> trackProgress(
                        @RequestHeader("Authorization") String token,
                        @RequestBody TrackProgressRequest request) {

                Long userId = jwtUtil.extractUserId(token.replace("Bearer ", ""));

                progressService.trackProgress(
                                userId,
                                request.getResourceId(),
                                request.getTimeSpentMinutes(),
                                request.getLastPositionSeconds(),
                                request.getDurationSeconds(),
                                request.getStatus());

                return ApiResponse.<Void>builder()
                                .success(true)
                                .message("Progress tracked successfully")
                                .statusCode(200)
                                .build();
        }

        @GetMapping("/summary")
        public ApiResponse<ProgressSummaryResponse> getSummary(
                        @RequestHeader("Authorization") String token) {

                Long userId = jwtUtil.extractUserId(token.replace("Bearer ", ""));
                ProgressSummaryResponse summary = progressService.getSummary(userId);

                return ApiResponse.<ProgressSummaryResponse>builder()
                                .success(true)
                                .message("Progress summary fetched")
                                .data(summary)
                                .statusCode(200)
                                .build();
        }

        @GetMapping("/weekly")
        public ApiResponse<List<WeeklyActivityDTO>> getWeeklyActivity(
                        @RequestHeader("Authorization") String token) {

                Long userId = jwtUtil.extractUserId(token.replace("Bearer ", ""));
                List<WeeklyActivityDTO> data = progressService.getWeeklyActivity(userId);

                return ApiResponse.<List<WeeklyActivityDTO>>builder()
                                .success(true)
                                .message("Weekly activity fetched")
                                .data(data)
                                .statusCode(200)
                                .build();
        }

        // ✅ GET PROGRESS FOR SPECIFIC RESOURCE
        @GetMapping("/{resourceId}")
        public ApiResponse<UserProgressResponse> getResourceProgress(
                        @RequestHeader("Authorization") String token,
                        @PathVariable Long resourceId) {

                Long userId = jwtUtil.extractUserId(token.replace("Bearer ", ""));
                UserProgressResponse progress = progressService.getUserProgress(userId, resourceId);

                if (progress == null) {
                        return ApiResponse.<UserProgressResponse>builder()
                                        .success(false)
                                        .message("No progress found for this resource")
                                        .statusCode(404)
                                        .build();
                }

                return ApiResponse.<UserProgressResponse>builder()
                                .success(true)
                                .message("Resource progress fetched")
                                .data(progress)
                                .statusCode(200)
                                .build();
        }
}
