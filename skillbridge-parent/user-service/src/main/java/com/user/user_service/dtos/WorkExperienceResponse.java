package com.user.user_service.dtos;

import lombok.Data;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
public class WorkExperienceResponse {
    private Long id;
    private String company;
    private String role;
    private String location;
    private String employmentType;
    private LocalDate startDate;
    private LocalDate endDate;
    private String description;
    private Boolean currentlyWorking;
    private List<String> skillsUsed = new ArrayList<>();
}

