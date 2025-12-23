package com.skillbridge.job.controller;

import com.skillbridge.job.dto.request.ApplyJobRequest;
import com.skillbridge.job.dto.request.JobSearchRequest;
import com.skillbridge.job.dto.request.SaveJobRequest;
import com.skillbridge.job.dto.response.*;
import com.skillbridge.job.entity.Application;
import com.skillbridge.job.entity.Job;
import com.skillbridge.job.entity.SavedJob;
import com.skillbridge.job.entity.enums.ApplicationStatus;
import com.skillbridge.job.entity.enums.JobSource;
import com.skillbridge.job.service.ApplicationService;
import com.skillbridge.job.service.JobService;
import com.skillbridge.job.service.SavedJobService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * JobController - REST API Endpoints
 *
 * Base Path: /api/v1.0/jobs
 *
 * Endpoints:
 * ✅ GET    /search              - Search jobs with filters
 * ✅ GET    /matches             - Get personalized job recommendations
 * ✅ GET    /{jobId}             - Get job details
 * ✅ GET    /dashboard           - Get dashboard data
 *
 * ✅ POST   /save                - Save/bookmark a job
 * ✅ DELETE /saved/{jobId}       - Unsave a job
 * ✅ GET    /saved               - Get user's saved jobs
 *
 * ✅ POST   /apply               - Apply to a job
 * ✅ GET    /applications        - Get user's applications
 * ✅ PUT    /applications/{id}/withdraw - Withdraw application
 *
 * Admin:
 * ✅ POST   /                    - Create internal job (admin)
 * ✅ PUT    /{id}                - Update internal job (admin)
 * ✅ DELETE /{id}                - Delete internal job (admin)
 */
@Slf4j
@RestController
@RequestMapping("/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;
    private final SavedJobService savedJobService;
    private final ApplicationService applicationService;

    // ========== Job Search & Discovery ==========

    /**
     * Search jobs with filters (GET for frontend compatibility)
     * GET /jobs/search?query=developer&location=bangalore&page=0&size=20
     *
     * Frontend: JobSearch component
     */
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<JobResponse>>> searchJobs(
            Authentication authentication,
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String jobType,
            @RequestParam(required = false) String experienceLevel,
            @RequestParam(required = false) Integer minSalary,
            @RequestParam(required = false) Integer maxSalary,
            @RequestParam(required = false) String skills,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Long userId = getUserIdFromAuth(authentication);
        log.info("🔍 GET /jobs/search - User: {}, Query: {}, Location: {}, Page: {}",
                userId, query, location, page);

        try {
            // Parse skills from comma-separated string
            List<String> skillsList = null;
            if (skills != null && !skills.isEmpty()) {
                skillsList = List.of(skills.split(","));
            }

            // Call service to search jobs
            List<JobResponse> jobs = jobService.searchJobs(
                    userId,
                    query,
                    location,
                    jobType,
                    experienceLevel,
                    minSalary,
                    maxSalary,
                    skillsList,
                    page,
                    size
            );

            log.info("✅ Found {} jobs", jobs.size());

            return ResponseEntity.ok(ApiResponse.success(
                    jobs,
                    String.format("Found %d jobs", jobs.size())
            ));

        } catch (Exception e) {
            log.error("❌ Error searching jobs: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to search jobs: " + e.getMessage()));
        }
    }

    /**
     * Get personalized job recommendations
     * GET /jobs/matches?page=0&size=10
     *
     * Frontend: JobMatches component, Dashboard
     */
    @GetMapping("/matches")
    public ResponseEntity<ApiResponse<List<JobResponse>>> getJobMatches(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Long userId = getUserIdFromAuth(authentication);
        log.info("📡 GET /jobs/matches - User: {}, Page: {}, Size: {}", userId, page, size);

        List<JobResponse> matches = jobService.getJobRecommendations(userId, page, size);

        return ResponseEntity.ok(ApiResponse.success(
                matches,
                String.format("Found %d job recommendations", matches.size())
        ));
    }

    /**
     * Get job details by ID
     * GET /jobs/{jobId}
     *
     * Frontend: Job detail page
     */
    @GetMapping("/{jobId}")
    public ResponseEntity<ApiResponse<JobResponse>> getJobById(
            Authentication authentication,
            @PathVariable String jobId) {

        Long userId = getUserIdFromAuth(authentication);
        log.info("📡 GET /jobs/{} - User: {}", jobId, userId);

        JobResponse job = jobService.getJobById(userId, jobId);

        return ResponseEntity.ok(ApiResponse.success(job));
    }

    /**
     * Get dashboard data (recommendations + stats)
     * GET /jobs/dashboard
     *
     * Frontend: Dashboard component
     */
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardResponse>> getDashboard(
            Authentication authentication) {

        Long userId = getUserIdFromAuth(authentication);
        log.info("📡 GET /jobs/dashboard - User: {}", userId);

        DashboardResponse dashboard = jobService.getDashboardData(userId);

        return ResponseEntity.ok(ApiResponse.success(dashboard));
    }

    // ========== Saved Jobs (Bookmarks) ==========

    /**
     * Save/bookmark a job
     * POST /jobs/save
     *
     * Frontend: Job card "Save" button
     */
    @PostMapping("/save")
    public ResponseEntity<ApiResponse<SavedJob>> saveJob(
            Authentication authentication,
            @Valid @RequestBody SaveJobRequest request) {

        Long userId = getUserIdFromAuth(authentication);
        log.info("📡 POST /jobs/save - User: {}, Job: {}", userId, request.getJobId());

        JobSource source = JobSource.valueOf(request.getSource().toUpperCase());
        SavedJob savedJob = savedJobService.saveJob(userId, request.getJobId(), source);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(savedJob, "Job saved successfully"));
    }

    /**
     * Unsave a job
     * DELETE /jobs/saved/{jobId}?source=internal
     *
     * Frontend: Job card "Unsave" button
     */
    @DeleteMapping("/saved/{jobId}")
    public ResponseEntity<ApiResponse<Void>> unsaveJob(
            Authentication authentication,
            @PathVariable String jobId,
            @RequestParam String source) {

        Long userId = getUserIdFromAuth(authentication);
        log.info("📡 DELETE /jobs/saved/{} - User: {}, Source: {}", jobId, userId, source);

        JobSource jobSource = JobSource.valueOf(source.toUpperCase());
        savedJobService.unsaveJob(userId, jobId, jobSource);

        return ResponseEntity.ok(ApiResponse.success(null, "Job unsaved successfully"));
    }

    /**
     * Get user's saved jobs
     * GET /jobs/saved?page=0&size=10
     *
     * Frontend: SavedJobs component
     */
    @GetMapping("/saved")
    public ResponseEntity<ApiResponse<List<JobResponse>>> getSavedJobs(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Long userId = getUserIdFromAuth(authentication);
        log.info("📡 GET /jobs/saved - User: {}, Page: {}", userId, page);

        List<JobResponse> savedJobs = savedJobService.getSavedJobs(userId, page, size);

        return ResponseEntity.ok(ApiResponse.success(
                savedJobs,
                String.format("Found %d saved jobs", savedJobs.size())
        ));
    }

    // ========== Job Applications ==========

    /**
     * Apply to a job
     * POST /jobs/apply
     *
     * Frontend: Job detail "Apply" button
     */
    @PostMapping("/apply")
    public ResponseEntity<ApiResponse<ApplicationResponse>> applyToJob(
            Authentication authentication,
            @Valid @RequestBody ApplyJobRequest request) {

        Long userId = getUserIdFromAuth(authentication);
        log.info("📡 POST /jobs/apply - User: {}, Job: {}", userId, request.getJobId());

        ApplicationResponse application = applicationService.applyToJob(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(application, "Application submitted successfully"));
    }

    /**
     * Get user's applications
     * GET /jobs/applications?page=0&size=50&status=APPLIED
     *
     * Frontend: Applications component
     */
    @GetMapping("/applications")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getUserApplications(
            Authentication authentication,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(required = false) String status) {

        Long userId = getUserIdFromAuth(authentication);
        log.info("📡 GET /jobs/applications - User: {}, Page: {}, Status: {}", userId, page, status);

        List<ApplicationResponse> applications;
        if (status != null) {
            ApplicationStatus appStatus = ApplicationStatus.valueOf(status.toUpperCase());
            applications = applicationService.getApplicationsByStatus(userId, appStatus);
        } else {
            applications = applicationService.getUserApplications(userId, page, size);
        }

        return ResponseEntity.ok(ApiResponse.success(
                applications,
                String.format("Found %d applications", applications.size())
        ));
    }

    /**
     * Withdraw application
     * PUT /jobs/applications/{applicationId}/withdraw
     *
     * Frontend: Application status dropdown
     */
    @PutMapping("/applications/{applicationId}/withdraw")
    public ResponseEntity<ApiResponse<ApplicationResponse>> withdrawApplication(
            Authentication authentication,
            @PathVariable Long applicationId) {

        Long userId = getUserIdFromAuth(authentication);
        log.info("📡 PUT /jobs/applications/{}/withdraw - User: {}", applicationId, userId);

        ApplicationResponse updated = applicationService.updateApplicationStatus(
                userId, applicationId, ApplicationStatus.WITHDRAWN, "Withdrawn by user"
        );

        return ResponseEntity.ok(ApiResponse.success(updated, "Application withdrawn successfully"));
    }

    // ========== Admin Endpoints (Internal Job Management) ==========

    /**
     * Create internal job (admin only)
     * POST /jobs
     */
    @PostMapping
    public ResponseEntity<ApiResponse<Job>> createJob(
            @Valid @RequestBody Job job) {

        log.info("📡 POST /jobs - Creating internal job: {}", job.getTitle());

        Job created = jobService.createJob(job);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(created, "Job created successfully"));
    }

    /**
     * Update internal job (admin only)
     * PUT /jobs/{jobId}
     */
    @PutMapping("/{jobId}")
    public ResponseEntity<ApiResponse<Job>> updateJob(
            @PathVariable Long jobId,
            @Valid @RequestBody Job job) {

        log.info("📡 PUT /jobs/{} - Updating job", jobId);

        Job updated = jobService.updateJob(jobId, job);

        return ResponseEntity.ok(ApiResponse.success(updated, "Job updated successfully"));
    }

    /**
     * Delete internal job (admin only)
     * DELETE /jobs/{jobId}
     */
    @DeleteMapping("/{jobId}")
    public ResponseEntity<ApiResponse<Void>> deleteJob(@PathVariable Long jobId) {
        log.info("📡 DELETE /jobs/{}", jobId);

        jobService.deleteJob(jobId);

        return ResponseEntity.ok(ApiResponse.success(null, "Job deleted successfully"));
    }

    // ========== Helper Methods ==========

    /**
     * Extract userId from JWT authentication
     */
    private Long getUserIdFromAuth(Authentication authentication) {
        if (authentication == null || authentication.getPrincipal() == null) {
            throw new IllegalStateException("User not authenticated");
        }
        return (Long) authentication.getPrincipal();
    }
}
