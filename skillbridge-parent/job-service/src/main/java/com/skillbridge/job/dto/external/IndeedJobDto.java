package com.skillbridge.job.dto.external;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

/**
 * IndeedJobDto - Parse Indeed Jobs API response
 *
 * Purpose: Map Indeed API format to our Job entity
 */
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class IndeedJobDto {

    @JsonProperty("jobkey")
    private String jobKey;

    @JsonProperty("jobtitle")
    private String jobTitle;

    @JsonProperty("company")
    private String company;

    @JsonProperty("city")
    private String city;

    @JsonProperty("state")
    private String state;

    @JsonProperty("country")
    private String country;

    @JsonProperty("formattedLocation")
    private String formattedLocation;

    @JsonProperty("snippet")
    private String snippet; // Job description snippet

    @JsonProperty("url")
    private String url;

    @JsonProperty("date")
    private String date; // Posted date

    @JsonProperty("salary")
    private String salary;

    @JsonProperty("jobtype")
    private String jobType;
}
