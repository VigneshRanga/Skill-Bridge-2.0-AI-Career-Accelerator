package com.skillbridge.job.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;

/**
 * General Application Configuration
 * Purpose: Configure beans for:
 * - JSON serialization/deserialization
 * - Async task execution (for background jobs like fetching external APIs in parallel)
 */
@Configuration
@EnableAsync
public class AppConfig {

    /**
     * ObjectMapper for JSON handling
     * Configured to handle Java 8+ date/time types
     */
    @Bean
    public ObjectMapper objectMapper() {
        ObjectMapper mapper = new ObjectMapper();
        mapper.registerModule(new JavaTimeModule());
        return mapper;
    }

    /**
     * Async Task Executor
     * Used for parallel external API calls:
     * - Fetch LinkedIn, Indeed, Glassdoor jobs simultaneously
     * - Background job syncing
     */
    @Bean(name = "taskExecutor")
    public Executor taskExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(5); // Min threads
        executor.setMaxPoolSize(10); // Max threads
        executor.setQueueCapacity(100); // Queue size
        executor.setThreadNamePrefix("job-async-");
        executor.initialize();
        return executor;
    }
}
