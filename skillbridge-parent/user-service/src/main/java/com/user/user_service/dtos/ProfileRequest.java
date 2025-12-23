package com.user.user_service.dtos;

import jakarta.validation.constraints.Size;
import lombok.Data;
import java.util.ArrayList;
import java.util.List;

@Data
public class ProfileRequest {
    @Size(max = 500, message = "Bio must not exceed 500 characters")
    private String bio;
    private String phone;
    private String location;
    private String githubUrl;
    private String linkedinUrl;
    private String portfolioUrl;
    private List<String> skills = new ArrayList<>();
}
