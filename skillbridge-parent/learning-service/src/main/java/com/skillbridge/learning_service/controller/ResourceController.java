package com.skillbridge.learning_service.controller;

import com.skillbridge.learning_service.entity.LearningResource;
import com.skillbridge.learning_service.service.ResourceCatalogService;
import com.skillbridge.learning_service.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/learning/resources") // This becomes /api/v1.0/learning/resources
@RequiredArgsConstructor
public class ResourceController {

    private final ResourceCatalogService resourceService;

    @GetMapping
    public ApiResponse<List<LearningResource>> getResources(@RequestParam String skill) {
        List<LearningResource> resources = resourceService.getResourcesForSkill(skill);
        return ApiResponse.<List<LearningResource>>builder()
                .success(true)
                .message("Resources fetched")
                .data(resources)
                .statusCode(200)
                .build();
    }

    @GetMapping("/{id}")
    public ApiResponse<LearningResource> getResource(@PathVariable Long id) {
        LearningResource res = resourceService.getResource(id);
        return ApiResponse.<LearningResource>builder()
                .success(true)
                .message("Resource fetched")
                .data(res)
                .statusCode(200)
                .build();
    }
}