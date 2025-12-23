package com.skillbridge.job.entity.enums;

/**
 * Experience level required for jobs
 * Used in: Job matching algorithm, frontend experience filter
 */
public enum ExperienceLevel {
    ENTRY("Entry Level", 0, 2),
    MID("Mid Level", 2, 5),
    SENIOR("Senior Level", 5, 10),
    LEAD("Lead/Principal", 10, 999);

    private final String displayName;
    private final int minYears;
    private final int maxYears;

    ExperienceLevel(String displayName, int minYears, int maxYears) {
        this.displayName = displayName;
        this.minYears = minYears;
        this.maxYears = maxYears;
    }

    public String getDisplayName() {
        return displayName;
    }

    public int getMinYears() {
        return minYears;
    }

    public int getMaxYears() {
        return maxYears;
    }

    /**
     * Match user's years of experience to job level
     */
    public static ExperienceLevel fromYears(int years) {
        if (years < 2) return ENTRY;
        if (years < 5) return MID;
        if (years < 10) return SENIOR;
        return LEAD;
    }
}
