package com.user.user_service.dtos;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
public class ProfileResponse {
    private Long id;
    private Long userId;
    private String bio;
    private String phone;
    private String location;
    private String githubUrl;
    private String linkedinUrl;
    private String portfolioUrl;
    private List<String> skills = new ArrayList<>();
    private List<EducationResponse> education = new ArrayList<>();
    private List<WorkExperienceResponse> workExperiences = new ArrayList<>();
    private List<ProjectResponse> projects = new ArrayList<>();
    private String resumeFilePath;
    private String resumeRawText;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // New career fields
    private String targetRole;
    private String experienceLevel;
    private String careerGoals;
    private Integer salaryExpectations;
    private String workPreferences;
    private List<String> preferredLocations = new ArrayList<>();
    private List<String> targetCompanies = new ArrayList<>();
    private List<String> preferredIndustries = new ArrayList<>();

    // Computed fields for frontend
    private Double profileCompleteness;
    private Boolean readyForSkillGapAnalysis;
}