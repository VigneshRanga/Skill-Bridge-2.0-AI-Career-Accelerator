package com.skillbridge.ai_interview_service.repository;

import com.skillbridge.ai_interview_service.entity.InterviewQuestion;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InterviewQuestionRepository extends JpaRepository<InterviewQuestion, Long> {
}
