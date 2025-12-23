package com.skillbridge.learning_service.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Table(name = "skill_requirements")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SkillRequirement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String roleName;

    @ElementCollection
    @CollectionTable(name = "required_skills", joinColumns = @JoinColumn(name = "skill_requirement_id"))
    @Column(name = "skill")
    private List<String> requiredSkills; // e.g., ["JavaScript", "React"]

    @Column(nullable = false)
    private String difficultyLevel; // e.g. "entry", "mid", "senior"
}
