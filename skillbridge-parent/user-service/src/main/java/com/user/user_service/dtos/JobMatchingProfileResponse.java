package com.user.user_service.dtos;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Set;

/**
 * JobMatchingProfileResponse
 *
 * This DTO is returned by User Service to Job Service
 * and MUST match the fields of com.skillbridge.job.dto.external.UserProfileDto
 * so that deserialization works correctly.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobMatchingProfileResponse {

    // Must match UserProfileDto.id
    private Long id;

    // Must match UserProfileDto.name & email
    private String name;
    private String email;

    // ===== Skills & Experience =====
    private Set<String> skills;              // e.g. ["Java", "Spring Boot", "React"]
    private Integer yearsOfExperience;       // computed from work experiences
    private String experienceLevel;          // "entry", "mid", "senior" (or similar)

    // ===== Job Preferences =====
    private List<String> preferredLocations; // e.g. ["Bengaluru", "Remote"]
    private List<String> preferredJobTypes;  // e.g. ["remote", "hybrid"]
    private String preferredRoles;           // e.g. "Backend Developer, Full Stack Developer"

    private Integer minSalary;               // in your chosen unit (e.g. LPA)
    private Integer maxSalary;

    // ===== Current Position =====
    private String currentRole;
    private String currentCompany;

    // ===== Education Summary =====
    // Must match UserProfileDto.education
    private String education;                // e.g. "MCA, CMRIT"
}
