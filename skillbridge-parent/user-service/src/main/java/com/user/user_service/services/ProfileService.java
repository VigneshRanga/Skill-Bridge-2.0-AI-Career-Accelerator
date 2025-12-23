package com.user.user_service.services;

import com.user.user_service.entities.*;
import com.user.user_service.repositories.*;
import com.user.user_service.dtos.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProfileService {

    private final StudentProfileRepository profileRepository;
    private final EducationRepository educationRepository;
    private final WorkExperienceRepository workExperienceRepository;
    private final ProjectRepository projectRepository;

    // Profile CRUD Operations
    @Transactional
    public StudentProfile getOrCreateProfile(Long userId) {
        return profileRepository.findByUserId(userId)
                .orElseGet(() -> {
                    StudentProfile newProfile = new StudentProfile();
                    newProfile.setUserId(userId);
                    return profileRepository.save(newProfile);
                });
    }

    @Transactional(readOnly = true)
    public Optional<StudentProfile> getProfileByUserId(Long userId) {
        return profileRepository.findByUserId(userId);
    }

    // UPDATED: Enhanced to handle career fields
    @Transactional
    public StudentProfile updateBasicInfo(Long userId, BasicInfoRequest request) {
        StudentProfile profile = getOrCreateProfile(userId);

        // Update basic info
        if (request.getBio() != null) profile.setBio(request.getBio());
        if (request.getPhone() != null) profile.setPhone(request.getPhone());
        if (request.getLocation() != null) profile.setLocation(request.getLocation());
        if (request.getGithubUrl() != null) profile.setGithubUrl(request.getGithubUrl());
        if (request.getLinkedinUrl() != null) profile.setLinkedinUrl(request.getLinkedinUrl());
        if (request.getPortfolioUrl() != null) profile.setPortfolioUrl(request.getPortfolioUrl());

        // NEW: Update career fields
        if (request.getTargetRole() != null) profile.setTargetRole(request.getTargetRole());
        if (request.getExperienceLevel() != null) profile.setExperienceLevel(request.getExperienceLevel());
        if (request.getCareerGoals() != null) profile.setCareerGoals(request.getCareerGoals());
        if (request.getSalaryExpectations() != null) profile.setSalaryExpectations(request.getSalaryExpectations());
        if (request.getWorkPreferences() != null) profile.setWorkPreferences(request.getWorkPreferences());

        // NEW: Update collections
        if (request.getPreferredLocations() != null) {
            profile.getPreferredLocations().clear();
            profile.getPreferredLocations().addAll(request.getPreferredLocations());
        }

        if (request.getTargetCompanies() != null) {
            profile.getTargetCompanies().clear();
            profile.getTargetCompanies().addAll(request.getTargetCompanies());
        }

        if (request.getPreferredIndustries() != null) {
            profile.getPreferredIndustries().clear();
            profile.getPreferredIndustries().addAll(request.getPreferredIndustries());
        }

        return profileRepository.save(profile);
    }

    // NEW: Calculate profile completeness
    @Transactional(readOnly = true)
    public Double calculateProfileCompleteness(Long userId) {
        Optional<StudentProfile> profile = getProfileByUserId(userId);
        return profile.map(StudentProfile::calculateProfileCompleteness)
                .orElse(0.0);
    }

    // NEW: Check if ready for skill gap analysis
    @Transactional(readOnly = true)
    public Boolean isReadyForSkillGapAnalysis(Long userId) {
        Optional<StudentProfile> profile = getProfileByUserId(userId);
        return profile.map(StudentProfile::isReadyForSkillGapAnalysis)
                .orElse(false);
    }

    // Education Management (UNCHANGED)
    @Transactional
    public Education addEducation(Long userId, EducationRequest request) {
        StudentProfile profile = getOrCreateProfile(userId);

        Education education = new Education();
        education.setDegree(request.getDegree());
        education.setUniversity(request.getUniversity());
        education.setFieldOfStudy(request.getFieldOfStudy());
        education.setLocation(request.getLocation());
        education.setStartDate(request.getStartDate());
        education.setEndDate(request.getEndDate());
        education.setGrade(request.getGrade());
        education.setDescription(request.getDescription());
        education.setCurrentlyStudying(request.getCurrentlyStudying());

        profile.addEducation(education);
        profileRepository.save(profile);

        return education;
    }

    @Transactional
    public Education updateEducation(Long userId, Long educationId, EducationRequest request) {
        Education education = educationRepository.findByIdAndUserId(educationId, userId)
                .orElseThrow(() -> new RuntimeException("Education not found"));

        if (request.getDegree() != null) education.setDegree(request.getDegree());
        if (request.getUniversity() != null) education.setUniversity(request.getUniversity());
        if (request.getFieldOfStudy() != null) education.setFieldOfStudy(request.getFieldOfStudy());
        if (request.getLocation() != null) education.setLocation(request.getLocation());
        if (request.getStartDate() != null) education.setStartDate(request.getStartDate());
        if (request.getEndDate() != null) education.setEndDate(request.getEndDate());
        if (request.getGrade() != null) education.setGrade(request.getGrade());
        if (request.getDescription() != null) education.setDescription(request.getDescription());
        if (request.getCurrentlyStudying() != null) education.setCurrentlyStudying(request.getCurrentlyStudying());

        return educationRepository.save(education);
    }

    @Transactional
    public void deleteEducation(Long userId, Long educationId) {
        educationRepository.deleteByIdAndProfileUserId(educationId, userId);
    }

    @Transactional(readOnly = true)
    public List<Education> getEducations(Long userId) {
        return educationRepository.findByProfileUserId(userId);
    }

    // Work Experience Management (UNCHANGED)
    @Transactional
    public WorkExperience addWorkExperience(Long userId, WorkExperienceRequest request) {
        StudentProfile profile = getOrCreateProfile(userId);

        WorkExperience experience = new WorkExperience();
        experience.setCompany(request.getCompany());
        experience.setRole(request.getRole());
        experience.setLocation(request.getLocation());
        experience.setEmploymentType(request.getEmploymentType());
        experience.setStartDate(request.getStartDate());
        experience.setEndDate(request.getEndDate());
        experience.setDescription(request.getDescription());
        experience.setCurrentlyWorking(request.getCurrentlyWorking());
        if (request.getSkillsUsed() != null) {
            experience.setSkillsUsed(request.getSkillsUsed());
        }

        profile.addWorkExperience(experience);
        profileRepository.save(profile);

        return experience;
    }

    @Transactional
    public WorkExperience updateWorkExperience(Long userId, Long expId, WorkExperienceRequest request) {
        WorkExperience experience = workExperienceRepository.findByIdAndUserId(expId, userId)
                .orElseThrow(() -> new RuntimeException("Work experience not found"));

        if (request.getCompany() != null) experience.setCompany(request.getCompany());
        if (request.getRole() != null) experience.setRole(request.getRole());
        if (request.getLocation() != null) experience.setLocation(request.getLocation());
        if (request.getEmploymentType() != null) experience.setEmploymentType(request.getEmploymentType());
        if (request.getStartDate() != null) experience.setStartDate(request.getStartDate());
        if (request.getEndDate() != null) experience.setEndDate(request.getEndDate());
        if (request.getDescription() != null) experience.setDescription(request.getDescription());
        if (request.getCurrentlyWorking() != null) experience.setCurrentlyWorking(request.getCurrentlyWorking());
        if (request.getSkillsUsed() != null) experience.setSkillsUsed(request.getSkillsUsed());

        return workExperienceRepository.save(experience);
    }

    @Transactional
    public void deleteWorkExperience(Long userId, Long expId) {
        workExperienceRepository.deleteByIdAndProfileUserId(expId, userId);
    }

    @Transactional(readOnly = true)
    public List<WorkExperience> getWorkExperiences(Long userId) {
        return workExperienceRepository.findByProfileUserId(userId);
    }

    // Project Management (UNCHANGED)
    @Transactional
    public Project addProject(Long userId, ProjectRequest request) {
        StudentProfile profile = getOrCreateProfile(userId);

        Project project = new Project();
        project.setTitle(request.getTitle());
        project.setDescription(request.getDescription());
        project.setTechnologies(request.getTechnologies());
        project.setProjectUrl(request.getProjectUrl());
        project.setGithubUrl(request.getGithubUrl());
        project.setStartDate(request.getStartDate());
        project.setEndDate(request.getEndDate());
        project.setCurrentlyWorking(request.getCurrentlyWorking());

        profile.addProject(project);
        profileRepository.save(profile);

        return project;
    }

    @Transactional
    public Project updateProject(Long userId, Long projectId, ProjectRequest request) {
        Project project = projectRepository.findByIdAndUserId(projectId, userId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        if (request.getTitle() != null) project.setTitle(request.getTitle());
        if (request.getDescription() != null) project.setDescription(request.getDescription());
        if (request.getTechnologies() != null) project.setTechnologies(request.getTechnologies());
        if (request.getProjectUrl() != null) project.setProjectUrl(request.getProjectUrl());
        if (request.getGithubUrl() != null) project.setGithubUrl(request.getGithubUrl());
        if (request.getStartDate() != null) project.setStartDate(request.getStartDate());
        if (request.getEndDate() != null) project.setEndDate(request.getEndDate());
        if (request.getCurrentlyWorking() != null) project.setCurrentlyWorking(request.getCurrentlyWorking());

        return projectRepository.save(project);
    }

    @Transactional
    public void deleteProject(Long userId, Long projectId) {
        projectRepository.deleteByIdAndProfileUserId(projectId, userId);
    }

    @Transactional(readOnly = true)
    public List<Project> getProjects(Long userId) {
        return projectRepository.findByProfileUserId(userId);
    }

    // Skills Management (UNCHANGED)
    @Transactional
    public List<String> addSkills(Long userId, List<String> skills) {
        StudentProfile profile = getOrCreateProfile(userId);

        if (skills != null) {
            for (String skill : skills) {
                if (!profile.getSkills().contains(skill)) {
                    profile.getSkills().add(skill);
                }
            }
            profileRepository.save(profile);
        }

        return profile.getSkills();
    }

    @Transactional
    public List<String> removeSkills(Long userId, List<String> skills) {
        StudentProfile profile = getOrCreateProfile(userId);

        if (skills != null) {
            profile.getSkills().removeAll(skills);
            profileRepository.save(profile);
        }

        return profile.getSkills();
    }

    @Transactional(readOnly = true)
    public List<String> getSkills(Long userId) {
        return profileRepository.findSkillsByUserId(userId)
                .orElse(List.of());
    }

    @Transactional(readOnly = true)
    public boolean profileExists(Long userId) {
        return profileRepository.existsByUserId(userId);
    }
}