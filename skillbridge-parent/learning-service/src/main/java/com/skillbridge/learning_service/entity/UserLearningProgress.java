package com.skillbridge.learning_service.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_learning_progress")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserLearningProgress {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private Long resourceId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ProgressStatus status;

    private Integer timeSpentMinutes;

    @Column(nullable = true)
    private Integer lastPositionSeconds; // Farthest playhead position reached (for resume)

    @Column(nullable = true)
    private Integer durationSeconds; // Actual duration from video player (auto-detected)

    private LocalDateTime lastActivityDate;

    private LocalDateTime completedDate;

    // Remove the @ManyToOne relationship to avoid issues
    @Transient
    private LearningResource resource;
}