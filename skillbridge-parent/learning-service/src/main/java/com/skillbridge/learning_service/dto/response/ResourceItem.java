package com.skillbridge.learning_service.dto.response;

import com.skillbridge.learning_service.entity.ProgressStatus;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResourceItem {

    private Long resourceId;
    private String title;
    private String url;
    private String thumbnailUrl;
    private Integer durationMinutes;
    private Integer durationSeconds; // ✅ Calculated: durationMinutes * 60

    private String skillName;
    private ProgressStatus status;
    private Double progressPercent;

    // ✅ Progress tracking fields (from UserLearningProgress)
    private Integer lastPositionSeconds; // Farthest playhead position reached
    private Integer timeSpentMinutes; // Total time spent on resource

    private String provider; // YOUTUBE
}
