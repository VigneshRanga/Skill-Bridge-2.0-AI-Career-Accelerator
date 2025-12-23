package com.skillbridge.learning_service.dto.request;

import com.skillbridge.learning_service.entity.ProgressStatus;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrackProgressRequest {
    private Long resourceId;
    private Integer timeSpentMinutes;
    private Integer lastPositionSeconds; // Optional: farthest playhead position
    private Integer durationSeconds; // ✅ Actual duration from video player
    private ProgressStatus status;
}
