package com.skillbridge.learning_service.dto.response;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ProgressSummaryResponse {
    private Integer coursesCompleted;
    private Double hoursInvested; // ✅ Changed to Double for decimal precision (e.g., 2.5h)
    private Integer skillsGained;
    private Integer currentStreak;
}
