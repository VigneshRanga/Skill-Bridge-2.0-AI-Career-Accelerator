package com.user.user_service.repositories;

import com.user.user_service.entities.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    List<Project> findByProfileUserId(Long userId);

    @Query("SELECT p FROM Project p WHERE p.id = :id AND p.profile.userId = :userId")
    Optional<Project> findByIdAndUserId(@Param("id") Long id, @Param("userId") Long userId);

    void deleteByIdAndProfileUserId(Long id, Long userId);
}