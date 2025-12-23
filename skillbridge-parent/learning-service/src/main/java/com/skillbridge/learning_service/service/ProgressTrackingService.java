package com.skillbridge.learning_service.service;

import com.skillbridge.learning_service.entity.*;
import com.skillbridge.learning_service.repository.*;
import com.skillbridge.learning_service.dto.response.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProgressTrackingService {

    private final UserLearningProgressRepository progressRepo;
    private final LearningResourceRepository resourceRepo;

    // ✅ AUTO LOCK / UNLOCK ACADEMY LOGIC + LAST POSITION TRACKING + DURATION
    // DETECTION
    public void trackProgress(Long userId, Long resourceId, int timeSpent, Integer lastPositionSeconds,
            Integer durationSeconds, ProgressStatus status) {

        Optional<UserLearningProgress> progressOpt = progressRepo.findByUserIdAndResourceId(userId, resourceId);

        UserLearningProgress progress = progressOpt.orElse(
                UserLearningProgress.builder()
                        .userId(userId)
                        .resourceId(resourceId)
                        .status(ProgressStatus.NOT_STARTED)
                        .timeSpentMinutes(0)
                        .lastPositionSeconds(0)
                        .build());

        // Update timeSpentMinutes monotonically (add incoming to existing)
        progress.setTimeSpentMinutes(
                (progress.getTimeSpentMinutes() == null ? 0 : progress.getTimeSpentMinutes()) + timeSpent);

        // Update lastPositionSeconds to max of existing and incoming
        if (lastPositionSeconds != null) {
            int currentMax = progress.getLastPositionSeconds() == null ? 0 : progress.getLastPositionSeconds();
            progress.setLastPositionSeconds(Math.max(currentMax, lastPositionSeconds));
        }

        // ✅ Save actual duration from player (for YouTube videos with null
        // durationMinutes)
        if (durationSeconds != null && durationSeconds > 0) {
            progress.setDurationSeconds(durationSeconds);
        }

        progress.setLastActivityDate(java.time.LocalDateTime.now());

        // Preserve COMPLETED status if already completed (for Watch Again
        // functionality)
        if (progress.getStatus() == ProgressStatus.COMPLETED) {
            status = ProgressStatus.COMPLETED;
        } else {
            // Auto-mark COMPLETED if lastPositionSeconds >= 95% of duration
            if (lastPositionSeconds != null) {
                // ✅ Use saved durationSeconds if available, otherwise fall back to
                // durationMinutes
                Integer actualDuration = progress.getDurationSeconds();

                if (actualDuration == null || actualDuration == 0) {
                    // Fallback: calculate from resource durationMinutes
                    Optional<LearningResource> resourceOpt = resourceRepo.findById(resourceId);
                    if (resourceOpt.isPresent()) {
                        LearningResource resource = resourceOpt.get();
                        if (resource.getDurationMinutes() != null && resource.getDurationMinutes() > 0) {
                            actualDuration = resource.getDurationMinutes() * 60;
                        }
                    }
                }

                // Auto-complete if watched 95%+
                if (actualDuration != null && actualDuration > 0) {
                    double percentWatched = (double) lastPositionSeconds / actualDuration;
                    if (percentWatched >= 0.95) {
                        status = ProgressStatus.COMPLETED;
                    }
                }
            }
        }

        progress.setStatus(status);

        if (status == ProgressStatus.COMPLETED && progress.getCompletedDate() == null) {
            progress.setCompletedDate(java.time.LocalDateTime.now());
        }

        progressRepo.save(progress);
    }

    public ProgressSummaryResponse getSummary(Long userId) {

        List<UserLearningProgress> all = progressRepo.findByUserId(userId);

        int completed = (int) all.stream()
                .filter(p -> p.getStatus() == ProgressStatus.COMPLETED)
                .count();

        // ✅ Calculate hours as double for precision (e.g., 2.5 hours)
        double hours = all.stream()
                .mapToInt(p -> p.getTimeSpentMinutes() == null ? 0 : p.getTimeSpentMinutes())
                .sum() / 60.0; // Use 60.0 for double division

        int skillsGained = (int) all.stream()
                .filter(p -> p.getStatus() == ProgressStatus.COMPLETED)
                .map(UserLearningProgress::getResourceId)
                .distinct()
                .map(id -> resourceRepo.findById(id).orElse(null))
                .filter(Objects::nonNull)
                .map(LearningResource::getSkillName)
                .distinct()
                .count();

        int streak = computeStreak(all);

        return new ProgressSummaryResponse(
                completed,
                hours,
                skillsGained,
                streak);
    }

    private int computeStreak(List<UserLearningProgress> progressList) {

        Set<LocalDate> days = progressList.stream()
                .map(p -> p.getLastActivityDate() == null
                        ? null
                        : p.getLastActivityDate().toLocalDate())
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        LocalDate today = LocalDate.now();
        int streak = 0;

        while (days.contains(today.minusDays(streak))) {
            streak++;
        }
        return streak;
    }

    public List<WeeklyActivityDTO> getWeeklyActivity(Long userId) {

        List<UserLearningProgress> progressList = progressRepo.findByUserId(userId);
        LocalDate today = LocalDate.now();
        Map<String, WeeklyActivityDTO> activityMap = new LinkedHashMap<>();

        for (int i = 6; i >= 0; i--) {
            String day = today.minusDays(i).getDayOfWeek().name().substring(0, 3);
            activityMap.put(day, new WeeklyActivityDTO(day, 0.0, 0));
        }

        for (UserLearningProgress p : progressList) {
            if (p.getLastActivityDate() == null)
                continue;

            LocalDate date = p.getLastActivityDate().toLocalDate();
            long diff = ChronoUnit.DAYS.between(date, today);

            if (diff >= 0 && diff < 7) {
                String dow = date.getDayOfWeek().name().substring(0, 3);
                WeeklyActivityDTO dto = activityMap.get(dow);

                dto.setHours(dto.getHours() +
                        (p.getTimeSpentMinutes() == null ? 0 : p.getTimeSpentMinutes()) / 60.0);
            }
        }

        return new ArrayList<>(activityMap.values());
    }

    // ✅ GET PROGRESS FOR SPECIFIC RESOURCE
    public UserProgressResponse getUserProgress(Long userId, Long resourceId) {
        Optional<UserLearningProgress> progressOpt = progressRepo.findByUserIdAndResourceId(userId, resourceId);

        if (progressOpt.isEmpty()) {
            return null; // Indicates NOT_STARTED
        }

        UserLearningProgress progress = progressOpt.get();
        return UserProgressResponse.builder()
                .resourceId(progress.getResourceId())
                .userId(progress.getUserId())
                .timeSpentMinutes(progress.getTimeSpentMinutes())
                .lastPositionSeconds(progress.getLastPositionSeconds())
                .status(progress.getStatus())
                .lastActivityDate(progress.getLastActivityDate())
                .build();
    }
}
