package com.skillbridge.ai_interview_service.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "interview_answers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterviewAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id")
    @JsonIgnore
    private InterviewQuestion question;

    @Column(name = "user_answer", columnDefinition = "TEXT")
    private String userAnswerText;

    @Column(name = "score")
    private Integer score; // 0–100

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private AnswerStatus status; // GOOD, FAIR, POOR

    // For category breakdown in performance UI
    @Column(name = "technical_score")
    private Integer technicalScore;

    @Column(name = "communication_score")
    private Integer communicationScore;

    @Column(name = "problem_solving_score")
    private Integer problemSolvingScore;

    @Column(name = "code_quality_score")
    private Integer codeQualityScore;

    @Column(name = "strengths_feedback", columnDefinition = "TEXT")
    private String strengthsFeedback;

    @Column(name = "improvement_feedback", columnDefinition = "TEXT")
    private String improvementFeedback;

    @Column(name = "ai_raw_evaluation", columnDefinition = "TEXT")
    private String aiRawEvaluation; // optional full JSON for debugging

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
