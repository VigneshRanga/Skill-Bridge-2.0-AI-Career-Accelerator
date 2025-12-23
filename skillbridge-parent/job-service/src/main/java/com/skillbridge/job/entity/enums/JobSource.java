package com.skillbridge.job.entity.enums;

/**
 * Job source for tracking internal vs external jobs
 * Used for: routing apply actions, displaying badges, caching strategy
 */
public enum JobSource {
    INTERNAL("Internal", "🏢"),
    LINKEDIN("LinkedIn", "🔗"),
    INDEED("Indeed", "📋"),
    GLASSDOOR("Glassdoor", "🏆"),
    NAUKRI("Naukri", "🇮🇳");

    private final String displayName;
    private final String icon;

    JobSource(String displayName, String icon) {
        this.displayName = displayName;
        this.icon = icon;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getIcon() {
        return icon;
    }

    public boolean isExternal() {
        return this != INTERNAL;
    }
}
