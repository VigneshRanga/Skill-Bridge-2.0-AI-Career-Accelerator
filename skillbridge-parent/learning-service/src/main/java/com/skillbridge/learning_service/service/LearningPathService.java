package com.skillbridge.learning_service.service;

import com.skillbridge.learning_service.dto.response.*;
import com.skillbridge.learning_service.entity.*;
import com.skillbridge.learning_service.repository.UserLearningProgressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LearningPathService {

        private final SkillGapAnalysisService skillGapService;
        private final ResourceCatalogService resourceService;
        private final ProgressTrackingService progressService;
        private final UserLearningProgressRepository progressRepo;

        public LearningPathResponse getLearningPath(String token, Long userId) {

                SkillGapResponse skillGap = skillGapService.analyzeSkillGap(token);
                ProgressSummaryResponse summary = progressService.getSummary(userId);

                List<SkillSection> sections = new ArrayList<>();

                for (PrioritySkillDTO prioritySkill : skillGap.getPrioritySkills()) {

                        List<LearningResource> resources = resourceService
                                        .getResourcesForSkill(prioritySkill.getName());

                        List<UserLearningProgress> userProgress = progressRepo.findByUserId(userId);

                        Map<Long, UserLearningProgress> progressMap = userProgress.stream()
                                        .collect(Collectors.toMap(UserLearningProgress::getResourceId, p -> p,
                                                        (a, b) -> a));

                        List<ResourceItem> resourceItems = new ArrayList<>();
                        boolean skillCompleted = true;

                        for (LearningResource resource : resources) {

                                UserLearningProgress p = progressMap.get(resource.getId());

                                ProgressStatus status = p != null ? p.getStatus() : ProgressStatus.NOT_STARTED;

                                // ✅ Handle null values from legacy progress records
                                Integer lastPositionSeconds = (p != null && p.getLastPositionSeconds() != null)
                                                ? p.getLastPositionSeconds()
                                                : 0;
                                Integer timeSpentMinutes = (p != null && p.getTimeSpentMinutes() != null)
                                                ? p.getTimeSpentMinutes()
                                                : 0;

                                // ✅ Calculate durationSeconds - prioritize saved duration from player
                                Integer durationSeconds = 0;

                                // First, try to use saved duration from progress (auto-detected from player)
                                if (p != null && p.getDurationSeconds() != null && p.getDurationSeconds() > 0) {
                                        durationSeconds = p.getDurationSeconds();
                                }
                                // Fallback: calculate from resource durationMinutes if available
                                else if (resource.getDurationMinutes() != null) {
                                        durationSeconds = resource.getDurationMinutes() * 60;
                                }
                                // Otherwise durationSeconds remains 0

                                // ✅ Calculate progress using lastPositionSeconds (more accurate than
                                // timeSpentMinutes)
                                double progressPercent = 0.0;
                                if (lastPositionSeconds != null && lastPositionSeconds > 0 && durationSeconds > 0) {
                                        progressPercent = Math.min(100.0,
                                                        (lastPositionSeconds * 100.0) / durationSeconds);
                                }

                                if (status != ProgressStatus.COMPLETED) {
                                        skillCompleted = false;
                                }

                                ResourceItem item = ResourceItem.builder()
                                                .resourceId(resource.getId())
                                                .title(resource.getTitle())
                                                .url(resource.getUrl())
                                                .thumbnailUrl(resource.getThumbnailUrl())
                                                .durationMinutes(resource.getDurationMinutes())
                                                .durationSeconds(durationSeconds)
                                                .skillName(resource.getSkillName())
                                                .status(status)
                                                .progressPercent(progressPercent)
                                                .lastPositionSeconds(lastPositionSeconds)
                                                .timeSpentMinutes(timeSpentMinutes)
                                                .provider(resource.getProvider())
                                                .build();

                                resourceItems.add(item);
                        }

                        SkillSection section = SkillSection.builder()
                                        .skillName(prioritySkill.getName())
                                        .priority(prioritySkill.getPriority())
                                        .timeToLearn(prioritySkill.getTimeToLearn())
                                        .resources(resourceItems)
                                        .completed(skillCompleted)
                                        .build();

                        sections.add(section);
                }

                return LearningPathResponse.builder()
                                .targetRole(skillGap.getTargetRole())
                                .matchPercentage(skillGap.getMatchPercentage())
                                .coursesCompleted(summary.getCoursesCompleted())
                                .hoursInvested(summary.getHoursInvested())
                                .skillsGained(summary.getSkillsGained())
                                .currentStreak(summary.getCurrentStreak())
                                .learningPath(sections)
                                .build();
        }
}
