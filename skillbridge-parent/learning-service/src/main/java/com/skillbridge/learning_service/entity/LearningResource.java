package com.skillbridge.learning_service.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "learning_resources")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LearningResource {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String skillName;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, length = 1000)
    private String url;

    private Integer durationMinutes;

    @Enumerated(EnumType.STRING)
    private ResourceType resourceType;

    private Double qualityScore;

    // ✅ NEW FIELDS
    private String provider;              // YOUTUBE
    private String providerResourceId;    // YouTube Video ID
    private String thumbnailUrl;
}
