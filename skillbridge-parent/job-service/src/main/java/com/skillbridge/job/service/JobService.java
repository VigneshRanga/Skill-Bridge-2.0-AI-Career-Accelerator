package com.skillbridge.job.service;

import com.skillbridge.job.dto.external.UserProfileDto;
import com.skillbridge.job.dto.response.*;
import com.skillbridge.job.entity.Job;
import com.skillbridge.job.entity.enums.ExperienceLevel;
import com.skillbridge.job.entity.enums.JobSource;
import com.skillbridge.job.entity.enums.JobType;
import com.skillbridge.job.exception.ResourceNotFoundException;
import com.skillbridge.job.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;   // ⬅️ ADDED
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

/**
 * JobService - Core Job Operations Orchestrator
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final JobMatchingService jobMatchingService;
    private final UserServiceClient userServiceClient;
    private final SavedJobService savedJobService;
    private final ApplicationService applicationService;

    // ⬇️ NEW: use the same property you defined in application.properties
    @Value("${job.matching.min-match-score:0}")
    private int minMatchScore;

    /**
     * Search jobs with filters (simplified for frontend GET request)
     */
    public List<JobResponse> searchJobs(
            Long userId,
            String query,
            String location,
            String jobType,
            String experienceLevel,
            Integer minSalary,
            Integer maxSalary,
            List<String> skills,
            int page,
            int size) {

        log.info("🔍 Searching jobs - Query: '{}', Location: '{}'", query, location);

        Pageable pageable = PageRequest.of(page, size, Sort.by("postedDate").descending());

        // Convert string params to enums
        JobType jobTypeEnum = null;
        if (jobType != null && !jobType.isEmpty()) {
            try {
                jobTypeEnum = JobType.valueOf(jobType.toUpperCase());
            } catch (IllegalArgumentException e) {
                log.warn("Invalid job type: {}", jobType);
            }
        }

        ExperienceLevel expLevelEnum = null;
        if (experienceLevel != null && !experienceLevel.isEmpty()) {
            try {
                expLevelEnum = ExperienceLevel.valueOf(experienceLevel.toUpperCase());
            } catch (IllegalArgumentException e) {
                log.warn("Invalid experience level: {}", experienceLevel);
            }
        }

        // Search database
        Page<Job> jobPage = jobRepository.searchJobs(
                query,
                location,
                jobTypeEnum,
                expLevelEnum,
                LocalDateTime.now(),
                pageable
        );

        log.info("✅ Found {} jobs", jobPage.getTotalElements());

        // Get user profile for match scores (handle errors gracefully)
        UserProfileDto userProfile = null;
        try {
            userProfile = userServiceClient.getUserProfile(userId);
        } catch (Exception e) {
            log.warn("⚠️ Failed to fetch user profile: {}", e.getMessage());
        }

        // Final variable for lambda
        final UserProfileDto finalUserProfile = userProfile;

        // Convert to response DTOs
        return jobPage.getContent().stream()
                .map(job -> {
                    JobResponse response = convertToJobResponse(job, userId);

                    // Calculate match score if user profile exists
                    if (finalUserProfile != null && finalUserProfile.getSkills() != null && !finalUserProfile.getSkills().isEmpty()) {
                        try {
                            JobMatchResponse match = jobMatchingService.calculateMatch(job, finalUserProfile);
                            response.setMatchScore(match.getMatchScore());

                            if (match.getSkillAnalysis() != null) {
                                response.setMatchingSkills(new ArrayList<>(match.getSkillAnalysis().getMatchingSkills()));
                                response.setMissingSkills(new ArrayList<>(match.getSkillAnalysis().getMissingSkills()));
                            }
                        } catch (Exception e) {
                            log.warn("Failed to calculate match for job {}: {}", job.getId(), e.getMessage());
                        }
                    }

                    return response;
                })
                .collect(Collectors.toList());
    }

    // ================== REPLACE ONLY THIS METHOD IN JobService ==================
    public List<JobResponse> getJobRecommendations(Long userId, int page, int size) {
        log.info("💡 Getting recommendations for user {} (minMatchScore = {})", userId, minMatchScore);

        // 1️⃣ Get up to 100 recent jobs WITH match scores using the existing search logic
        //    This will internally:
        //    - fetch user profile
        //    - call JobMatchingService.calculateMatch(...)
        //    - fill matchScore, matchingSkills, missingSkills, etc.
        List<JobResponse> allJobsWithScores = searchJobs(
                userId,
                null,        // query
                null,        // location
                null,        // jobType
                null,        // experienceLevel
                null,        // minSalary
                null,        // maxSalary
                null,        // skills
                0,           // page
                100          // size
        );

        log.info("➡ Loaded {} jobs with match scores for recommendations", allJobsWithScores.size());

        if (allJobsWithScores.isEmpty()) {
            log.warn("⚠️ No jobs found for recommendations");
            return Collections.emptyList();
        }

        // 2️⃣ Filter by matchScore using configurable minMatchScore
        List<JobResponse> matches = allJobsWithScores.stream()
                .filter(job -> job.getMatchScore() != null && job.getMatchScore() >= minMatchScore)
                .sorted((a, b) -> b.getMatchScore().compareTo(a.getMatchScore()))
                .skip((long) page * size)
                .limit(size)
                .collect(Collectors.toList());

        log.info("✅ Generated {} recommendations after filtering with minMatchScore={}",
                matches.size(), minMatchScore);

        return matches;
    }


    /**
     * Get personalized job recommendations for dashboard/matches page
     */
//    public List<JobResponse> getJobRecommendations(Long userId, int page, int size) {
//        log.info("💡 Getting recommendations for user {} (minMatchScore = {})", userId, minMatchScore);
//
//        List<Job> jobs = jobRepository.findAll(); // or your custom query
//        log.info("➡ Loaded {} jobs for matching", jobs.size());
//
//        // Get user profile (handle errors gracefully)
//        UserProfileDto userProfile = null;
//        try {
//            userProfile = userServiceClient.getUserProfile(userId);
//        } catch (Exception e) {
//            log.warn("⚠️ Failed to fetch user profile: {}", e.getMessage());
//        }
//
//        if (userProfile == null || userProfile.getSkills() == null || userProfile.getSkills().isEmpty()) {
//            log.warn("⚠️ User profile not found or no skills, returning recent jobs");
//            // Return recent jobs without matching
//            Pageable pageable = PageRequest.of(page, size, Sort.by("postedDate").descending());
//            List<Job> recentJobs = jobRepository.findRecentJobs(
//                    LocalDateTime.now().minusDays(30),
//                    pageable
//            );
//            return recentJobs.stream()
//                    .map(job -> convertToJobResponse(job, userId))
//                    .collect(Collectors.toList());
//        }
//
//        // Get recent active jobs
//        Pageable pageable = PageRequest.of(0, 100, Sort.by("postedDate").descending());
//        List<Job> recentJobs = jobRepository.findRecentJobs(
//                LocalDateTime.now().minusDays(30),
//                pageable
//        );
//
//        // Final variable for lambda
//        final UserProfileDto finalUserProfile = userProfile;
//
//        // Calculate match scores and sort
//        List<JobResponse> matches = recentJobs.stream()
//                .map(job -> {
//                    JobResponse response = convertToJobResponse(job, userId);
//
//                    try {
//                        JobMatchResponse match = jobMatchingService.calculateMatch(job, finalUserProfile);
//                        response.setMatchScore(match.getMatchScore());
//
//                        if (match.getSkillAnalysis() != null) {
//                            response.setMatchingSkills(new ArrayList<>(match.getSkillAnalysis().getMatchingSkills()));
//                            response.setMissingSkills(new ArrayList<>(match.getSkillAnalysis().getMissingSkills()));
//                        }
//                    } catch (Exception e) {
//                        log.warn("Failed to calculate match for job {}: {}", job.getId(), e.getMessage());
//                        // Set default match score
//                        response.setMatchScore(0);
//                    }
//
//                    return response;
//                })
//                // ⬇️ CHANGED: use configurable minMatchScore instead of hardcoded 40
//                .filter(job -> job.getMatchScore() != null && job.getMatchScore() >= minMatchScore)
//                .sorted((a, b) -> b.getMatchScore().compareTo(a.getMatchScore()))
//                .skip((long) page * size)
//                .limit(size)
//                .collect(Collectors.toList());
//
//        log.info("✅ Generated {} recommendations", matches.size());
//        log.info("💡 Getting recommendations for user {}", userId);
//        log.info("➡ Loaded userProfile: {}", userProfile); // toString of UserProfileDto
//
//        return matches;
//    }

    /**
     * Get dashboard data (recommendations + stats)
     */
    public DashboardResponse getDashboardData(Long userId) {
        log.info("📊 Building dashboard for user {}", userId);

        // Get top recommendations (changed from JobMatchResponse to JobResponse)
        List<JobResponse> recommendations = getJobRecommendations(userId, 0, 5);

        // Get application stats
        DashboardResponse.ApplicationStats stats = applicationService.getApplicationStats(userId);

        // Get upcoming interviews
        List<ApplicationResponse> interviews = applicationService.getUpcomingInterviews(userId);

        // Get saved jobs count
        long savedCount = savedJobService.countSavedJobs(userId);

        // Count new jobs this week
        int newJobsCount = jobRepository.findRecentJobs(
                LocalDateTime.now().minusDays(7),
                PageRequest.of(0, 100)
        ).size();

        return DashboardResponse.builder()
                .recommendedJobs(recommendations)
                .applicationStats(stats)
                .savedJobsCount((int) savedCount)
                .newJobsThisWeek(newJobsCount)
                .upcomingInterviews(interviews)
                .build();
    }

    /**
     * Get job by ID (internal or external composite ID)
     */
    public JobResponse getJobById(Long userId, String jobId) {
        log.info("🔍 Fetching job details for ID: {}", jobId);

        Job job;
        if (jobId.startsWith("INTERNAL_")) {
            Long id = Long.parseLong(jobId.replace("INTERNAL_", ""));
            job = jobRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        } else {
            job = jobRepository.findByExternalJobId(jobId)
                    .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        }

        return convertToJobResponse(job, userId);
    }

    // ========== Internal Job CRUD (Admin) ==========

    @Transactional
    public Job createJob(Job job) {
        log.info("➕ Creating new internal job: {}", job.getTitle());
        job.setSource(JobSource.INTERNAL);
        job.setIsExternal(false);
        job.setIsActive(true);
        job.setPostedDate(LocalDateTime.now());
        return jobRepository.save(job);
    }

    @Transactional
    public Job updateJob(Long jobId, Job updatedJob) {
        log.info("✏️ Updating job {}", jobId);
        Job existing = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        // Update fields
        existing.setTitle(updatedJob.getTitle());
        existing.setCompany(updatedJob.getCompany());
        existing.setLocation(updatedJob.getLocation());
        existing.setSalaryRange(updatedJob.getSalaryRange());
        existing.setJobType(updatedJob.getJobType());
        existing.setExperienceLevel(updatedJob.getExperienceLevel());
        existing.setDescription(updatedJob.getDescription());
        existing.setRequiredSkills(updatedJob.getRequiredSkills());
        existing.setBenefits(updatedJob.getBenefits());

        return jobRepository.save(existing);
    }

    @Transactional
    public void deleteJob(Long jobId) {
        log.info("🗑️ Deleting job {}", jobId);
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        job.setIsActive(false);
        jobRepository.save(job);
    }

    // ========== Helper Methods ==========

    /**
     * Convert Job entity to JobResponse DTO with user-specific flags
     */
    public JobResponse convertToJobResponse(Job job, Long userId) {
        JobResponse.JobResponseBuilder builder = JobResponse.builder()
                .id(job.getCompositeId())
                .title(job.getTitle())
                .company(job.getCompany())
                .location(job.getLocation())
                .salary(job.getSalaryRange()) // Frontend expects "salary"
                .type(job.getJobType() != null ? formatJobType(job.getJobType()) : "Full-time")
                .experienceLevel(job.getExperienceLevel() != null
                        ? formatExperienceLevel(job.getExperienceLevel()) : null)
                .description(job.getDescription())
                .skills(job.getRequiredSkills() != null
                        ? new HashSet<>(job.getRequiredSkills()) : new HashSet<>())
                .benefits(job.getBenefits() != null
                        ? new HashSet<>(job.getBenefits()) : new HashSet<>())
                .posted(formatPostedTime(job.getPostedDate()))
                .postedDate(job.getPostedDate())
                .source(job.getSource() != null ? job.getSource().name().toLowerCase() : "internal")
                .externalUrl(job.getExternalUrl())
                .isExternal(job.getIsExternal() != null ? job.getIsExternal() : false)
                .companyLogo(job.getCompanyLogoUrl() != null ? job.getCompanyLogoUrl() : "🏢")
                .companyDescription(job.getCompanyDescription())
                .companyRating(job.getCompanyRating());

        // Add user-specific flags
        if (userId != null) {
            try {
                builder
                        .isSaved(savedJobService.isJobSaved(userId, job.getCompositeId(), job.getSource()))
                        .hasApplied(applicationService.hasApplied(userId, job.getCompositeId(), job.getSource()));
            } catch (Exception e) {
                log.warn("Failed to get user-specific flags: {}", e.getMessage());
                builder.isSaved(false).hasApplied(false);
            }
        }

        return builder.build();
    }

    /**
     * Format JobType enum to frontend-friendly string
     */
    private String formatJobType(JobType jobType) {
        return switch (jobType) {
            case FULL_TIME -> "Full-time";
            case PART_TIME -> "Part-time";
            case CONTRACT -> "Contract";
            case INTERNSHIP -> "Internship";
            default -> "Full-time";
        };
    }

    /**
     * Format ExperienceLevel enum to frontend-friendly string
     */
    private String formatExperienceLevel(ExperienceLevel level) {
        return switch (level) {
            case ENTRY -> "Entry Level";
            case MID -> "Mid Level";
            case SENIOR -> "Senior Level";
            case LEAD -> "Lead";
            default -> "Mid Level";
        };
    }

    /**
     * Format posted date to relative time (e.g., "2 hours ago", "3 days ago")
     */
    private String formatPostedTime(LocalDateTime postedDate) {
        if (postedDate == null) {
            return "Recently posted";
        }

        LocalDateTime now = LocalDateTime.now();
        long hours = ChronoUnit.HOURS.between(postedDate, now);
        long days = ChronoUnit.DAYS.between(postedDate, now);
        long weeks = ChronoUnit.WEEKS.between(postedDate, now);
        long months = ChronoUnit.MONTHS.between(postedDate, now);

        if (hours < 1) {
            return "Just now";
        } else if (hours < 24) {
            return hours == 1 ? "1 hour ago" : hours + " hours ago";
        } else if (days < 7) {
            return days == 1 ? "1 day ago" : days + " days ago";
        } else if (weeks < 4) {
            return weeks == 1 ? "1 week ago" : weeks + " weeks ago";
        } else if (months < 12) {
            return months == 1 ? "1 month ago" : months + " months ago";
        } else {
            return "Over a year ago";
        }
    }
}
