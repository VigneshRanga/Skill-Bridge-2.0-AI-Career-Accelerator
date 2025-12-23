package com.skillbridge.job.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

/**
 * JobResponse DTO - Frontend Job Card Format
 *
 * Purpose: Match exact format expected by React JobCard component
 *
 * Frontend Components Using This:
 * - JobSearch (job listings grid)
 * - JobMatches (recommended jobs)
 * - SavedJobs (bookmarked jobs)
 * - Dashboard (recent jobs widget)
 *
 * Example Frontend Usage:
 * {
 *   id: "LINKEDIN_12345",
 *   title: "Senior Frontend Developer",
 *   company: "TechCorp Inc.",
 *   location: "San Francisco, CA",
 *   salary: "$120,000 - $160,000",
 *   matchScore: 92,
 *   type: "Full-time",
 *   skills: ["React", "TypeScript", "Node.js"],
 *   posted: "2 days ago",
 *   source: "linkedin",
 *   externalUrl: "https://linkedin.com/jobs/view/12345",
 *   isExternal: true,
 *   companyLogo: "🏢"
 * }
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class JobResponse {

    // ========== Core Job Info ==========
    private String id; // Composite ID: "INTERNAL_123" or "LINKEDIN_12345"
    private String title;
    private String company;
    private String location;
    private String salary; // Frontend expects "salary" not "salaryRange"
    private String type; // "Full-time", "Part-time", etc.

    // ========== Match Score (for JobMatches component) ==========
    private Integer matchScore; // 0-100 percentage

    // ========== Skills ==========
    private Set<String> skills; // Required skills for the job
    private List<String> matchingSkills; // User's skills that match
    private List<String> missingSkills; // Skills user needs to learn

    // ========== Timing ==========
    private String posted; // "2 hours ago", "3 days ago"
    private LocalDateTime postedDate; // Actual date for sorting

    // ========== External Job Metadata ==========
    private String source; // "linkedin", "indeed", "glassdoor", "internal"
    private String externalUrl; // Apply link for external jobs
    private Boolean isExternal;

    // ========== Company Details ==========
    private String companyLogo; // URL or emoji
    private String companyDescription;
    private Double companyRating; // 0.0 - 5.0

    // ========== Additional Details ==========
    private String description;
    private String experienceLevel; // "Entry Level", "Mid Level", etc.
    private Set<String> benefits; // ["Health Insurance", "Remote Work", "401k"]

    // ========== User Actions ==========
    private Boolean isSaved; // Has user saved this job?
    private Boolean hasApplied; // Has user applied to this job?

    // ========== Match Breakdown (for skill gap analysis) ==========
    private SkillMatchBreakdown skillBreakdown;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SkillMatchBreakdown {
        private Integer skillScore; // Out of 40
        private Integer experienceScore; // Out of 25
        private Integer locationScore; // Out of 15
        private Integer salaryScore; // Out of 10
        private Integer companyScore; // Out of 10
    }
}
