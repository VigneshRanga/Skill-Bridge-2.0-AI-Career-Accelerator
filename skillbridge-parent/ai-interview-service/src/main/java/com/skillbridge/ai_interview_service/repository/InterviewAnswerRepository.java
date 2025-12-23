package com.skillbridge.ai_interview_service.repository;

import com.skillbridge.ai_interview_service.entity.InterviewAnswer;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InterviewAnswerRepository extends JpaRepository<InterviewAnswer, Long> {
}
