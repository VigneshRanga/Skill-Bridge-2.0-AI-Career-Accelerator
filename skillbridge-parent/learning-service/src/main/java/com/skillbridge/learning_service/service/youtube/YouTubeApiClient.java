package com.skillbridge.learning_service.service.youtube;

import com.skillbridge.learning_service.dto.youtube.YouTubeSearchResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

@Component
@RequiredArgsConstructor
public class YouTubeApiClient {

    @Value("${youtube.api.key}")
    private String apiKey;

    @Value("${youtube.api.base-url}")
    private String baseUrl;

    @Value("${youtube.api.max-results}")
    private int maxResults;

    private final RestTemplate restTemplate = new RestTemplate();

    public YouTubeSearchResponse searchVideos(String query) {

        String url = baseUrl + "/search"
                + "?part=snippet"
                + "&type=video"
                + "&maxResults=" + maxResults
                + "&q=" + query
                + "&key=" + apiKey;

        return restTemplate.getForObject(url, YouTubeSearchResponse.class);
    }
}
