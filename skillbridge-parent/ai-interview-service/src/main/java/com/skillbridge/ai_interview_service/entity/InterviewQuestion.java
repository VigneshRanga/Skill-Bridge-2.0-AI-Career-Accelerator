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
@Table(name = "interview_questions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterviewQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id")
    @JsonIgnore
    private InterviewSession session;

    @Column(name = "question_text", columnDefinition = "TEXT", nullable = false)
    private String questionText;

    // Optionally override or refine the type per question
    @Enumerated(EnumType.STRING)
    @Column(name = "type")
    private InterviewType type;

    @Column(name = "category")
    private String category; // e.g., "JavaScript", "React", "Behavioral-Ownership"

    @Column(name = "ideal_answer", columnDefinition = "TEXT")
    private String idealAnswer; // AI-generated ideal answer reference

    @Column(name = "question_order")
    private Integer orderIndex;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @OneToOne(mappedBy = "question", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private InterviewAnswer answer;

    public void setAnswer(InterviewAnswer answer) {
        if (answer != null) {
            answer.setQuestion(this);
        }
        this.answer = answer;
    }
}
