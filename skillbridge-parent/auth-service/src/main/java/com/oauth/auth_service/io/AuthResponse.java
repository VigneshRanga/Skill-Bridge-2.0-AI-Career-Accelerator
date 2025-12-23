package com.oauth.auth_service.io;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AuthResponse {
    private String name;
    private String email;
    private String token;

}
