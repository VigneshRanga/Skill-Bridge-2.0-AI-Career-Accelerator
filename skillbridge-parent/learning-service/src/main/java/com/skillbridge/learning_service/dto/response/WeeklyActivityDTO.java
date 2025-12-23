package com.skillbridge.learning_service.dto.response;
import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class WeeklyActivityDTO {
    private String day;
    private Double hours;
    private Integer applications;
}
