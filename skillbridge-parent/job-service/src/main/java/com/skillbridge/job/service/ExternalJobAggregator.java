package com.skillbridge.job.service;

import com.skillbridge.job.dto.external.IndeedJobDto;
import com.skillbridge.job.dto.external.LinkedInJobDto;
import com.skillbridge.job.dto.request.JobSearchRequest;
import com.skillbridge.job.entity.Job;
import com.skillbridge.job.entity.enums.ExperienceLevel;
import com.skillbridge.job.entity.enums.JobSource;
import com.skillbridge.job.entity.enums.JobType;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;

/**
 * ExternalJobAggregator - Fetch jobs from external APIs
 *
 * Purpose: Aggregate jobs from LinkedIn, Indeed, Glassdoor in parallel
 *
 * Features:
 * - Parallel API calls for speed
 * - 15-minute caching to reduce quota usage
 * - Graceful degradation (if one API fails, others continue)
 * - Transform external formats to unified Job entities
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ExternalJobAggregator {

    @Qualifier("linkedInWebClient")
    private final WebClient linkedInWebClient;

    @Qualifier("indeedWebClient")
    private final WebClient indeedWebClient;

    @Value("${job.api.linkedin.enabled}")
    private boolean linkedInEnabled;

    @Value("${job.api.indeed.enabled}")
    private boolean indeedEnabled;

    @Value("${job.api.linkedin.client-id}")
    private String linkedInClientId;

    @Value("${job.api.indeed.publisher-id}")
    private String indeedPublisherId;

    /**
     * Fetch jobs from all enabled external sources in parallel
     * Cached for 15 minutes
     */
    @Cacheable(value = "externalJobs", key = "#request.query + '_' + #request.location",
            unless = "#result.isEmpty()")
    public List<Job> fetchAllExternalJobs(JobSearchRequest request) {
        log.info("🌐 Fetching external jobs for query: {} in {}",
                request.getQuery(), request.getLocation());

        List<CompletableFuture<List<Job>>> futures = new ArrayList<>();

        // Fetch from LinkedIn
        if (linkedInEnabled) {
            futures.add(fetchLinkedInJobsAsync(request));
        }

        // Fetch from Indeed
        if (indeedEnabled) {
            futures.add(fetchIndeedJobsAsync(request));
        }

        // Wait for all to complete and merge results
        List<Job> allJobs = futures.stream()
                .map(CompletableFuture::join)
                .flatMap(List::stream)
                .collect(Collectors.toList());

        log.info("✅ Fetched {} external jobs total", allJobs.size());
        return allJobs;
    }

    /**
     * Fetch LinkedIn jobs asynchronously
     */
    @Async("taskExecutor")
    public CompletableFuture<List<Job>> fetchLinkedInJobsAsync(JobSearchRequest request) {
        return CompletableFuture.supplyAsync(() -> {
            try {
                log.debug("🔗 Fetching LinkedIn jobs...");

                // Build LinkedIn API request
                Map<String, Object> params = new HashMap<>();
                params.put("keywords", request.getQuery());
                params.put("location", request.getLocation());
                params.put("client_id", linkedInClientId);

                List<LinkedInJobDto> linkedInJobs = linkedInWebClient
                        .get()
                        .uri(uriBuilder -> {
                            uriBuilder.path("/v2/jobSearch");
                            params.forEach(uriBuilder::queryParam);
                            return uriBuilder.build();
                        })
                        .retrieve()
                        .bodyToFlux(LinkedInJobDto.class)
                        .collectList()
                        .block();

                if (linkedInJobs == null || linkedInJobs.isEmpty()) {
                    log.warn("⚠️ LinkedIn API returned no jobs");
                    return Collections.emptyList();
                }

                // Transform to Job entities
                List<Job> jobs = linkedInJobs.stream()
                        .map(this::transformLinkedInJob)
                        .collect(Collectors.toList());

                log.info("✅ LinkedIn: Fetched {} jobs", jobs.size());
                return jobs;

            } catch (Exception e) {
                log.error("❌ LinkedIn API error: {}", e.getMessage());
                return Collections.emptyList(); // Graceful degradation
            }
        });
    }

    /**
     * Fetch Indeed jobs asynchronously
     */
    @Async("taskExecutor")
    public CompletableFuture<List<Job>> fetchIndeedJobsAsync(JobSearchRequest request) {
        return CompletableFuture.supplyAsync(() -> {
            try {
                log.debug("📋 Fetching Indeed jobs...");

                Map<String, Object> params = new HashMap<>();
                params.put("publisher", indeedPublisherId);
                params.put("q", request.getQuery());
                params.put("l", request.getLocation());
                params.put("format", "json");
                params.put("v", "2");

                List<IndeedJobDto> indeedJobs = indeedWebClient
                        .get()
                        .uri(uriBuilder -> {
                            uriBuilder.path("/apisearch");
                            params.forEach(uriBuilder::queryParam);
                            return uriBuilder.build();
                        })
                        .retrieve()
                        .bodyToFlux(IndeedJobDto.class)
                        .collectList()
                        .block();

                if (indeedJobs == null || indeedJobs.isEmpty()) {
                    log.warn("⚠️ Indeed API returned no jobs");
                    return Collections.emptyList();
                }

                // Transform to Job entities
                List<Job> jobs = indeedJobs.stream()
                        .map(this::transformIndeedJob)
                        .collect(Collectors.toList());

                log.info("✅ Indeed: Fetched {} jobs", jobs.size());
                return jobs;

            } catch (Exception e) {
                log.error("❌ Indeed API error: {}", e.getMessage());
                return Collections.emptyList();
            }
        });
    }

    // ========== Transformation Methods ==========

    /**
     * Transform LinkedIn job format to unified Job entity
     */
    private Job transformLinkedInJob(LinkedInJobDto dto) {
        return Job.builder()
                .title(dto.getTitle())
                .company(dto.getCompany() != null ? dto.getCompany().getName() : "Unknown")
                .location(dto.getLocation())
                .description(dto.getDescription())
                .jobType(mapEmploymentType(dto.getEmploymentType()))
                .experienceLevel(mapSeniorityLevel(dto.getSeniorityLevel()))
                .source(JobSource.LINKEDIN)
                .externalJobId("LINKEDIN_" + dto.getId())
                .externalUrl(dto.getApplyUrl())
                .isExternal(true)
                .companyLogoUrl(dto.getCompany() != null ? dto.getCompany().getLogo() : null)
                .postedDate(parseLinkedInDate(dto.getPostedAt()))
                .isActive(true)
                .createdAt(LocalDateTime.now())
                .build();
    }

    /**
     * Transform Indeed job format to unified Job entity
     */
    private Job transformIndeedJob(IndeedJobDto dto) {
        String location = dto.getFormattedLocation() != null
                ? dto.getFormattedLocation()
                : dto.getCity() + ", " + dto.getState();

        return Job.builder()
                .title(dto.getJobTitle())
                .company(dto.getCompany())
                .location(location)
                .description(dto.getSnippet())
                .salaryRange(dto.getSalary())
                .jobType(mapIndeedJobType(dto.getJobType()))
                .source(JobSource.INDEED)
                .externalJobId("INDEED_" + dto.getJobKey())
                .externalUrl(dto.getUrl())
                .isExternal(true)
                .postedDate(parseIndeedDate(dto.getDate()))
                .isActive(true)
                .createdAt(LocalDateTime.now())
                .build();
    }

    // ========== Helper Methods ==========

    private JobType mapEmploymentType(String type) {
        if (type == null) return JobType.FULL_TIME;
        return switch (type.toUpperCase()) {
            case "FULL_TIME", "FULLTIME" -> JobType.FULL_TIME;
            case "PART_TIME", "PARTTIME" -> JobType.PART_TIME;
            case "CONTRACT" -> JobType.CONTRACT;
            case "INTERNSHIP" -> JobType.INTERNSHIP;
            default -> JobType.FULL_TIME;
        };
    }

    private ExperienceLevel mapSeniorityLevel(String level) {
        if (level == null) return ExperienceLevel.MID;
        return switch (level.toUpperCase()) {
            case "ENTRY_LEVEL", "ENTRY" -> ExperienceLevel.ENTRY;
            case "MID_SENIOR_LEVEL", "MID", "ASSOCIATE" -> ExperienceLevel.MID;
            case "DIRECTOR", "EXECUTIVE", "SENIOR" -> ExperienceLevel.SENIOR;
            default -> ExperienceLevel.MID;
        };
    }

    private JobType mapIndeedJobType(String type) {
        if (type == null) return JobType.FULL_TIME;
        return switch (type.toLowerCase()) {
            case "fulltime", "full-time" -> JobType.FULL_TIME;
            case "parttime", "part-time" -> JobType.PART_TIME;
            case "contract" -> JobType.CONTRACT;
            case "temporary" -> JobType.CONTRACT;
            default -> JobType.FULL_TIME;
        };
    }

    private LocalDateTime parseLinkedInDate(String dateStr) {
        try {
            return LocalDateTime.parse(dateStr, DateTimeFormatter.ISO_DATE_TIME);
        } catch (Exception e) {
            return LocalDateTime.now().minusDays(1);
        }
    }

    private LocalDateTime parseIndeedDate(String dateStr) {
        try {
            return LocalDateTime.parse(dateStr, DateTimeFormatter.ISO_DATE_TIME);
        } catch (Exception e) {
            return LocalDateTime.now().minusDays(1);
        }
    }
}
