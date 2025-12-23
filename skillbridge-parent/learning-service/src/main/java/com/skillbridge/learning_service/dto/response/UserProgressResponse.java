package com.skillbridge.learning_service.dto.response;

import com.skillbridge.learning_service.entity.ProgressStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserProgressResponse {
    private Long resourceId;
    private Long userId;
    private Integer timeSpentMinutes;
    private Integer lastPositionSeconds; // ✅ Farthest playhead position reached
    private Integer durationSeconds; // ✅ Auto-detected duration from player
    private ProgressStatus status;
    private LocalDateTime lastActivityDate;
}
