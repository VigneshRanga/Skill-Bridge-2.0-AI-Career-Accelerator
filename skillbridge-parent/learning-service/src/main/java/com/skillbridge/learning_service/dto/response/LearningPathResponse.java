package com.skillbridge.learning_service.dto.response;

import lombok.*;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LearningPathResponse {

    private String targetRole;

    private Integer matchPercentage;

    private Integer coursesCompleted;
    private Double hoursInvested; // ✅ Changed to Double for decimal precision
    private Integer skillsGained;
    private Integer currentStreak;

    private List<SkillSection> learningPath;
}
