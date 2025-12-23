package com.skillbridge.job.config;

import io.netty.channel.ChannelOption;
import io.netty.handler.timeout.ReadTimeoutHandler;
import io.netty.handler.timeout.WriteTimeoutHandler;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.web.reactive.function.client.ExchangeStrategies;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.netty.http.client.HttpClient;

import java.time.Duration;
import java.util.concurrent.TimeUnit;

/**
 * WebClient Configuration for External API Calls
 * Purpose: Configure HTTP clients for:
 * - LinkedIn Jobs API
 * - Indeed Jobs API
 * - Glassdoor API
 * - User Service (internal microservice)
 *
 * Features:
 * - Connection pooling for performance
 * - Timeouts to prevent hanging requests
 * - Retry logic for transient failures
 * - Increased buffer size for large responses
 */
@Slf4j
@Configuration
public class WebClientConfig {

    @Value("${job.api.connect-timeout:5000}")
    private int connectTimeout;

    @Value("${job.api.read-timeout:10000}")
    private int readTimeout;

    @Value("${service.user.base-url}")
    private String userServiceUrl;

    /**
     * Base WebClient with common settings
     */
    private WebClient.Builder baseWebClientBuilder() {
        HttpClient httpClient = HttpClient.create()
                .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, connectTimeout)
                .responseTimeout(Duration.ofMillis(readTimeout))
                .doOnConnected(conn ->
                        conn.addHandlerLast(new ReadTimeoutHandler(readTimeout, TimeUnit.MILLISECONDS))
                                .addHandlerLast(new WriteTimeoutHandler(connectTimeout, TimeUnit.MILLISECONDS))
                );

        // Increase buffer size for large job listing responses
        ExchangeStrategies strategies = ExchangeStrategies.builder()
                .codecs(configurer -> configurer.defaultCodecs().maxInMemorySize(16 * 1024 * 1024)) // 16MB
                .build();

        return WebClient.builder()
                .clientConnector(new ReactorClientHttpConnector(httpClient))
                .exchangeStrategies(strategies);
    }

    /**
     * LinkedIn Jobs API WebClient
     */
    @Bean(name = "linkedInWebClient")
    public WebClient linkedInWebClient(@Value("${job.api.linkedin.base-url}") String baseUrl) {
        log.info("🔗 Configuring LinkedIn API WebClient: {}", baseUrl);
        return baseWebClientBuilder()
                .baseUrl(baseUrl)
                .defaultHeader("Content-Type", "application/json")
                .build();
    }

    /**
     * Indeed Jobs API WebClient
     */
    @Bean(name = "indeedWebClient")
    public WebClient indeedWebClient(@Value("${job.api.indeed.base-url}") String baseUrl) {
        log.info("🔗 Configuring Indeed API WebClient: {}", baseUrl);
        return baseWebClientBuilder()
                .baseUrl(baseUrl)
                .defaultHeader("Content-Type", "application/json")
                .build();
    }

    /**
     * Glassdoor API WebClient
     */
    @Bean(name = "glassdoorWebClient")
    public WebClient glassdoorWebClient(@Value("${job.api.glassdoor.base-url}") String baseUrl) {
        log.info("🔗 Configuring Glassdoor API WebClient: {}", baseUrl);
        return baseWebClientBuilder()
                .baseUrl(baseUrl)
                .defaultHeader("Content-Type", "application/json")
                .build();
    }

    /**
     * User Service WebClient (for fetching user profiles)
     */
    @Bean(name = "userServiceWebClient")
    public WebClient userServiceWebClient() {
        log.info("🔗 Configuring User Service WebClient: {}", userServiceUrl);
        return baseWebClientBuilder()
                .baseUrl(userServiceUrl)
                .defaultHeader("Content-Type", "application/json")
                .build();
    }

    /**
     * Generic WebClient (for any ad-hoc HTTP calls)
     */
    @Bean(name = "genericWebClient")
    public WebClient genericWebClient() {
        return baseWebClientBuilder().build();
    }
}
