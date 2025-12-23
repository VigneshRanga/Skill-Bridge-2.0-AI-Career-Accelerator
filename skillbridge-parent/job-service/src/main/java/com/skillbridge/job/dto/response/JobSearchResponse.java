package com.skillbridge.job.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * JobSearchResponse DTO - Paginated Search Results
 *
 * Purpose: Return search results with pagination metadata
 *
 * Frontend Component: JobSearch (with pagination controls)
 *
 * Example:
 * {
 *   jobs: [...],
 *   totalJobs: 1523,
 *   totalPages: 153,
 *   currentPage: 0,
 *   pageSize: 10,
 *   hasNext: true,
 *   hasPrevious: false
 * }
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobSearchResponse {

    private List<JobResponse> jobs;

    // ========== Pagination Metadata ==========
    private Long totalJobs;
    private Integer totalPages;
    private Integer currentPage;
    private Integer pageSize;
    private Boolean hasNext;
    private Boolean hasPrevious;

    // ========== Search Metadata ==========
    private String query; // Search keywords
    private String location; // Filter location
    private List<String> appliedFilters; // Active filters
}
