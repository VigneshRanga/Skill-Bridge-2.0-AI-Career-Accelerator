package com.skillbridge.learning_service.service;

import com.skillbridge.learning_service.dto.response.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Slf4j
public class MockSkillGapAnalysisService {

    public SkillGapResponse analyzeSkillGap(String token) {
        log.info("Using MOCK skill gap service - Feign client might be down");

        return SkillGapResponse.builder()
                .targetRole("Software Engineer")
                .matchPercentage(75)
                .yourSkills(List.of(
                        new SkillComparisonDTO("Java", 70, true, 70),
                        new SkillComparisonDTO("Spring Boot", 70, true, 70)
                ))
                .requiredSkills(List.of(
                        new SkillComparisonDTO("Java", 85, true, 70),
                        new SkillComparisonDTO("Spring Boot", 85, true, 70),
                        new SkillComparisonDTO("Docker", 85, false, null)
                ))
                .missingSkills(List.of(
                        new SkillComparisonDTO("Docker", 85, false, null)
                ))
                .prioritySkills(List.of(
                        new PrioritySkillDTO("Docker", "High", "Medium", "High Priority",
                                List.of("Docker Fundamentals Course", "Docker Official Docs"), "4-6 weeks")
                ))
                .build();
    }
}