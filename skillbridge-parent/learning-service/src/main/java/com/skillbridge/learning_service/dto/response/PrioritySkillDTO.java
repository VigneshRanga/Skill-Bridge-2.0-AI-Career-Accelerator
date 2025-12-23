package com.skillbridge.learning_service.dto.response;
import lombok.*;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class PrioritySkillDTO {
    private String name;
    private String impact;
    private String effort;
    private String priority;
    private List<String> resources;
    private String timeToLearn;
}
