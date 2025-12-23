package com.skillbridge.job.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * JobMatchResponse DTO - Personalized Job Recommendations
 *
 * Purpose: Enhanced job response with detailed match analysis
 *
 * Frontend Component: JobMatches (Dashboard recommendations)
 *
 * Example:
 * {
 *   job: { ...JobResponse },
 *   matchScore: 92,
 *   matchReason: "Strong match for React and TypeScript skills",
 *   skillAnalysis: {
 *     matchingSkills: ["React", "TypeScript", "CSS"],
 *     missingSkills: ["AWS", "Docker"],
 *     matchPercentage: 75
 *   }
 * }
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class JobMatchResponse {

    private JobResponse job;
    private Integer matchScore; // 0-100
    private String matchReason; // Human-readable explanation
    private SkillAnalysis skillAnalysis;
    private String recommendation; // "Highly recommended", "Good fit", "Consider upskilling"

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SkillAnalysis {
        private List<String> matchingSkills;
        private List<String> missingSkills;
        private Integer matchPercentage; // % of required skills user has
        private Integer gapCount; // Number of skills to learn
    }
}
