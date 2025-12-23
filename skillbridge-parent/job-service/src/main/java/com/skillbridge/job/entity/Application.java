package com.skillbridge.job.entity;

import com.skillbridge.job.entity.enums.ApplicationStatus;
import com.skillbridge.job.entity.enums.JobSource;
import com.skillbridge.job.entity.enums.JobType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * Application Entity - Track user job applications
 *
 * Purpose:
 * - Record when a user applies to a job (internal or external)
 * - Track application lifecycle: Applied → Under Review → Interview → Offer/Rejected
 * - Power the Applications component in frontend
 *
 * Frontend Integration:
 * - Provides exact format for ApplicationResponse DTO
 * - Shows application history, status badges, interview dates
 */
@Entity
@Table(name = "applications",
        uniqueConstraints = @UniqueConstraint(columnNames = {"userId", "jobIdentifier", "source"}),
        indexes = {
                @Index(name = "idx_user_applications", columnList = "userId,appliedDate"),
                @Index(name = "idx_status", columnList = "status"),
                @Index(name = "idx_interview_date", columnList = "interviewDate")
        }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Application {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId; // From JWT token

    /**
     * Job identifier: internal DB ID or external composite ID
     */
    @Column(nullable = false, length = 255)
    private String jobIdentifier;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private JobSource source;

    // ========== Cached Job Details (for display) ==========
    @Column(nullable = false, length = 500)
    private String jobTitle;

    @Column(nullable = false)
    private String company;

    @Column
    private String location;

    @Enumerated(EnumType.STRING)
    private JobType jobType;

    @Column
    private String salaryRange;

    // ========== Application Status ==========
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private ApplicationStatus status = ApplicationStatus.APPLIED;

    @Column(columnDefinition = "TEXT")
    private String notes; // User's notes or feedback from company

    @Column
    private LocalDateTime interviewDate; // Scheduled interview date (if status = INTERVIEW)

    // ========== Timestamps ==========
    @CreationTimestamp
    @Column(updatable = false, nullable = false)
    private LocalDateTime appliedDate;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime lastUpdate;

    // ========== Helper Methods ==========

    /**
     * Get human-readable "last update" time (e.g., "2 days ago")
     */
    public String getLastUpdateTimeAgo() {
        if (lastUpdate == null) return "Unknown";

        long hours = java.time.Duration.between(lastUpdate, LocalDateTime.now()).toHours();
        if (hours < 1) return "Just now";
        if (hours < 24) return hours + " hours ago";

        long days = hours / 24;
        if (days == 1) return "1 day ago";
        if (days < 7) return days + " days ago";

        return "Over a week ago";
    }

    /**
     * Check if application is still active (not rejected/withdrawn)
     */
    public boolean isActive() {
        return status != ApplicationStatus.REJECTED && status != ApplicationStatus.WITHDRAWN;
    }
}
