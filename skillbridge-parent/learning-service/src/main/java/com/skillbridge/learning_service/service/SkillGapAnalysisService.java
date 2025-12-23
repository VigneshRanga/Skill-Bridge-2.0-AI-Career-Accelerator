package com.skillbridge.learning_service.service;

import com.skillbridge.learning_service.client.UserServiceClient;
import com.skillbridge.learning_service.dto.ApiResponse;
import com.skillbridge.learning_service.dto.ProfileResponse;
import com.skillbridge.learning_service.entity.SkillRequirement;
import com.skillbridge.learning_service.repository.SkillRequirementRepository;
import com.skillbridge.learning_service.dto.response.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SkillGapAnalysisService {

    private final UserServiceClient userServiceClient;
    private final SkillRequirementRepository skillReqRepo;

    public SkillGapResponse analyzeSkillGap(String token) {
        try {
            log.info("Starting skill gap analysis with token: {}...", token.substring(0, Math.min(20, token.length())));

            // Call user service to get profile
            log.info("Calling user service to get profile...");
            ApiResponse<ProfileResponse> profileApi = userServiceClient.getCurrentProfile(token);
            log.info("User service response: {}", profileApi);

            if (profileApi == null) {
                throw new RuntimeException("User service returned null response");
            }

            if (!profileApi.getSuccess()) {
                throw new RuntimeException("User service error: " + profileApi.getMessage());
            }

            ProfileResponse profile = profileApi.getData();
            log.info("Profile data: {}", profile);

            if (profile == null) {
                throw new RuntimeException("Profile data is null");
            }

            String targetRole = profile.getTargetRole() == null ? "" : profile.getTargetRole();
            List<String> userSkills = profile.getSkills() == null ? new ArrayList<>() : profile.getSkills();

            log.info("Target role: {}, User skills: {}", targetRole, userSkills);

            Optional<SkillRequirement> reqOpt = skillReqRepo.findByRoleNameIgnoreCase(targetRole);
            List<String> requiredSkills = reqOpt.map(SkillRequirement::getRequiredSkills).orElse(new ArrayList<>());

            log.info("Required skills for role {}: {}", targetRole, requiredSkills);

            List<SkillComparisonDTO> yourSkillsList = userSkills.stream()
                    .map(s -> new SkillComparisonDTO(s, 70, true, 70))
                    .collect(Collectors.toList());

            List<SkillComparisonDTO> requiredSkillsList = requiredSkills.stream()
                    .map(s -> {
                        boolean hasSkill = userSkills.stream().anyMatch(u -> u.equalsIgnoreCase(s));
                        Integer userLevel = hasSkill ? 70 : null;
                        return new SkillComparisonDTO(s, 85, hasSkill, userLevel);
                    })
                    .collect(Collectors.toList());

            List<SkillComparisonDTO> missingSkillsList = requiredSkillsList.stream()
                    .filter(s -> !s.getHasSkill())
                    .collect(Collectors.toList());

            // Simple match %
            int matchPct = requiredSkillsList.isEmpty()
                    ? 0
                    : (int) (requiredSkillsList.stream().filter(SkillComparisonDTO::getHasSkill).count() * 100.0 / requiredSkillsList.size());

            // Priority for up to 4 missing skills
            List<PrioritySkillDTO> prioritySkills = missingSkillsList.stream()
                    .limit(4)
                    .map((skill) -> {
                        String impact = "High";
                        String effort = "Medium";
                        String priority = "High Priority";
                        int idx = missingSkillsList.indexOf(skill);
                        if (idx == 1) priority = "Medium Priority";
                        if (idx >= 2) priority = "Quick Win";
                        String timeToLearn = idx == 0 ? "4-6 weeks" : idx == 1 ? "2-3 weeks" : "1 week";
                        List<String> resources = List.of(
                                skill.getName() + " Fundamentals Course - 10-15 hours",
                                skill.getName() + " Official Documentation"
                        );
                        return new PrioritySkillDTO(skill.getName(), impact, effort, priority, resources, timeToLearn);
                    })
                    .collect(Collectors.toList());

            SkillGapResponse response = SkillGapResponse.builder()
                    .targetRole(targetRole)
                    .matchPercentage(matchPct)
                    .yourSkills(yourSkillsList)
                    .requiredSkills(requiredSkillsList)
                    .missingSkills(missingSkillsList)
                    .prioritySkills(prioritySkills)
                    .build();

            log.info("Skill gap analysis completed successfully");
            return response;

        } catch (Exception e) {
            log.error("Error in skill gap analysis: {}", e.getMessage(), e);
            throw new RuntimeException("Skill gap analysis failed: " + e.getMessage(), e);
        }
    }
}