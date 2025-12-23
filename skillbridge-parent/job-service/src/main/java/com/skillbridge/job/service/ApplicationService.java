package com.skillbridge.job.service;

import com.skillbridge.job.dto.request.ApplyJobRequest;
import com.skillbridge.job.dto.response.ApplicationResponse;
import com.skillbridge.job.dto.response.DashboardResponse;
import com.skillbridge.job.entity.Application;
import com.skillbridge.job.entity.Job;
import com.skillbridge.job.entity.enums.ApplicationStatus;
import com.skillbridge.job.entity.enums.JobSource;
import com.skillbridge.job.exception.ResourceNotFoundException;
import com.skillbridge.job.repository.ApplicationRepository;
import com.skillbridge.job.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * ApplicationService - Job Application Management
 *
 * Purpose: Track user applications and status updates
 *
 * Features:
 * - Apply to jobs (internal/external)
 * - Update application status
 * - Get application history
 * - Track interviews
 * - Dashboard statistics
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;

    /**
     * Apply to a job
     */
    @Transactional
    public ApplicationResponse applyToJob(Long userId, ApplyJobRequest request) {
        log.info("📨 User {} applying to job {} from {}", userId, request.getJobId(), request.getSource());

        JobSource source = JobSource.valueOf(request.getSource().toUpperCase());

        // Check if already applied
        if (applicationRepository.existsByUserIdAndJobIdentifierAndSource(userId, request.getJobId(), source)) {
            throw new IllegalStateException("You have already applied to this job");
        }

        // Get job details
        Job job = getJobDetails(request.getJobId(), source);
        if (job == null) {
            throw new ResourceNotFoundException("Job not found");
        }

        // Create application record
        Application application = Application.builder()
                .userId(userId)
                .jobIdentifier(request.getJobId())
                .source(source)
                .jobTitle(job.getTitle())
                .company(job.getCompany())
                .location(job.getLocation())
                .jobType(job.getJobType())
                .salaryRange(job.getSalaryRange())
                .status(ApplicationStatus.APPLIED)
                .notes(request.getNotes())
                .build();

        Application saved = applicationRepository.save(application);
        log.info("✅ Application created with ID: {}", saved.getId());

        return convertToApplicationResponse(saved);
    }

    /**
     * Update application status
     */
    @Transactional
    public ApplicationResponse updateApplicationStatus(Long userId, Long applicationId,
                                                       ApplicationStatus newStatus, String notes) {
        log.info("🔄 Updating application {} status to {}", applicationId, newStatus);

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        // Verify ownership
        if (!application.getUserId().equals(userId)) {
            throw new IllegalStateException("Unauthorized access to application");
        }

        application.setStatus(newStatus);
        if (notes != null) {
            application.setNotes(notes);
        }

        Application updated = applicationRepository.save(application);
        log.info("✅ Application status updated successfully");

        return convertToApplicationResponse(updated);
    }

    /**
     * Schedule interview
     */
    @Transactional
    public ApplicationResponse scheduleInterview(Long userId, Long applicationId, LocalDateTime interviewDate) {
        log.info("📅 Scheduling interview for application {}", applicationId);

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getUserId().equals(userId)) {
            throw new IllegalStateException("Unauthorized");
        }

        application.setStatus(ApplicationStatus.INTERVIEW);
        application.setInterviewDate(interviewDate);

        Application updated = applicationRepository.save(application);
        log.info("✅ Interview scheduled for {}", interviewDate);

        return convertToApplicationResponse(updated);
    }

    /**
     * Get user's application history
     */
    public List<ApplicationResponse> getUserApplications(Long userId, int page, int size) {
        log.info("📋 Fetching applications for user {} (page: {}, size: {})", userId, page, size);

        Pageable pageable = PageRequest.of(page, size);
        Page<Application> applications = applicationRepository.findByUserIdOrderByAppliedDateDesc(userId, pageable);

        return applications.stream()
                .map(this::convertToApplicationResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get applications by status
     */
    public List<ApplicationResponse> getApplicationsByStatus(Long userId, ApplicationStatus status) {
        log.info("📋 Fetching {} applications for user {}", status, userId);

        List<Application> applications = applicationRepository.findByUserIdAndStatus(userId, status);

        return applications.stream()
                .map(this::convertToApplicationResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get upcoming interviews
     */
    public List<ApplicationResponse> getUpcomingInterviews(Long userId) {
        log.info("📅 Fetching upcoming interviews for user {}", userId);

        List<Application> interviews = applicationRepository
                .findUpcomingInterviews(userId, LocalDateTime.now());

        return interviews.stream()
                .map(this::convertToApplicationResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get application statistics for dashboard
     */
    public DashboardResponse.ApplicationStats getApplicationStats(Long userId) {
        log.info("📊 Fetching application stats for user {}", userId);

        long total = applicationRepository.countByUserId(userId);
        long applied = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.APPLIED);
        long underReview = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.UNDER_REVIEW);
        long interviews = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.INTERVIEW);
        long offers = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.OFFER);
        long rejected = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.REJECTED);

        // Build status breakdown map
        Map<String, Integer> statusBreakdown = new HashMap<>();
        statusBreakdown.put("Applied", (int) applied);
        statusBreakdown.put("Under Review", (int) underReview);
        statusBreakdown.put("Interview", (int) interviews);
        statusBreakdown.put("Offer", (int) offers);
        statusBreakdown.put("Rejected", (int) rejected);

        return DashboardResponse.ApplicationStats.builder()
                .total((int) total)
                .applied((int) applied)
                .underReview((int) underReview)
                .interviews((int) interviews)
                .offers((int) offers)
                .rejected((int) rejected)
                .statusBreakdown(statusBreakdown)
                .build();
    }

    /**
     * Check if user has applied to a job
     */
    public boolean hasApplied(Long userId, String jobIdentifier, JobSource source) {
        return applicationRepository.existsByUserIdAndJobIdentifierAndSource(userId, jobIdentifier, source);
    }

    // ========== Helper Methods ==========

//    private Job getJobDetails(String jobIdentifier, JobSource source) {
//        try {
//            if (source == JobSource.INTERNAL) {
//                Long jobId = Long.parseLong(jobIdentifier);
//                return jobRepository.findById(jobId).orElse(null);
//            } else {
//                return jobRepository.findByExternalJobId(jobIdentifier).orElse(null);
//            }
//        } catch (Exception e) {
//            log.error("❌ Failed to get job details: {}", e.getMessage());
//            return null;
//        }
//    }
private Job getJobDetails(String jobIdentifier, JobSource source) {
    try {
        if (source == JobSource.INTERNAL) {
            String numericId = jobIdentifier.startsWith("INTERNAL_")
                    ? jobIdentifier.replace("INTERNAL_", "")
                    : jobIdentifier;
            Long jobId = Long.parseLong(numericId);
            return jobRepository.findById(jobId).orElse(null);
        } else {
            return jobRepository.findByExternalJobId(jobIdentifier).orElse(null);
        }
    } catch (Exception e) {
        log.error("❌ Failed to get job: {}", e.getMessage());
        return null;
    }
}


    private ApplicationResponse convertToApplicationResponse(Application application) {
        DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("MMM dd, yyyy");
        DateTimeFormatter dateTimeFormatter = DateTimeFormatter.ofPattern("MMM dd, yyyy 'at' hh:mm a");

        return ApplicationResponse.builder()
                .id(application.getId())
                .jobTitle(application.getJobTitle())
                .company(application.getCompany())
                .location(application.getLocation())
                .jobType(application.getJobType() != null ? application.getJobType().getDisplayName() : null)
                .salary(application.getSalaryRange())
                .status(application.getStatus().getDisplayName())
                .statusIcon(application.getStatus().getIcon())
                .appliedDate(application.getAppliedDate())
                .appliedDateFormatted(application.getAppliedDate().format(dateFormatter))
                .lastUpdate(application.getLastUpdateTimeAgo())
                .interviewDate(application.getInterviewDate())
                .interviewDateFormatted(application.getInterviewDate() != null
                        ? application.getInterviewDate().format(dateTimeFormatter) : null)
                .notes(application.getNotes())
                .jobSource(application.getSource().name().toLowerCase())
                .build();
    }
}
