package com.oauth.auth_service.io;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ProfileResponse {

    private String UserId;
    private String name;
    private String email;
    private Boolean isAccountVerified;
}
