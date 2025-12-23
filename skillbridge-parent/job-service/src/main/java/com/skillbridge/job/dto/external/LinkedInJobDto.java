package com.skillbridge.job.dto.external;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

/**
 * LinkedInJobDto - Parse LinkedIn Jobs API response
 *
 * Purpose: Map LinkedIn API format to our Job entity
 *
 * Note: Actual LinkedIn API fields may vary; adjust as needed
 */
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class LinkedInJobDto {

    @JsonProperty("id")
    private String id;

    @JsonProperty("title")
    private String title;

    @JsonProperty("company")
    private CompanyInfo company;

    @JsonProperty("location")
    private String location;

    @JsonProperty("description")
    private String description;

    @JsonProperty("employment_type")
    private String employmentType;

    @JsonProperty("seniority_level")
    private String seniorityLevel;

    @JsonProperty("industries")
    private List<String> industries;

    @JsonProperty("job_functions")
    private List<String> jobFunctions;

    @JsonProperty("apply_url")
    private String applyUrl;

    @JsonProperty("posted_at")
    private String postedAt;

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class CompanyInfo {
        private String name;
        private String logo;
        private String url;
    }
}
