package com.skillbridge.job.dto.request;

import com.skillbridge.job.entity.enums.ExperienceLevel;
import com.skillbridge.job.entity.enums.JobType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * JobSearchRequest DTO - Search & Filter Parameters
 *
 * Purpose: Accept all filter options from JobSearch component
 *
 * Frontend Filters:
 * - Keywords search
 * - Location (city, state, remote)
 * - Job type (Full-time, Part-time, Contract)
 * - Salary range (min/max)
 * - Experience level (Entry, Mid, Senior)
 * - Skills filter
 * - Pagination (page, size)
 * - Sorting (relevance, date, salary)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobSearchRequest {

    // ========== Search Query ==========
    private String query; // Keyword search (title, company, description)

    // ========== Location Filter ==========
    private String location; // "San Francisco, CA" or "Remote"
    private Boolean remoteOnly; // Filter for remote jobs only

    // ========== Skills Filter ==========
    private List<String> skills; // ["React", "TypeScript", "Node.js"]
    private Boolean matchAllSkills; // AND vs OR logic (default: false = OR)

    // ========== Job Type Filter ==========
    private JobType employmentType; // FULL_TIME, PART_TIME, CONTRACT, etc.

    // ========== Salary Filter ==========
    @Min(0)
    private Integer minSalary;

    @Min(0)
    private Integer maxSalary;

    // ========== Experience Filter ==========
    private ExperienceLevel experienceLevel;

    // ========== Company Filter ==========
    private List<String> companies; // Filter by specific companies

    @Min(0)
    @Max(5)
    private Double minCompanyRating; // Filter by company rating

    // ========== Date Filter ==========
    private Integer postedWithinDays; // Jobs posted in last N days (e.g., 7, 30)

    // ========== Pagination ==========
    @Builder.Default
    @Min(0)
    private Integer page = 0;

    @Builder.Default
    @Min(1)
    @Max(100)
    private Integer size = 10;

    // ========== Sorting ==========
    @Builder.Default
    private String sortBy = "relevance"; // "relevance", "date", "salary", "company"

    @Builder.Default
    private String sortOrder = "desc"; // "asc" or "desc"
}
