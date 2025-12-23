package com.user.user_service.controllers;

import com.user.user_service.config.CurrentUser;
import com.user.user_service.dtos.*;
import com.user.user_service.dtos.JobMatchingProfileResponse;
import com.user.user_service.entities.*;
import com.user.user_service.services.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/profiles")
@RequiredArgsConstructor
@Slf4j
public class ProfileController {

    private final ProfileService profileService;

    // ===================== PUBLIC / FRONTEND ENDPOINTS (UNCHANGED) =====================

    // Get complete profile
    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<ProfileResponse>> getCurrentUserProfile(@CurrentUser Long userId) {
        log.info("Fetching complete profile for user: {}", userId);

        Optional<StudentProfile> profile = profileService.getProfileByUserId(userId);

        if (profile.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.success(
                    "Profile not found. Please create one.",
                    null
            ));
        }

        ProfileResponse response = convertToProfileResponse(profile.get());
        return ResponseEntity.ok(ApiResponse.success("Profile fetched successfully", response));
    }

    // Update basic profile info (now includes career fields)
    @PutMapping("/basic-info")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<ProfileResponse>> updateBasicInfo(
            @Valid @RequestBody BasicInfoRequest request,
            @CurrentUser Long userId) {

        log.info("Updating basic info for user: {}", userId);

        StudentProfile updatedProfile = profileService.updateBasicInfo(userId, request);
        ProfileResponse response = convertToProfileResponse(updatedProfile);

        return ResponseEntity.ok(ApiResponse.success("Basic info updated successfully", response));
    }

    // NEW: Get profile completeness
    @GetMapping("/me/completeness")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Double>> getProfileCompleteness(@CurrentUser Long userId) {
        log.info("Calculating profile completeness for user: {}", userId);

        Double completeness = profileService.calculateProfileCompleteness(userId);
        return ResponseEntity.ok(ApiResponse.success("Profile completeness calculated", completeness));
    }

    // NEW: Check if ready for skill gap analysis
    @GetMapping("/me/ready-for-analysis")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Boolean>> isReadyForSkillGapAnalysis(@CurrentUser Long userId) {
        log.info("Checking if profile is ready for skill gap analysis for user: {}", userId);

        Boolean isReady = profileService.isReadyForSkillGapAnalysis(userId);
        return ResponseEntity.ok(ApiResponse.success("Skill gap analysis readiness checked", isReady));
    }

    // ===================== Education Endpoints (UNCHANGED) =====================

    @GetMapping("/me/education")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<EducationResponse>>> getEducations(@CurrentUser Long userId) {
        log.info("Fetching education for user: {}", userId);

        List<Education> educations = profileService.getEducations(userId);
        List<EducationResponse> response = educations.stream()
                .map(this::convertToEducationResponse)
                .toList();

        return ResponseEntity.ok(ApiResponse.success("Education fetched successfully", response));
    }

    @PostMapping("/education")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<EducationResponse>> addEducation(
            @Valid @RequestBody EducationRequest request,
            @CurrentUser Long userId) {

        log.info("Adding education for user: {}", userId);

        Education education = profileService.addEducation(userId, request);
        EducationResponse response = convertToEducationResponse(education);

        return ResponseEntity.ok(ApiResponse.success("Education added successfully", response));
    }

    @PutMapping("/education/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<EducationResponse>> updateEducation(
            @PathVariable Long id,
            @Valid @RequestBody EducationRequest request,
            @CurrentUser Long userId) {

        log.info("Updating education {} for user: {}", id, userId);

        Education education = profileService.updateEducation(userId, id, request);
        EducationResponse response = convertToEducationResponse(education);

        return ResponseEntity.ok(ApiResponse.success("Education updated successfully", response));
    }

    @DeleteMapping("/education/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Void>> deleteEducation(
            @PathVariable Long id,
            @CurrentUser Long userId) {

        log.info("Deleting education {} for user: {}", id, userId);

        profileService.deleteEducation(userId, id);

        return ResponseEntity.ok(ApiResponse.success("Education deleted successfully", null));
    }

    // ===================== Work Experience Endpoints (UNCHANGED) =====================

    @GetMapping("/me/experience")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<WorkExperienceResponse>>> getWorkExperiences(@CurrentUser Long userId) {
        log.info("Fetching work experience for user: {}", userId);

        List<WorkExperience> experiences = profileService.getWorkExperiences(userId);
        List<WorkExperienceResponse> response = experiences.stream()
                .map(this::convertToWorkExperienceResponse)
                .toList();

        return ResponseEntity.ok(ApiResponse.success("Work experience fetched successfully", response));
    }

    @PostMapping("/experience")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<WorkExperienceResponse>> addWorkExperience(
            @Valid @RequestBody WorkExperienceRequest request,
            @CurrentUser Long userId) {

        log.info("Adding work experience for user: {}", userId);

        WorkExperience experience = profileService.addWorkExperience(userId, request);
        WorkExperienceResponse response = convertToWorkExperienceResponse(experience);

        return ResponseEntity.ok(ApiResponse.success("Work experience added successfully", response));
    }

    @PutMapping("/experience/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<WorkExperienceResponse>> updateWorkExperience(
            @PathVariable Long id,
            @Valid @RequestBody WorkExperienceRequest request,
            @CurrentUser Long userId) {

        log.info("Updating work experience {} for user: {}", id, userId);

        WorkExperience experience = profileService.updateWorkExperience(userId, id, request);
        WorkExperienceResponse response = convertToWorkExperienceResponse(experience);

        return ResponseEntity.ok(ApiResponse.success("Work experience updated successfully", response));
    }

    @DeleteMapping("/experience/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Void>> deleteWorkExperience(
            @PathVariable Long id,
            @CurrentUser Long userId) {

        log.info("Deleting work experience {} for user: {}", id, userId);

        profileService.deleteWorkExperience(userId, id);

        return ResponseEntity.ok(ApiResponse.success("Work experience deleted successfully", null));
    }

    // ===================== Project Endpoints (UNCHANGED) =====================

    @GetMapping("/me/projects")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<ProjectResponse>>> getProjects(@CurrentUser Long userId) {
        log.info("Fetching projects for user: {}", userId);

        List<Project> projects = profileService.getProjects(userId);
        List<ProjectResponse> response = projects.stream()
                .map(this::convertToProjectResponse)
                .toList();

        return ResponseEntity.ok(ApiResponse.success("Projects fetched successfully", response));
    }

    @PostMapping("/projects")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<ProjectResponse>> addProject(
            @Valid @RequestBody ProjectRequest request,
            @CurrentUser Long userId) {

        log.info("Adding project for user: {}", userId);

        Project project = profileService.addProject(userId, request);
        ProjectResponse response = convertToProjectResponse(project);

        return ResponseEntity.ok(ApiResponse.success("Project added successfully", response));
    }

    @PutMapping("/projects/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<ProjectResponse>> updateProject(
            @PathVariable Long id,
            @Valid @RequestBody ProjectRequest request,
            @CurrentUser Long userId) {

        log.info("Updating project {} for user: {}", id, userId);

        Project project = profileService.updateProject(userId, id, request);
        ProjectResponse response = convertToProjectResponse(project);

        return ResponseEntity.ok(ApiResponse.success("Project updated successfully", response));
    }

    @DeleteMapping("/projects/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Void>> deleteProject(
            @PathVariable Long id,
            @CurrentUser Long userId) {

        log.info("Deleting project {} for user: {}", id, userId);

        profileService.deleteProject(userId, id);

        return ResponseEntity.ok(ApiResponse.success("Project deleted successfully", null));
    }

    // ===================== Skills Endpoints (UNCHANGED) =====================

    @GetMapping("/me/skills")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<String>>> getSkills(@CurrentUser Long userId) {
        log.info("Fetching skills for user: {}", userId);

        List<String> skills = profileService.getSkills(userId);

        return ResponseEntity.ok(ApiResponse.success("Skills fetched successfully", skills));
    }

    @PostMapping("/skills")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<String>>> addSkills(
            @Valid @RequestBody SkillsRequest request,
            @CurrentUser Long userId) {

        log.info("Adding skills for user: {}", userId);

        List<String> updatedSkills = profileService.addSkills(userId, request.getSkills());

        return ResponseEntity.ok(ApiResponse.success("Skills added successfully", updatedSkills));
    }

    @DeleteMapping("/skills")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<String>>> removeSkills(
            @Valid @RequestBody SkillsRequest request,
            @CurrentUser Long userId) {

        log.info("Removing skills for user: {}", userId);

        List<String> updatedSkills = profileService.removeSkills(userId, request.getSkills());

        return ResponseEntity.ok(ApiResponse.success("Skills removed successfully", updatedSkills));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<ProfileResponse>> getProfileByUserId(
            @PathVariable Long userId) {
        log.info("📡 Fetching profile for userId: {}", userId);
        Optional<StudentProfile> profile = profileService.getProfileByUserId(userId);
        if (profile.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.success("Profile not found", null));
        }
        ProfileResponse response = convertToProfileResponse(profile.get());
        return ResponseEntity.ok(ApiResponse.success("Profile fetched", response));
    }

    // ===================== INTERNAL: JOB PROFILE FOR JOB-SERVICE =====================

    @GetMapping("/internal/job-profile/{userId}")
    public ResponseEntity<ApiResponse<JobMatchingProfileResponse>> getJobMatchingProfile(
            @PathVariable Long userId) {

        log.info("🔗 Building job-matching profile for userId: {}", userId);

        StudentProfile profile = profileService.getProfileByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Profile not found for userId " + userId));

        JobMatchingProfileResponse jobProfile = buildJobMatchingProfile(profile);

        ApiResponse<JobMatchingProfileResponse> response = ApiResponse.success(
                "Job profile fetched successfully",
                jobProfile
        );

        return ResponseEntity.ok(response);
    }

    private JobMatchingProfileResponse buildJobMatchingProfile(StudentProfile profile) {
        // Basic user info (we only know userId here)
        Long id = profile.getUserId();
        String name = null;   // You can wire user name later if User entity is linked
        String email = null;  // Same for email

        // Skills: convert List<String> to Set<String>
        Set<String> skills = profile.getSkills() != null
                ? profile.getSkills().stream().collect(Collectors.toSet())
                : Set.of();

        // Years of experience
        Integer yearsOfExperience = calculateYearsOfExperience(profile);

        // Experience level (already a field in StudentProfile)
        String experienceLevel = profile.getExperienceLevel();

        // Preferred locations
        List<String> preferredLocations = profile.getPreferredLocations();

        // Preferred job types derived from workPreferences
        List<String> preferredJobTypes = derivePreferredJobTypes(profile);

        // Preferred roles (map from targetRole)
        String preferredRoles = profile.getTargetRole();

        // Salary range from salaryExpectations (single value)
        Integer minSalary = null;
        Integer maxSalary = null;
        if (profile.getSalaryExpectations() != null) {
            minSalary = profile.getSalaryExpectations();
            maxSalary = profile.getSalaryExpectations();
        }

        // Current role & company from work experiences
        WorkExperience currentExperience = findCurrentOrMostRecentExperience(profile);
        String currentRole = currentExperience != null ? currentExperience.getRole() : null;
        String currentCompany = currentExperience != null ? currentExperience.getCompany() : null;

        // Education summary string
        String education = buildEducationSummary(profile);

        return JobMatchingProfileResponse.builder()
                .id(id)
                .name(name)
                .email(email)
                .skills(skills)
                .yearsOfExperience(yearsOfExperience)
                .experienceLevel(experienceLevel)
                .preferredLocations(preferredLocations)
                .preferredJobTypes(preferredJobTypes)
                .preferredRoles(preferredRoles)
                .minSalary(minSalary)
                .maxSalary(maxSalary)
                .currentRole(currentRole)
                .currentCompany(currentCompany)
                .education(education)
                .build();
    }

    private Integer calculateYearsOfExperience(StudentProfile profile) {
        List<WorkExperience> experiences = profile.getWorkExperiences();
        if (experiences == null || experiences.isEmpty()) {
            return 0;
        }

        LocalDate earliestStart = experiences.stream()
                .map(WorkExperience::getStartDate)
                .filter(d -> d != null)
                .min(LocalDate::compareTo)
                .orElse(null);

        if (earliestStart == null) {
            return 0;
        }

        LocalDate latestEnd = experiences.stream()
                .map(exp -> {
                    if (Boolean.TRUE.equals(exp.getCurrentlyWorking()) || exp.getEndDate() == null) {
                        return LocalDate.now();
                    }
                    return exp.getEndDate();
                })
                .max(LocalDate::compareTo)
                .orElse(LocalDate.now());

        long years = ChronoUnit.YEARS.between(earliestStart, latestEnd);
        return (int) Math.max(years, 0);
    }

    private WorkExperience findCurrentOrMostRecentExperience(StudentProfile profile) {
        List<WorkExperience> experiences = profile.getWorkExperiences();
        if (experiences == null || experiences.isEmpty()) {
            return null;
        }

        // Prefer currentlyWorking, then latest endDate / now
        return experiences.stream()
                .sorted((e1, e2) -> {
                    int currentCompare = Boolean.compare(
                            Boolean.TRUE.equals(e2.getCurrentlyWorking()),
                            Boolean.TRUE.equals(e1.getCurrentlyWorking())
                    );
                    if (currentCompare != 0) {
                        return currentCompare;
                    }

                    LocalDate end1 = Boolean.TRUE.equals(e1.getCurrentlyWorking()) || e1.getEndDate() == null
                            ? LocalDate.now()
                            : e1.getEndDate();
                    LocalDate end2 = Boolean.TRUE.equals(e2.getCurrentlyWorking()) || e2.getEndDate() == null
                            ? LocalDate.now()
                            : e2.getEndDate();

                    return end2.compareTo(end1);
                })
                .findFirst()
                .orElse(null);
    }

    private String buildEducationSummary(StudentProfile profile) {
        List<Education> educationList = profile.getEducation();
        if (educationList == null || educationList.isEmpty()) {
            return null;
        }

        // Choose the entry with latest endDate (or startDate if endDate is null)
        Education latest = educationList.stream()
                .sorted(Comparator
                        .comparing((Education e) ->
                                        e.getEndDate() != null ? e.getEndDate() : e.getStartDate(),
                                Comparator.nullsLast(LocalDate::compareTo)
                        )
                        .reversed()
                )
                .findFirst()
                .orElse(null);

        if (latest == null) {
            return null;
        }

        String degree = latest.getDegree();
        String fieldOfStudy = latest.getFieldOfStudy();
        String university = latest.getUniversity();

        StringBuilder sb = new StringBuilder();
        if (degree != null && !degree.isBlank()) sb.append(degree);
        if (fieldOfStudy != null && !fieldOfStudy.isBlank()) {
            if (!sb.isEmpty()) sb.append(", ");
            sb.append(fieldOfStudy);
        }
        if (university != null && !university.isBlank()) {
            if (!sb.isEmpty()) sb.append(", ");
            sb.append(university);
        }

        return sb.isEmpty() ? null : sb.toString();
    }

    private List<String> derivePreferredJobTypes(StudentProfile profile) {
        // workPreferences is a String: "remote", "hybrid", "onsite", "flexible"
        if (profile.getWorkPreferences() == null || profile.getWorkPreferences().isBlank()) {
            return List.of();
        }
        return List.of(profile.getWorkPreferences());
    }

    // ===================== DTO CONVERTERS (EXISTING) =====================

    private ProfileResponse convertToProfileResponse(StudentProfile profile) {
        ProfileResponse response = new ProfileResponse();
        response.setId(profile.getId());
        response.setUserId(profile.getUserId());
        response.setBio(profile.getBio());
        response.setPhone(profile.getPhone());
        response.setLocation(profile.getLocation());
        response.setGithubUrl(profile.getGithubUrl());
        response.setLinkedinUrl(profile.getLinkedinUrl());
        response.setPortfolioUrl(profile.getPortfolioUrl());
        response.setSkills(profile.getSkills());
        response.setResumeFilePath(profile.getResumeFilePath());
        response.setResumeRawText(profile.getResumeRawText());
        response.setCreatedAt(profile.getCreatedAt());
        response.setUpdatedAt(profile.getUpdatedAt());

        // Career fields
        response.setTargetRole(profile.getTargetRole());
        response.setExperienceLevel(profile.getExperienceLevel());
        response.setCareerGoals(profile.getCareerGoals());
        response.setSalaryExpectations(profile.getSalaryExpectations());
        response.setWorkPreferences(profile.getWorkPreferences());
        response.setPreferredLocations(profile.getPreferredLocations());
        response.setTargetCompanies(profile.getTargetCompanies());
        response.setPreferredIndustries(profile.getPreferredIndustries());

        // Computed fields
        response.setProfileCompleteness(profile.calculateProfileCompleteness());
        response.setReadyForSkillGapAnalysis(profile.isReadyForSkillGapAnalysis());

        // Education
        response.setEducation(profile.getEducation().stream()
                .map(this::convertToEducationResponse)
                .toList());

        // Work experiences
        response.setWorkExperiences(profile.getWorkExperiences().stream()
                .map(this::convertToWorkExperienceResponse)
                .toList());

        // Projects
        response.setProjects(profile.getProjects().stream()
                .map(this::convertToProjectResponse)
                .toList());

        return response;
    }

    private EducationResponse convertToEducationResponse(Education education) {
        EducationResponse response = new EducationResponse();
        response.setId(education.getId());
        response.setDegree(education.getDegree());
        response.setUniversity(education.getUniversity());
        response.setFieldOfStudy(education.getFieldOfStudy());
        response.setLocation(education.getLocation());
        response.setStartDate(education.getStartDate());
        response.setEndDate(education.getEndDate());
        response.setGrade(education.getGrade());
        response.setDescription(education.getDescription());
        response.setCurrentlyStudying(education.getCurrentlyStudying());
        return response;
    }

    private WorkExperienceResponse convertToWorkExperienceResponse(WorkExperience experience) {
        WorkExperienceResponse response = new WorkExperienceResponse();
        response.setId(experience.getId());
        response.setCompany(experience.getCompany());
        response.setRole(experience.getRole());
        response.setLocation(experience.getLocation());
        response.setEmploymentType(experience.getEmploymentType());
        response.setStartDate(experience.getStartDate());
        response.setEndDate(experience.getEndDate());
        response.setDescription(experience.getDescription());
        response.setCurrentlyWorking(experience.getCurrentlyWorking());
        response.setSkillsUsed(experience.getSkillsUsed());
        return response;
    }

    private ProjectResponse convertToProjectResponse(Project project) {
        ProjectResponse response = new ProjectResponse();
        response.setId(project.getId());
        response.setTitle(project.getTitle());
        response.setDescription(project.getDescription());
        response.setTechnologies(project.getTechnologies());
        response.setProjectUrl(project.getProjectUrl());
        response.setGithubUrl(project.getGithubUrl());
        response.setStartDate(project.getStartDate());
        response.setEndDate(project.getEndDate());
        response.setCurrentlyWorking(project.getCurrentlyWorking());
        return response;
    }
}
