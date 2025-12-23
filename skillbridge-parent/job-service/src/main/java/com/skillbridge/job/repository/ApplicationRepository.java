package com.skillbridge.job.repository;

import com.skillbridge.job.entity.Application;
import com.skillbridge.job.entity.enums.ApplicationStatus;
import com.skillbridge.job.entity.enums.JobSource;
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
 * Application Repository - Track job applications
 */
@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {

    /**
     * Get all applications for a user (paginated)
     */
    Page<Application> findByUserIdOrderByAppliedDateDesc(Long userId, Pageable pageable);

    /**
     * Get all applications for a user (list)
     */
    List<Application> findByUserIdOrderByAppliedDateDesc(Long userId);

    /**
     * Check if user has already applied to a job
     */
    Optional<Application> findByUserIdAndJobIdentifierAndSource(Long userId, String jobIdentifier, JobSource source);

    boolean existsByUserIdAndJobIdentifierAndSource(Long userId, String jobIdentifier, JobSource source);

    /**
     * Get applications by status
     */
    List<Application> findByUserIdAndStatus(Long userId, ApplicationStatus status);

    /**
     * Count applications by status (for dashboard stats)
     */
    long countByUserIdAndStatus(Long userId, ApplicationStatus status);

    /**
     * ✅ ADD THIS METHOD - Count total applications for a user
     */
    long countByUserId(Long userId);

    /**
     * Get upcoming interviews (for dashboard)
     */
    @Query("SELECT a FROM Application a WHERE a.userId = :userId " +
            "AND a.status = 'INTERVIEW' AND a.interviewDate > :now " +
            "ORDER BY a.interviewDate ASC")
    List<Application> findUpcomingInterviews(@Param("userId") Long userId, @Param("now") LocalDateTime now);

    /**
     * Get application statistics for dashboard
     */
    @Query("SELECT a.status, COUNT(a) FROM Application a WHERE a.userId = :userId GROUP BY a.status")
    List<Object[]> getApplicationStats(@Param("userId") Long userId);
}
