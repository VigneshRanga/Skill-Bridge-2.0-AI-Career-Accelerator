package com.skillbridge.learning_service.dto.response;
import lombok.*;


@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class SkillComparisonDTO {
    private String name;
    private Integer level; // Required level
    private Boolean hasSkill;
    private Integer yourLevel;
}
