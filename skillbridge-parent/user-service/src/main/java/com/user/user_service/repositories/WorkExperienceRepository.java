package com.user.user_service.repositories;

import com.user.user_service.entities.WorkExperience;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface WorkExperienceRepository extends JpaRepository<WorkExperience, Long> {

    List<WorkExperience> findByProfileUserId(Long userId);

    @Query("SELECT we FROM WorkExperience we WHERE we.id = :id AND we.profile.userId = :userId")
    Optional<WorkExperience> findByIdAndUserId(@Param("id") Long id, @Param("userId") Long userId);

    void deleteByIdAndProfileUserId(Long id, Long userId);
}
