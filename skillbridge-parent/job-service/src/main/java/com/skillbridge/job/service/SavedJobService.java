package com.skillbridge.job.service;

import com.skillbridge.job.dto.response.JobResponse;
import com.skillbridge.job.entity.Job;
import com.skillbridge.job.entity.SavedJob;
import com.skillbridge.job.entity.enums.JobSource;
import com.skillbridge.job.exception.ResourceNotFoundException;
import com.skillbridge.job.repository.JobRepository;
import com.skillbridge.job.repository.SavedJobRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class SavedJobService {

    private final SavedJobRepository savedJobRepository;
    private final JobRepository jobRepository;
    private final JobService jobService;

    // ✅ FIX: @Lazy breaks circular dependency
    public SavedJobService(SavedJobRepository savedJobRepository,
                           JobRepository jobRepository,
                           @Lazy JobService jobService) {
        this.savedJobRepository = savedJobRepository;
        this.jobRepository = jobRepository;
        this.jobService = jobService;
    }

    @Transactional
    public SavedJob saveJob(Long userId, String jobIdentifier, JobSource source) {
        log.info("💾 Saving job {} from {} for user {}", jobIdentifier, source, userId);

        if (savedJobRepository.existsByUserIdAndJobIdentifierAndSource(userId, jobIdentifier, source)) {
            throw new IllegalStateException("Job already saved");
        }

        Job job = getJobDetails(jobIdentifier, source);

        SavedJob savedJob = SavedJob.builder()
                .userId(userId)
                .jobIdentifier(jobIdentifier)
                .source(source)
                .jobTitle(job != null ? job.getTitle() : null)
                .company(job != null ? job.getCompany() : null)
                .location(job != null ? job.getLocation() : null)
                .salaryRange(job != null ? job.getSalaryRange() : null)
                .build();

        return savedJobRepository.save(savedJob);
    }

    @Transactional
    public void unsaveJob(Long userId, String jobIdentifier, JobSource source) {
        SavedJob savedJob = savedJobRepository
                .findByUserIdAndJobIdentifierAndSource(userId, jobIdentifier, source)
                .orElseThrow(() -> new ResourceNotFoundException("Saved job not found"));
        savedJobRepository.delete(savedJob);
    }

    public List<JobResponse> getSavedJobs(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<SavedJob> savedJobs = savedJobRepository.findByUserIdOrderBySavedAtDesc(userId, pageable);

        return savedJobs.stream()
                .map(savedJob -> {
                    Job job = getJobDetails(savedJob.getJobIdentifier(), savedJob.getSource());
                    return job != null ? jobService.convertToJobResponse(job, userId) : null;
                })
                .filter(job -> job != null)
                .collect(Collectors.toList());
    }

    public boolean isJobSaved(Long userId, String jobIdentifier, JobSource source) {
        return savedJobRepository.existsByUserIdAndJobIdentifierAndSource(userId, jobIdentifier, source);
    }

    public long countSavedJobs(Long userId) {
        return savedJobRepository.countByUserId(userId);
    }

    // ✅ FIX: Handle both "1" and "INTERNAL_1" formats
    private Job getJobDetails(String jobIdentifier, JobSource source) {
        try {
            if (source == JobSource.INTERNAL) {
                String numericId = jobIdentifier.startsWith("INTERNAL_")
                        ? jobIdentifier.replace("INTERNAL_", "")
                        : jobIdentifier;
                Long jobId = Long.parseLong(numericId);
                return jobRepository.findById(jobId).orElse(null);
            } else {
                return jobRepository.findByExternalJobId(jobIdentifier).orElse(null);
            }
        } catch (Exception e) {
            log.error("❌ Failed to get job: {}", e.getMessage());
            return null;
        }
    }
}
