package com.user.user_service.repositories;

import com.user.user_service.entities.Education;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface EducationRepository extends JpaRepository<Education, Long> {

    List<Education> findByProfileUserId(Long userId);

    @Query("SELECT e FROM Education e WHERE e.id = :id AND e.profile.userId = :userId")
    Optional<Education> findByIdAndUserId(@Param("id") Long id, @Param("userId") Long userId);

    void deleteByIdAndProfileUserId(Long id, Long userId);
}
