package com.user.user_service.controllers;


import com.user.user_service.config.CurrentUser;
import com.user.user_service.services.ResumeService;
import com.user.user_service.dtos.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/profiles")
@RequiredArgsConstructor
@Slf4j

public class ResumeController {

    private final ResumeService resumeService;

    @PostMapping("/resume")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<String>> uploadResume(
            @RequestParam("file") MultipartFile file,
            @CurrentUser Long userId) {

        log.info("Uploading resume for user: {}", userId);

        if (file.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Please select a file to upload"));
        }

        try {
            String extractedText = resumeService.uploadResume(userId, file);
            return ResponseEntity.ok(ApiResponse.success("Resume uploaded successfully", extractedText));
        } catch (Exception e) {
            log.error("Error uploading resume: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to upload resume: " + e.getMessage()));
        }
    }

    @GetMapping("/resume/text")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<String>> getResumeText(@CurrentUser Long userId) {
        log.info("Fetching resume text for user: {}", userId);

        try {
            String resumeText = resumeService.getResumeText(userId);
            return ResponseEntity.ok(ApiResponse.success("Resume text fetched successfully", resumeText));
        } catch (Exception e) {
            log.error("Error fetching resume text: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Failed to fetch resume text: " + e.getMessage()));
        }
    }
}
