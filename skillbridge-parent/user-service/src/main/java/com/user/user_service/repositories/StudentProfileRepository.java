package com.user.user_service.repositories;

import com.user.user_service.entities.StudentProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long> {

    Optional<StudentProfile> findByUserId(Long userId);
    boolean existsByUserId(Long userId);
    void deleteByUserId(Long userId);

    @Query("SELECT p.skills FROM StudentProfile p WHERE p.userId = :userId")
    Optional<List<String>> findSkillsByUserId(@Param("userId") Long userId);

    // NEW: Query methods for career fields
    @Query("SELECT p.targetRole FROM StudentProfile p WHERE p.userId = :userId")
    Optional<String> findTargetRoleByUserId(@Param("userId") Long userId);

    @Query("SELECT p.experienceLevel FROM StudentProfile p WHERE p.userId = :userId")
    Optional<String> findExperienceLevelByUserId(@Param("userId") Long userId);

    @Query("SELECT p FROM StudentProfile p WHERE p.targetRole = :targetRole")
    List<StudentProfile> findByTargetRole(@Param("targetRole") String targetRole);

    @Query("SELECT p FROM StudentProfile p WHERE p.experienceLevel = :experienceLevel")
    List<StudentProfile> findByExperienceLevel(@Param("experienceLevel") String experienceLevel);

    @Query("SELECT p FROM StudentProfile p WHERE :location MEMBER OF p.preferredLocations")
    List<StudentProfile> findByPreferredLocationsContaining(@Param("location") String location);

    @Query("SELECT p FROM StudentProfile p WHERE :company MEMBER OF p.targetCompanies")
    List<StudentProfile> findByTargetCompaniesContaining(@Param("company") String company);

    @Query("SELECT p FROM StudentProfile p WHERE p.salaryExpectations <= :maxSalary")
    List<StudentProfile> findBySalaryExpectationsLessThanEqual(@Param("maxSalary") Integer maxSalary);

    @Query("SELECT p FROM StudentProfile p WHERE p.workPreferences = :workPreference")
    List<StudentProfile> findByWorkPreferences(@Param("workPreference") String workPreference);

    // Advanced queries for analytics and matching
    @Query("SELECT DISTINCT p.targetRole FROM StudentProfile p WHERE p.targetRole IS NOT NULL")
    List<String> findAllDistinctTargetRoles();

    @Query("SELECT COUNT(p) FROM StudentProfile p WHERE p.targetRole IS NOT NULL")
    Long countProfilesWithTargetRole();

    @Query("SELECT p FROM StudentProfile p WHERE p.targetRole IS NOT NULL AND p.skills IS NOT EMPTY")
    List<StudentProfile> findProfilesReadyForSkillGapAnalysis();
}