package com.user.user_service.dtos;

import lombok.Data;
import java.time.LocalDate;

@Data
public class EducationResponse {
    private Long id;
    private String degree;
    private String university;
    private String fieldOfStudy;
    private String location;
    private LocalDate startDate;
    private LocalDate endDate;
    private String grade;
    private String description;
    private Boolean currentlyStudying;
}

