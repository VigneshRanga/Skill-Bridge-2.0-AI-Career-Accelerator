package com.skillbridge.learning_service.service;

import com.skillbridge.learning_service.entity.LearningResource;
import com.skillbridge.learning_service.entity.ResourceType;
import com.skillbridge.learning_service.repository.LearningResourceRepository;
import com.skillbridge.learning_service.service.youtube.YouTubeApiClient;
import com.skillbridge.learning_service.dto.youtube.YouTubeSearchResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ResourceCatalogService {

    private final LearningResourceRepository resourceRepo;
    private final YouTubeApiClient youtubeClient;

    // ✅ NOW AUTO-FETCHES FROM YOUTUBE IF DB IS EMPTY
    public List<LearningResource> getResourcesForSkill(String skill) {

        List<LearningResource> existing = resourceRepo.findBySkillNameIgnoreCaseOrderByQualityScoreDesc(skill);

        if (!existing.isEmpty()) {
            return existing;
        }

        // ✅ Fetch from YouTube dynamically
        YouTubeSearchResponse response = youtubeClient.searchVideos(skill + " tutorial");

        for (YouTubeSearchResponse.Item item : response.getItems()) {

            String videoId = item.getId().getVideoId();

            boolean alreadyExists = resourceRepo
                    .findBySkillNameAndProviderResourceId(skill, videoId)
                    .isPresent();

            if (alreadyExists) continue;

            LearningResource resource = LearningResource.builder()
                    .skillName(skill)
                    .title(item.getSnippet().getTitle())
                    .url("https://www.youtube.com/watch?v=" + videoId)
                    .thumbnailUrl(item.getSnippet().getThumbnails().getHigh().getUrl())
                    .resourceType(ResourceType.VIDEO)
                    .qualityScore(4.5)
                    .provider("YOUTUBE")
                    .providerResourceId(videoId)
                    .build();

            resourceRepo.save(resource);
        }

        return resourceRepo.findBySkillNameIgnoreCaseOrderByQualityScoreDesc(skill);
    }

    public LearningResource getResource(Long id) {
        return resourceRepo.findById(id).orElse(null);
    }
}
