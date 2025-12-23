package com.skillbridge.job.service;

import com.skillbridge.job.dto.external.UserProfileDto;
import com.skillbridge.job.dto.response.JobMatchResponse;
import com.skillbridge.job.dto.response.JobResponse;
import com.skillbridge.job.entity.Job;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * JobMatchingService - Calculate personalized job match scores
 *
 * Purpose: Score jobs based on user profile match
 *
 * Algorithm Weights (configurable in application.properties):
 * - Skills Match: 40%
 * - Experience Match: 25%
 * - Location Match: 15%
 * - Salary Match: 10%
 * - Company Match: 10%
 *
 * Returns: 0-100 score + detailed breakdown
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class JobMatchingService {

    @Value("${job.matching.skill-weight:40}")
    private int skillWeight;

    @Value("${job.matching.experience-weight:25}")
    private int experienceWeight;

    @Value("${job.matching.location-weight:15}")
    private int locationWeight;

    @Value("${job.matching.salary-weight:10}")
    private int salaryWeight;

    @Value("${job.matching.company-weight:10}")
    private int companyWeight;

    @Value("${job.matching.min-match-score:70}")
    private int minMatchScore;

    /**
     * Calculate match score for a single job
     */
    public JobMatchResponse calculateMatch(Job job, UserProfileDto userProfile) {
        if (userProfile == null) {
            log.warn("⚠️ User profile is null, returning default score");
            return createDefaultMatch(job);
        }
        log.info("🎯 Calculating match for job {} and userProfile null? {}",
                job.getId(), userProfile == null);

        // Calculate individual component scores
        int skillScore = calculateSkillScore(job, userProfile);
        int expScore = calculateExperienceScore(job, userProfile);
        int locScore = calculateLocationScore(job, userProfile);
        int salScore = calculateSalaryScore(job, userProfile);
        int compScore = calculateCompanyScore(job, userProfile);

        // Weighted total score
        int totalScore = (skillScore * skillWeight / 100) +
                (expScore * experienceWeight / 100) +
                (locScore * locationWeight / 100) +
                (salScore * salaryWeight / 100) +
                (compScore * companyWeight / 100);

        // Skill analysis
        JobMatchResponse.SkillAnalysis skillAnalysis = analyzeSkills(job, userProfile);

        // Generate match reason
        String matchReason = generateMatchReason(totalScore, skillAnalysis);
        String recommendation = generateRecommendation(totalScore, skillAnalysis);
        log.info("➡ Result: job={}, score={}, skillScore={}",
                job.getId(), totalScore, skillScore);
        return JobMatchResponse.builder()
                .job(convertToJobResponse(job, userProfile))
                .matchScore(totalScore)
                .matchReason(matchReason)
                .skillAnalysis(skillAnalysis)
                .recommendation(recommendation)
                .build();
    }

    /**
     * Calculate skill match score (0-100)
     */
    private int calculateSkillScore(Job job, UserProfileDto userProfile) {
        Set<String> requiredSkills = job.getRequiredSkills();
        Set<String> userSkills = userProfile.getSkills();

        if (requiredSkills == null || requiredSkills.isEmpty()) {
            return 70; // Default if job has no skill requirements
        }

        if (userSkills == null || userSkills.isEmpty()) {
            return 30; // Low score if user has no skills listed
        }

        // Normalize to lowercase for comparison
        Set<String> normalizedRequired = requiredSkills.stream()
                .map(String::toLowerCase)
                .collect(Collectors.toSet());

        Set<String> normalizedUser = userSkills.stream()
                .map(String::toLowerCase)
                .collect(Collectors.toSet());

        // Count matches
        long matchCount = normalizedRequired.stream()
                .filter(normalizedUser::contains)
                .count();

        // Calculate percentage
        double percentage = (double) matchCount / normalizedRequired.size() * 100;

        return (int) Math.min(percentage, 100);
    }

    /**
     * Calculate experience level match (0-100)
     */
    private int calculateExperienceScore(Job job, UserProfileDto userProfile) {
        if (job.getExperienceLevel() == null) return 80;

        int userYears = userProfile.getYearsOfExperience() != null
                ? userProfile.getYearsOfExperience() : 0;

        int minYears = job.getExperienceLevel().getMinYears();
        int maxYears = job.getExperienceLevel().getMaxYears();

        if (userYears >= minYears && userYears <= maxYears) {
            return 100; // Perfect match
        } else if (userYears < minYears) {
            int gap = minYears - userYears;
            return Math.max(100 - (gap * 20), 40); // Penalty for under-qualified
        } else {
            int excess = userYears - maxYears;
            return Math.max(100 - (excess * 10), 60); // Smaller penalty for over-qualified
        }
    }

    /**
     * Calculate location match (0-100)
     */
    private int calculateLocationScore(Job job, UserProfileDto userProfile) {
        String jobLocation = job.getLocation() != null ? job.getLocation().toLowerCase() : "";
        List<String> preferredLocations = userProfile.getPreferredLocations();

        if (jobLocation.contains("remote")) {
            return 100; // Remote jobs match everyone
        }

        if (preferredLocations == null || preferredLocations.isEmpty()) {
            return 70; // Default if user has no location preference
        }

        // Check if job location matches any preferred location
        boolean matches = preferredLocations.stream()
                .anyMatch(loc -> jobLocation.contains(loc.toLowerCase()));

        return matches ? 100 : 40;
    }

    /**
     * Calculate salary match (0-100)
     */
    private int calculateSalaryScore(Job job, UserProfileDto userProfile) {
        if (job.getSalaryRange() == null || userProfile.getMinSalary() == null) {
            return 70; // Default if no salary data
        }

        // Parse salary range (e.g., "$120k - $160k")
        int[] salaryRange = parseSalaryRange(job.getSalaryRange());
        if (salaryRange == null) return 70;

        int jobMin = salaryRange[0];
        int jobMax = salaryRange[1];
        int userMin = userProfile.getMinSalary();

        if (jobMax >= userMin) {
            return 100; // Job meets user's minimum
        } else {
            int gap = userMin - jobMax;
            return Math.max(100 - (gap / 1000), 30); // Penalty based on gap
        }
    }

    /**
     * Calculate company match (0-100)
     * Based on company rating and industry
     */
    private int calculateCompanyScore(Job job, UserProfileDto userProfile) {
        Double rating = job.getCompanyRating();
        if (rating == null) return 70;

        // Higher rating = higher score
        return (int) (rating / 5.0 * 100);
    }

    /**
     * Analyze skills: matching vs missing
     */
    private JobMatchResponse.SkillAnalysis analyzeSkills(Job job, UserProfileDto userProfile) {
        Set<String> requiredSkills = job.getRequiredSkills() != null
                ? job.getRequiredSkills() : Collections.emptySet();
        Set<String> userSkills = userProfile.getSkills() != null
                ? userProfile.getSkills() : Collections.emptySet();

        Set<String> normalizedRequired = requiredSkills.stream()
                .map(String::toLowerCase)
                .collect(Collectors.toSet());

        Set<String> normalizedUser = userSkills.stream()
                .map(String::toLowerCase)
                .collect(Collectors.toSet());

        // Find matches
        List<String> matching = normalizedRequired.stream()
                .filter(normalizedUser::contains)
                .collect(Collectors.toList());

        // Find gaps
        List<String> missing = normalizedRequired.stream()
                .filter(skill -> !normalizedUser.contains(skill))
                .collect(Collectors.toList());

        int matchPercentage = requiredSkills.isEmpty() ? 100
                : (int) ((double) matching.size() / requiredSkills.size() * 100);

        return JobMatchResponse.SkillAnalysis.builder()
                .matchingSkills(matching)
                .missingSkills(missing)
                .matchPercentage(matchPercentage)
                .gapCount(missing.size())
                .build();
    }

    /**
     * Generate human-readable match reason
     */
    private String generateMatchReason(int score, JobMatchResponse.SkillAnalysis analysis) {
        if (score >= 90) {
            return "Excellent match! You have most of the required skills.";
        } else if (score >= 75) {
            return String.format("Good match with %d%% skill overlap.", analysis.getMatchPercentage());
        } else if (score >= 60) {
            return String.format("Moderate match. Consider learning %d additional skills.",
                    analysis.getGapCount());
        } else {
            return "Limited match. Significant skill gap exists.";
        }
    }

    /**
     * Generate recommendation text
     */
    private String generateRecommendation(int score, JobMatchResponse.SkillAnalysis analysis) {
        if (score >= 85) {
            return "Highly recommended - Apply now!";
        } else if (score >= 70) {
            return "Good fit - Worth applying";
        } else if (score >= 60) {
            return "Consider upskilling first";
        } else {
            return "Focus on bridging skill gaps";
        }
    }

    /**
     * Create default match when user profile is unavailable
     */
    private JobMatchResponse createDefaultMatch(Job job) {
        return JobMatchResponse.builder()
                .job(convertToJobResponse(job, null))
                .matchScore(70)
                .matchReason("Score based on job details only")
                .recommendation("Complete your profile for personalized recommendations")
                .build();
    }

    /**
     * Convert Job entity to JobResponse DTO
     */
    private JobResponse convertToJobResponse(Job job, UserProfileDto userProfile) {
        JobResponse.JobResponseBuilder builder = JobResponse.builder()
                .id(job.getCompositeId())
                .title(job.getTitle())
                .company(job.getCompany())
                .location(job.getLocation())
                .salary(job.getSalaryRange())
                .type(job.getJobType() != null ? job.getJobType().getDisplayName() : "Full-time")
                .skills(job.getRequiredSkills())
                .posted(job.getPostedTimeAgo())
                .postedDate(job.getPostedDate())
                .source(job.getSource().name().toLowerCase())
                .externalUrl(job.getExternalUrl())
                .isExternal(job.getIsExternal())
                .companyLogo(job.getCompanyLogoUrl() != null ? job.getCompanyLogoUrl() : "🏢")
                .companyDescription(job.getCompanyDescription())
                .companyRating(job.getCompanyRating())
                .description(job.getDescription())
                .experienceLevel(job.getExperienceLevel() != null
                        ? job.getExperienceLevel().getDisplayName() : null)
                .benefits(job.getBenefits());

        // Add skill analysis if user profile available
        if (userProfile != null) {
            JobMatchResponse.SkillAnalysis analysis = analyzeSkills(job, userProfile);
            builder
                    .matchingSkills(analysis.getMatchingSkills())
                    .missingSkills(analysis.getMissingSkills());
        }

        return builder.build();
    }

    /**
     * Parse salary range string (e.g., "$120k - $160k" → [120000, 160000])
     */
    private int[] parseSalaryRange(String salaryStr) {
        try {
            String cleaned = salaryStr.replaceAll("[^0-9-k]", "");
            String[] parts = cleaned.split("-");

            int min = parseSalaryValue(parts[0].trim());
            int max = parts.length > 1 ? parseSalaryValue(parts[1].trim()) : min;

            return new int[]{min, max};
        } catch (Exception e) {
            log.warn("⚠️ Failed to parse salary: {}", salaryStr);
            return null;
        }
    }

    private int parseSalaryValue(String value) {
        if (value.endsWith("k")) {
            return Integer.parseInt(value.replace("k", "")) * 1000;
        }
        return Integer.parseInt(value);
    }
}
