package com.skillbridge.learning_service.repository;

import com.skillbridge.learning_service.entity.SkillRequirement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SkillRequirementRepository extends JpaRepository<SkillRequirement, Long> {
    Optional<SkillRequirement> findByRoleNameIgnoreCase(String roleName);
}
