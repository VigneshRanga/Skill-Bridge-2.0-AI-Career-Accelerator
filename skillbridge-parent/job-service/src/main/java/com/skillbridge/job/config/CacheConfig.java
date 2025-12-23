//package com.skillbridge.job.config;
//
//import org.springframework.cache.CacheManager;
//import org.springframework.cache.annotation.EnableCaching;
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Configuration;
//import org.springframework.data.redis.cache.RedisCacheConfiguration;
//import org.springframework.data.redis.cache.RedisCacheManager;
//import org.springframework.data.redis.connection.RedisConnectionFactory;
//import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
//import org.springframework.data.redis.serializer.RedisSerializationContext;
//import org.springframework.data.redis.serializer.StringRedisSerializer;
//
//import java.time.Duration;
//
///**
// * Redis Cache Configuration
// * Purpose: Cache external job API results for 15 minutes to:
// * - Reduce API quota usage (LinkedIn/Indeed have rate limits)
// * - Improve response time (external APIs can be slow)
// * - Handle API failures gracefully (serve cached data)
// */
//@Configuration
//@EnableCaching
//public class CacheConfig {
//
//    /**
//     * Configure Redis Cache Manager with TTL and serialization
//     */
//    @Bean
//    public CacheManager cacheManager(RedisConnectionFactory connectionFactory) {
//        RedisCacheConfiguration config = RedisCacheConfiguration.defaultCacheConfig()
//                .entryTtl(Duration.ofMinutes(15)) // Cache external jobs for 15 min
//                .serializeKeysWith(
//                        RedisSerializationContext.SerializationPair.fromSerializer(new StringRedisSerializer())
//                )
//                .serializeValuesWith(
//                        RedisSerializationContext.SerializationPair.fromSerializer(new GenericJackson2JsonRedisSerializer())
//                )
//                .disableCachingNullValues(); // Don't cache null/empty results
//
//        return RedisCacheManager.builder(connectionFactory)
//                .cacheDefaults(config)
//                .transactionAware() // Support Spring transactions
//                .build();
//    }
//
//    /**
//     * Cache names used in @Cacheable annotations:
//     * - "externalJobs" → LinkedIn/Indeed/Glassdoor job listings
//     * - "userProfiles" → User Service profile data (shorter TTL)
//     * - "jobMatches" → Pre-computed match scores
//     */
//    public static class CacheNames {
//        public static final String EXTERNAL_JOBS = "externalJobs";
//        public static final String USER_PROFILES = "userProfiles";
//        public static final String JOB_MATCHES = "jobMatches";
//    }
//}

package com.skillbridge.job.config;

import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableCaching
public class CacheConfig {

    @Bean
    public CacheManager cacheManager() {
        return new ConcurrentMapCacheManager(
                "externalJobs",
                "userProfiles",
                "jobMatches"
        );
    }
}

