package com.skillbridge.ai_interview_service.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class UserProfileSummary {

    private Long userId;

    // Career targeting
    private String targetRole;           // e.g., "Frontend Developer"
    private String experienceLevel;      // "entry", "mid", "senior"
    private String careerGoals;

    // Skills
    private List<String> skills;

    // Optional context
    private List<String> preferredLocations;
    private List<String> targetCompanies;
    private List<String> preferredIndustries;
}
