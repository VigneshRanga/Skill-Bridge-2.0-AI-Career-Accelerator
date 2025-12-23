package com.skillbridge.job.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * ApplicationResponse DTO - Application History Format
 *
 * Purpose: Match exact format for Applications component
 *
 * Frontend Component: Applications (application tracking page)
 *
 * Example:
 * {
 *   id: 1,
 *   jobTitle: "Senior Frontend Developer",
 *   company: "TechCorp",
 *   location: "Remote",
 *   appliedDate: "2024-10-25",
 *   status: "Under Review",
 *   lastUpdate: "2 days ago",
 *   interviewDate: "2024-11-01",
 *   jobType: "Full-time",
 *   salary: "$120k - $160k"
 * }
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApplicationResponse {

    private Long id;
    private String jobTitle;
    private String company;
    private String location;
    private String jobType;
    private String salary;

    // ========== Status Tracking ==========
    private String status; // "Applied", "Under Review", "Interview", "Offer", "Rejected"
    private String statusIcon; // Emoji for status badge

    // ========== Dates ==========
    private LocalDateTime appliedDate; // For sorting
    private String appliedDateFormatted; // "Oct 25, 2024"
    private String lastUpdate; // "2 days ago"
    private LocalDateTime interviewDate; // If scheduled
    private String interviewDateFormatted; // "Nov 1, 2024 at 2:00 PM"

    // ========== Additional Info ==========
    private String notes; // User's notes or company feedback
    private String jobSource; // "linkedin", "indeed", "internal"
    private String externalUrl; // Link to original job posting
}
