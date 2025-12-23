package com.skillbridge.job.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * SaveJobRequest DTO - Bookmark/Save Job
 *
 * Purpose: Save a job for later (both internal and external)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SaveJobRequest {

    @NotBlank(message = "Job ID is required")
    private String jobId; // "INTERNAL_123" or "LINKEDIN_12345"

    @NotBlank(message = "Job source is required")
    private String source; // "internal", "linkedin", "indeed"
}
