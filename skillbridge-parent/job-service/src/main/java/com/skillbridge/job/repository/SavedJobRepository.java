package com.skillbridge.job.repository;

import com.skillbridge.job.entity.SavedJob;
import com.skillbridge.job.entity.enums.JobSource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * SavedJob Repository - User bookmarks
 */
@Repository
public interface SavedJobRepository extends JpaRepository<SavedJob, Long> {

    /**
     * Get all saved jobs for a user (paginated)
     */
    Page<SavedJob> findByUserIdOrderBySavedAtDesc(Long userId, Pageable pageable);

    /**
     * Get all saved jobs for a user (list)
     */
    List<SavedJob> findByUserIdOrderBySavedAtDesc(Long userId);

    /**
     * Check if user has saved a specific job
     */
    Optional<SavedJob> findByUserIdAndJobIdentifierAndSource(Long userId, String jobIdentifier, JobSource source);

    /**
     * Check if job is saved (boolean)
     */
    boolean existsByUserIdAndJobIdentifierAndSource(Long userId, String jobIdentifier, JobSource source);

    /**
     * Count saved jobs by user
     */
    long countByUserId(Long userId);

    /**
     * Delete saved job
     */
    void deleteByUserIdAndJobIdentifierAndSource(Long userId, String jobIdentifier, JobSource source);
}
