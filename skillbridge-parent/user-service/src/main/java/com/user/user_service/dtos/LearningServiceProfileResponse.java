package com.user.user_service.dtos;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Simplified profile response specifically for learning service
 * Contains only the fields needed for skill gap analysis
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LearningServiceProfileResponse {
    private String targetRole;
    private List<String> skills;
    private String experienceLevel;
    private Boolean readyForSkillGapAnalysis;
}