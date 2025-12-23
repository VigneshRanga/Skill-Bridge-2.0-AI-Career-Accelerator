package com.user.user_service.entities;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "student_profiles")
@Data
public class StudentProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", unique = true, nullable = false)
    private Long userId;

    // Personal Information
    private String bio;
    private String phone;
    private String location;
    private String githubUrl;
    private String linkedinUrl;
    private String portfolioUrl;

    // Career Targeting (NEW FIELDS)
    @Column(name = "target_role")
    private String targetRole; // e.g., "Frontend Developer", "Data Scientist"

    @Column(name = "experience_level")
    private String experienceLevel; // "entry", "mid", "senior"

    @Column(name = "career_goals", columnDefinition = "TEXT")
    private String careerGoals; // User's career objectives and aspirations

    @Column(name = "salary_expectations")
    private Integer salaryExpectations; // Minimum expected salary in thousands (e.g., 80 for $80,000)

    @Column(name = "work_preferences")
    private String workPreferences; // "remote", "hybrid", "onsite", "flexible"

    // Collections for multiple values (NEW)
    @ElementCollection
    @CollectionTable(
            name = "profile_preferred_locations",
            joinColumns = @JoinColumn(name = "profile_id")
    )
    @Column(name = "location")
    private List<String> preferredLocations = new ArrayList<>(); // ["Remote", "New York", "San Francisco"]

    @ElementCollection
    @CollectionTable(
            name = "profile_target_companies",
            joinColumns = @JoinColumn(name = "profile_id")
    )
    @Column(name = "company")
    private List<String> targetCompanies = new ArrayList<>(); // ["Google", "Microsoft", "Startups"]

    @ElementCollection
    @CollectionTable(
            name = "profile_industries",
            joinColumns = @JoinColumn(name = "profile_id")
    )
    @Column(name = "industry")
    private List<String> preferredIndustries = new ArrayList<>(); // ["Tech", "Finance", "Healthcare"]

    // Resume & Skills
    @Column(name = "resume_file_path")
    private String resumeFilePath;

    @Column(name = "resume_raw_text", columnDefinition = "LONGTEXT")
    private String resumeRawText;

    @ElementCollection
    @CollectionTable(
            name = "profile_skills",
            joinColumns = @JoinColumn(name = "profile_id")
    )
    @Column(name = "skill")
    private List<String> skills = new ArrayList<>();

    // Timestamps
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Relationships
    @OneToMany(mappedBy = "profile", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Education> education = new ArrayList<>();

    @OneToMany(mappedBy = "profile", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<WorkExperience> workExperiences = new ArrayList<>();

    @OneToMany(mappedBy = "profile", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Project> projects = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        // Set default values for new fields
        if (this.experienceLevel == null) {
            this.experienceLevel = "entry";
        }
        if (this.workPreferences == null) {
            this.workPreferences = "flexible";
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Helper methods for new collection fields
    public void addPreferredLocation(String location) {
        if (location != null && !location.trim().isEmpty() && !this.preferredLocations.contains(location.trim())) {
            this.preferredLocations.add(location.trim());
        }
    }

    public void removePreferredLocation(String location) {
        this.preferredLocations.remove(location);
    }

    public void addTargetCompany(String company) {
        if (company != null && !company.trim().isEmpty() && !this.targetCompanies.contains(company.trim())) {
            this.targetCompanies.add(company.trim());
        }
    }

    public void removeTargetCompany(String company) {
        this.targetCompanies.remove(company);
    }

    public void addPreferredIndustry(String industry) {
        if (industry != null && !industry.trim().isEmpty() && !this.preferredIndustries.contains(industry.trim())) {
            this.preferredIndustries.add(industry.trim());
        }
    }

    public void removePreferredIndustry(String industry) {
        this.preferredIndustries.remove(industry);
    }

    // Career level validation
    public boolean isValidExperienceLevel() {
        return experienceLevel != null &&
                (experienceLevel.equals("entry") ||
                        experienceLevel.equals("mid") ||
                        experienceLevel.equals("senior"));
    }

    // Work preference validation
    public boolean isValidWorkPreference() {
        return workPreferences != null &&
                (workPreferences.equals("remote") ||
                        workPreferences.equals("hybrid") ||
                        workPreferences.equals("onsite") ||
                        workPreferences.equals("flexible"));
    }

    // Calculate profile completeness (NEW)
    public double calculateProfileCompleteness() {
        int totalFields = 11; // Total fields that contribute to completeness
        int completedFields = 0;

        if (bio != null && !bio.trim().isEmpty()) completedFields++;
        if (skills != null && !skills.isEmpty()) completedFields++;
        if (education != null && !education.isEmpty()) completedFields++;
        if (workExperiences != null && !workExperiences.isEmpty()) completedFields++;
        if (projects != null && !projects.isEmpty()) completedFields++;
        if (targetRole != null && !targetRole.trim().isEmpty()) completedFields++;
        if (experienceLevel != null && !experienceLevel.trim().isEmpty()) completedFields++;
        if (careerGoals != null && !careerGoals.trim().isEmpty()) completedFields++;
        if (preferredLocations != null && !preferredLocations.isEmpty()) completedFields++;
        if (resumeFilePath != null && !resumeFilePath.trim().isEmpty()) completedFields++;
        if (portfolioUrl != null && !portfolioUrl.trim().isEmpty()) completedFields++;

        return (double) completedFields / totalFields * 100;
    }

    // Check if profile has minimum data for skill gap analysis
    public boolean isReadyForSkillGapAnalysis() {
        return targetRole != null && !targetRole.trim().isEmpty() &&
                skills != null && !skills.isEmpty();
    }

    // Existing methods for education, work experience, and projects
    public void addEducation(Education education) {
        education.setProfile(this);
        this.education.add(education);
    }

    public void addWorkExperience(WorkExperience experience) {
        experience.setProfile(this);
        this.workExperiences.add(experience);
    }

    public void addProject(Project project) {
        project.setProfile(this);
        this.projects.add(project);
    }

    public void removeEducation(Education education) {
        this.education.remove(education);
        education.setProfile(null);
    }

    public void removeWorkExperience(WorkExperience experience) {
        this.workExperiences.remove(experience);
        experience.setProfile(null);
    }

    public void removeProject(Project project) {
        this.projects.remove(project);
        project.setProfile(null);
    }
}