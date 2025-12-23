package com.skillbridge.job.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * ApplyJobRequest DTO - Job Application Submission
 *
 * Purpose: Accept application data when user applies to a job
 *
 * Usage:
 * - Internal jobs: Create application record in DB
 * - External jobs: Track application intent, return redirect URL
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApplyJobRequest {

    @NotBlank(message = "Job ID is required")
    private String jobId; // "INTERNAL_123" or "LINKEDIN_12345"

    @NotBlank(message = "Job source is required")
    private String source; // "internal", "linkedin", "indeed"

    // ========== Optional: Application Details ==========
    private String coverLetter; // User's cover letter
    private String resumeUrl; // URL to user's resume (if uploaded)
    private String notes; // Additional notes from user

    // ========== Metadata ==========
    private Boolean sendEmail; // Notify user via email (default: true)
}
