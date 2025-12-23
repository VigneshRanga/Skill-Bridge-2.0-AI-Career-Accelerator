package com.skillbridge.job.entity.enums;

/**
 * Job employment types matching frontend filters
 * Used in: Job entity, search filters, frontend JobSearch component
 */
public enum JobType {
    FULL_TIME("Full-time"),
    PART_TIME("Part-time"),
    CONTRACT("Contract"),
    INTERNSHIP("Internship"),
    REMOTE("Remote"),
    HYBRID("Hybrid");

    private final String displayName;

    JobType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
