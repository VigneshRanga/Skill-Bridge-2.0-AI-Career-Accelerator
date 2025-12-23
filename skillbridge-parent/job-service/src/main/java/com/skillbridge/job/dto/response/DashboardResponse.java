package com.skillbridge.job.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * DashboardResponse DTO - Dashboard Overview Data
 *
 * Purpose: Provide all data for dashboard in one call
 *
 * Frontend Component: Dashboard (overview page)
 *
 * Example:
 * {
 *   recommendedJobs: [...3-4 top matches...],
 *   applicationStats: {
 *     total: 5,
 *     applied: 2,
 *     underReview: 2,
 *     interviews: 1,
 *     offers: 0
 *   },
 *   savedJobsCount: 8,
 *   upcomingInterviews: [...]
 * }
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardResponse {

    // ========== Job Recommendations ==========
    private List<JobResponse> recommendedJobs; // Top 3-4 matches

    // ========== Application Statistics ==========
    private ApplicationStats applicationStats;

    // ========== Quick Stats ==========
    private Integer savedJobsCount;
    private Integer newJobsThisWeek;

    // ========== Upcoming Events ==========
    private List<ApplicationResponse> upcomingInterviews; // Sorted by date

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ApplicationStats {
        private Integer total;
        private Integer applied;
        private Integer underReview;
        private Integer interviews;
        private Integer offers;
        private Integer rejected;

        // ========== Chart Data (for frontend graphs) ==========
        private Map<String, Integer> statusBreakdown; // For pie chart
    }
}
