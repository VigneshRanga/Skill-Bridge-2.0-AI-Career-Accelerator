package com.user.user_service.dtos;

import jakarta.validation.constraints.Size;
import lombok.Data;
import java.util.ArrayList;
import java.util.List;

@Data
public class BasicInfoRequest {
    @Size(max = 500)
    private String bio;
    private String phone;
    private String location;
    private String githubUrl;
    private String linkedinUrl;
    private String portfolioUrl;

    // New career fields for skill gap analysis and job matching
    private String targetRole;

    @Size(max = 20)
    private String experienceLevel; // "entry", "mid", "senior"

    @Size(max = 1000)
    private String careerGoals;

    private Integer salaryExpectations;

    @Size(max = 20)
    private String workPreferences; // "remote", "hybrid", "onsite", "flexible"

    private List<String> preferredLocations = new ArrayList<>();
    private List<String> targetCompanies = new ArrayList<>();
    private List<String> preferredIndustries = new ArrayList<>();
}