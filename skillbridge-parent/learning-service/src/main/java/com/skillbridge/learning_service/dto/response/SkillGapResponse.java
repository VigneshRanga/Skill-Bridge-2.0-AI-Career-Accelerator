package com.skillbridge.learning_service.dto.response;
import lombok.*;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SkillGapResponse {
    private String targetRole;
    private Integer matchPercentage;
    private List<SkillComparisonDTO> yourSkills;
    private List<SkillComparisonDTO> requiredSkills;
    private List<SkillComparisonDTO> missingSkills;
    private List<PrioritySkillDTO> prioritySkills;
}
