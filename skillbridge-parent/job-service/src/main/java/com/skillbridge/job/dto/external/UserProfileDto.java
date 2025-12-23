package com.skillbridge.job.dto.external;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Set;

/**
 * UserProfileDto - User data from User Service
 *
 * Purpose: Fetch user profile for job matching algorithm
 *
 * Source: GET http://localhost:8081/api/v1.0/profiles/{userId}
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserProfileDto {

    private Long id;
    private String email;
    private String name;

    // ========== Skills & Experience ==========
    private Set<String> skills; // ["React", "TypeScript", "Java"]
    private Integer yearsOfExperience;
    private String experienceLevel; // "Entry", "Mid", "Senior"

    // ========== Job Preferences ==========
    private List<String> preferredLocations; // ["San Francisco", "Remote"]
    private List<String> preferredJobTypes; // ["Full-time", "Remote"]
    private String preferredRoles; // "Frontend Developer, Full Stack Engineer"

    private Integer minSalary;
    private Integer maxSalary;

    // ========== Additional ==========
    private String currentRole;
    private String currentCompany;
    private String education; // "B.Tech Computer Science"
}
