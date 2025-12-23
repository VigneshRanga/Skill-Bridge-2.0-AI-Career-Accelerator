package com.skillbridge.learning_service.dto.response;

import lombok.*;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SkillSection {

    private String skillName;
    private String priority;       // High, Medium, Quick Win
    private String timeToLearn;    // 4–6 weeks, etc.
    private List<ResourceItem> resources;

    private Boolean completed;    // Skill fully completed?
}
