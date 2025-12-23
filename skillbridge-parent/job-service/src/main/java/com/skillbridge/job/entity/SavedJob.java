package com.skillbridge.job.entity;

import com.skillbridge.job.entity.enums.JobSource;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * SavedJob Entity - User's bookmarked/saved jobs
 *
 * Purpose:
 * - Track which jobs a user has saved for later
 * - Support both internal and external jobs
 * - Power the SavedJobs component in frontend
 *
 * Design:
 * - Composite unique constraint: (userId, jobIdentifier, source)
 * - jobIdentifier can be internal DB id or external ID (e.g., "LINKEDIN_12345")
 */
@Entity
@Table(name = "saved_jobs",
        uniqueConstraints = @UniqueConstraint(columnNames = {"userId", "jobIdentifier", "source"}),
        indexes = {
                @Index(name = "idx_user_id", columnList = "userId"),
                @Index(name = "idx_saved_at", columnList = "savedAt")
        }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SavedJob {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId; // From JWT token

    /**
     * Job identifier: internal DB ID or external composite ID
     * Examples: "123" (internal), "LINKEDIN_12345" (external)
     */
    @Column(nullable = false, length = 255)
    private String jobIdentifier;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private JobSource source;

    // ========== Optional: Cache job details for faster retrieval ==========
    @Column(length = 500)
    private String jobTitle;

    @Column
    private String company;

    @Column
    private String location;

    @Column
    private String salaryRange;

    // ========== Metadata ==========
    @CreationTimestamp
    @Column(updatable = false, nullable = false)
    private LocalDateTime savedAt;

    // ========== Helper Methods ==========

    public boolean isExternal() {
        return source != JobSource.INTERNAL;
    }
}
