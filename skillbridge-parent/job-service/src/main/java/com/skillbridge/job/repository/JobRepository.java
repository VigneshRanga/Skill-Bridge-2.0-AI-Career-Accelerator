package com.skillbridge.job.repository;

import com.skillbridge.job.entity.Job;
import com.skillbridge.job.entity.enums.ExperienceLevel;
import com.skillbridge.job.entity.enums.JobSource;
import com.skillbridge.job.entity.enums.JobType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Job Repository - Database queries for jobs
 *
 * Methods:
 * - Search jobs by multiple criteria (title, location, skills, type, salary)
 * - Find external jobs by composite ID
 * - Get active/fresh jobs
 * - Cleanup expired jobs
 */
@Repository
public interface JobRepository extends JpaRepository<Job, Long> {

    /**
     * Find job by external composite ID (e.g., "LINKEDIN_12345")
     */
    Optional<Job> findByExternalJobId(String externalJobId);

    /**
     * Search jobs with filters (used by JobService.searchJobs())
     * All parameters are optional - if null, they're ignored
     */
    @Query("SELECT j FROM Job j WHERE " +
            "j.isActive = true " +
            "AND (:keyword IS NULL OR :keyword = '' OR " +
            "    LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "    LOWER(j.company) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "    LOWER(j.description) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "AND (:location IS NULL OR :location = '' OR " +
            "    LOWER(j.location) LIKE LOWER(CONCAT('%', :location, '%'))) " +
            "AND (:jobType IS NULL OR j.jobType = :jobType) " +
            "AND (:experienceLevel IS NULL OR j.experienceLevel = :experienceLevel) " +
            "AND (j.expiryDate IS NULL OR j.expiryDate > :now)")
    Page<Job> searchJobs(
            @Param("keyword") String keyword,
            @Param("location") String location,
            @Param("jobType") JobType jobType,
            @Param("experienceLevel") ExperienceLevel experienceLevel,
            @Param("now") LocalDateTime now,
            Pageable pageable
    );

    /**
     * Find jobs by skill (for skill-based matching)
     */
    @Query("SELECT DISTINCT j FROM Job j JOIN j.requiredSkills s WHERE " +
            "LOWER(s) IN :skills AND j.isActive = true")
    List<Job> findBySkillsIn(@Param("skills") List<String> skills);

    /**
     * Get recently posted jobs (for dashboard recommendations)
     */
    @Query("SELECT j FROM Job j WHERE " +
            "j.isActive = true " +
            "AND j.postedDate > :since " +
            "ORDER BY j.postedDate DESC")
    List<Job> findRecentJobs(@Param("since") LocalDateTime since, Pageable pageable);

    /**
     * Find jobs by source (internal vs external)
     */
    List<Job> findBySourceAndIsActiveTrue(JobSource source);

    /**
     * Find all active jobs (no filters)
     */
    @Query("SELECT j FROM Job j WHERE j.isActive = true ORDER BY j.postedDate DESC")
    Page<Job> findAllActiveJobs(Pageable pageable);

    /**
     * Count active jobs by company (for company analysis)
     */
    @Query("SELECT j.company, COUNT(j) FROM Job j WHERE j.isActive = true GROUP BY j.company")
    List<Object[]> countJobsByCompany();

    /**
     * Cleanup expired jobs (scheduled task)
     */
    @Query("UPDATE Job j SET j.isActive = false WHERE j.expiryDate < :now AND j.isActive = true")
    int deactivateExpiredJobs(@Param("now") LocalDateTime now);
}
