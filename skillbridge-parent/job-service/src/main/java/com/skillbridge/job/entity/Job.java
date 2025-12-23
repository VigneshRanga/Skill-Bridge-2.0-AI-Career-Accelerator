package com.skillbridge.job.entity;

import com.skillbridge.job.entity.enums.ExperienceLevel;
import com.skillbridge.job.entity.enums.JobSource;
import com.skillbridge.job.entity.enums.JobType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

/**
 * Job Entity - Represents both internal and external jobs
 *
 * Design:
 * - Internal jobs: Created by admins, stored permanently in DB
 * - External jobs: Fetched from APIs, cached in Redis, optionally saved to DB
 *
 * Frontend Integration:
 * - Matches JobCard format in React components
 * - Provides all fields needed for JobSearch, JobMatches, SavedJobs
 */
@Entity
@Table(name = "jobs", indexes = {
        @Index(name = "idx_job_source_id", columnList = "source,externalJobId"),
        @Index(name = "idx_company", columnList = "company"),
        @Index(name = "idx_location", columnList = "location"),
        @Index(name = "idx_posted_date", columnList = "postedDate")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ========== Core Job Info ==========
    @Column(nullable = false, length = 500)
    private String title;

    @Column(nullable = false)
    private String company;

    @Column(length = 200)
    private String location;

    @Column(length = 100)
    private String salaryRange; // e.g., "$120k - $160k"

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private JobType jobType;

    @Enumerated(EnumType.STRING)
    private ExperienceLevel experienceLevel;

    @Column(columnDefinition = "TEXT")
    private String description;

    // ========== Skills (stored as JSON array) ==========
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "job_skills", joinColumns = @JoinColumn(name = "job_id"))
    @Column(name = "skill")
    @Builder.Default
    private Set<String> requiredSkills = new HashSet<>();

    // ========== External Job Metadata ==========
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private JobSource source = JobSource.INTERNAL;

    @Column(unique = true) // Unique constraint for external job IDs
    private String externalJobId; // e.g., "LINKEDIN_12345", "INDEED_67890"

    @Column(length = 1000)
    private String externalUrl; // Apply link for external jobs

    @Column
    @Builder.Default
    private Boolean isExternal = false;

    // ========== Company Details ==========
    @Column(length = 500)
    private String companyLogoUrl;

    @Column(columnDefinition = "TEXT")
    private String companyDescription;

    @Column
    private Double companyRating; // 0.0 - 5.0

    // ========== Additional Metadata ==========
    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "job_benefits", joinColumns = @JoinColumn(name = "job_id"))
    @Column(name = "benefit")
    @Builder.Default
    private Set<String> benefits = new HashSet<>();

    @Column
    private LocalDateTime postedDate;

    @Column
    private LocalDateTime expiryDate;

    @Column
    @Builder.Default
    private Boolean isActive = true;

    // ========== Timestamps ==========
    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    // ========== Helper Methods ==========

    /**
     * Get composite ID for external jobs (e.g., "LINKEDIN_12345")
     */
    public String getCompositeId() {
        if (isExternal && externalJobId != null) {
            return externalJobId;
        }
        return "INTERNAL_" + id;
    }

    /**
     * Check if job is fresh (posted within last 7 days)
     */
    public boolean isFresh() {
        if (postedDate == null) return false;
        return postedDate.isAfter(LocalDateTime.now().minusDays(7));
    }

    /**
     * Get human-readable "posted time ago" (e.g., "2 hours ago", "3 days ago")
     */
    public String getPostedTimeAgo() {
        if (postedDate == null) return "Unknown";

        long hours = java.time.Duration.between(postedDate, LocalDateTime.now()).toHours();
        if (hours < 1) return "Just now";
        if (hours < 24) return hours + " hours ago";

        long days = hours / 24;
        if (days == 1) return "1 day ago";
        if (days < 7) return days + " days ago";

        long weeks = days / 7;
        if (weeks == 1) return "1 week ago";
        if (weeks < 4) return weeks + " weeks ago";

        return "Over a month ago";
    }
}
