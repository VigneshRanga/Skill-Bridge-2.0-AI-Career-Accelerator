package com.oauth.auth_service.oauth;

import com.oauth.auth_service.entity.AuthProvider;
import com.oauth.auth_service.entity.UserEntity;
import com.oauth.auth_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import jakarta.transaction.Transactional;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final UserRepository userRepository;

    @Override
    @Transactional
    public OAuth2User loadUser(OAuth2UserRequest userRequest) {
        System.out.println("✅ CustomOAuth2UserService called!"); // Debug line

        OAuth2User oAuth2User = super.loadUser(userRequest);

       // String provider = "GOOGLE";  // we only allow Google here
        String providerId = oAuth2User.getAttribute("sub"); // Google's unique ID
        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");

        System.out.println("✅ Google user data - Email: " + email + ", Name: " + name); // Debug line

        if (email == null) {
            throw new OAuth2AuthenticationException("Google account does not provide an email.");
        }

        Optional<UserEntity> userOpt = userRepository.findByEmail(email);
        UserEntity user;

        if (userOpt.isPresent()) {
            user = userOpt.get();
            System.out.println("✅ Existing user found: " + user.getEmail()); // Debug line
            System.out.println("✅ Existing user provider: " + user.getProvider());
            // 🚨 Rule: must use same provider always
            if (!user.getProvider().equals(AuthProvider.GOOGLE)) {
                System.out.println("🚨 PROVIDER CONFLICT DETECTED!");
                System.out.println("🚨 User provider: " + user.getProvider());
                System.out.println("🚨 Required provider: GOOGLE");

                String errorMessage = "This email is already registered with " + user.getProvider() +
                        " authentication. Please login using your email and password.";
                System.out.println("🚨 THROWING EXCEPTION: " + errorMessage);

                throw new org.springframework.security.authentication.AuthenticationServiceException(errorMessage);
            }

            // update name if changed
            if (name != null && !name.equals(user.getName())) {
                user.setName(name);
                userRepository.save(user);
                System.out.println("✅ Updated user name"); // Debug line
            }

        } else {
            // first time Google login → create user
            user = UserEntity.builder()
                    .userId(generateUserId())
                    .name(name)
                    .email(email)
                    .provider(AuthProvider.GOOGLE)
                    .providerId(providerId)
                    .isAccountVerified(true) // Google users are verified
                    .password(null)
                    .build();
            userRepository.save(user);
            System.out.println("✅ New Google user created: " + email); // Debug line
        }

        return oAuth2User;
    }
    private String generateUserId() {
        return "USER_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}

