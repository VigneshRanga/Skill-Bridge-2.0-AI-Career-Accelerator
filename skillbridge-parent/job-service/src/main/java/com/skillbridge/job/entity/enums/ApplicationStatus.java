package com.skillbridge.job.entity.enums;

/**
 * Application lifecycle status
 * Matches frontend Applications component status badges
 * Flow: APPLIED → UNDER_REVIEW → INTERVIEW → OFFER/REJECTED
 */
public enum ApplicationStatus {
    APPLIED("Applied", "🟢"),
    UNDER_REVIEW("Under Review", "🟡"),
    INTERVIEW("Interview Scheduled", "🔵"),
    OFFER("Offer Received", "🟢"),
    REJECTED("Rejected", "🔴"),
    WITHDRAWN("Withdrawn", "⚪");

    private final String displayName;
    private final String icon;

    ApplicationStatus(String displayName, String icon) {
        this.displayName = displayName;
        this.icon = icon;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getIcon() {
        return icon;
    }
}
