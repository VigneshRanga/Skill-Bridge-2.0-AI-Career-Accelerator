package com.user.user_service.dtos;

import lombok.Data;
import java.util.ArrayList;
import java.util.List;

@Data
public class SkillsRequest {
    private List<String> skills = new ArrayList<>();
}

