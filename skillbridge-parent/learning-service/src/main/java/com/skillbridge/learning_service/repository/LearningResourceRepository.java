package com.skillbridge.learning_service.repository;

import com.skillbridge.learning_service.entity.LearningResource;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LearningResourceRepository extends JpaRepository<LearningResource, Long> {

    List<LearningResource> findBySkillNameIgnoreCaseOrderByQualityScoreDesc(String skillName);

    Optional<LearningResource> findBySkillNameAndProviderResourceId(String skillName, String providerResourceId);
}
