package com.oauth.auth_service.config;

import com.oauth.auth_service.entity.AuthProvider;
import com.oauth.auth_service.entity.UserEntity;
import com.oauth.auth_service.exception.CustomAuthenticationEntryPoint;
import com.oauth.auth_service.filter.JwtRequestFilter;
import com.oauth.auth_service.oauth.CustomOAuth2UserService;
import com.oauth.auth_service.repository.UserRepository;
import com.oauth.auth_service.service.AppUserDetailsService;
import com.oauth.auth_service.util.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.UUID;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final AppUserDetailsService appUserDetailsService;
    private final JwtRequestFilter jwtRequestFilter;
    private final CustomAuthenticationEntryPoint customAuthenticationEntryPoint;
    private final CustomOAuth2UserService customOAuth2UserService;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    @Bean
    public SecurityFilterChain defaultSecurityFilterChain(HttpSecurity http) throws Exception {
        http.cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(authorizeRequests ->
                        authorizeRequests
                                .requestMatchers(
                                        "/register",
                                        "/login",
                                        "/send-reset-otp",
                                        "/forgot-password",
                                        "/logout",
                                        "/verify-otp",
                                        "/verify-reset-otp",
                                        "/reset-password/**",
                                        "/public/**",
                                        "/oauth2/**",
                                        "/login/oauth2/**",
                                        "/api/v1.0/oauth2/**",
                                        "/api/v1.0/login/oauth2/**"
                                ).permitAll()
                                .anyRequest().authenticated())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .logout(AbstractHttpConfigurer::disable)
                .addFilterBefore(jwtRequestFilter, UsernamePasswordAuthenticationFilter.class)
                .exceptionHandling(ex -> ex.authenticationEntryPoint(customAuthenticationEntryPoint))
                .oauth2Login(oauth -> oauth
                        .userInfoEndpoint(userInfo -> userInfo.userService(customOAuth2UserService))
                        .successHandler((request, response, authentication) -> {
                            handleGoogleLoginSuccess(request, response, authentication);
                        })
                        .failureHandler((request, response, exception) -> {
                            handleGoogleLoginFailure(request, response, exception);
                        })
                );
        return http.build();
    }

//    private void handleGoogleLoginSuccess(HttpServletRequest request, HttpServletResponse response,
//                                          Authentication authentication) throws IOException {
//        OAuth2User oauthUser = (OAuth2User) authentication.getPrincipal();
//
//        String email = oauthUser.getAttribute("email");
//        String name = oauthUser.getAttribute("name");
//        String picture = oauthUser.getAttribute("picture");
//
//        // ✅ FIND OR CREATE USER
//        UserEntity user = userRepository.findByEmail(email)
//                .orElseGet(() -> createGoogleUser(email, name, picture));
//
//        // ✅ UPDATED: Generate JWT token with email AND userId
//        UserDetails userDetails = appUserDetailsService.loadUserByUsername(email);
//        String jwtToken = jwtUtil.generateToken(userDetails.getUsername(), user.getId());
//
//        // ✅ Set JWT cookie
//        ResponseCookie cookie = ResponseCookie.from("jwt", jwtToken)
//                .httpOnly(true)
//                .path("/")
//                .maxAge(Duration.ofDays(1))
//                .sameSite("Strict")
//                .build();
//
//        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
//
//        // ✅ REDIRECT to frontend with user data in URL
//        String redirectURL = String.format(
//                "http://localhost:3001/oauth-callback?success=true&email=%s&name=%s&provider=GOOGLE",
//                URLEncoder.encode(email, StandardCharsets.UTF_8),
//                URLEncoder.encode(name != null ? name : "", StandardCharsets.UTF_8)
//        );
//        response.sendRedirect(redirectURL);
//    }

    private void handleGoogleLoginSuccess(HttpServletRequest request, HttpServletResponse response,
                                          Authentication authentication) throws IOException {
        OAuth2User oauthUser = (OAuth2User) authentication.getPrincipal();

        String email = oauthUser.getAttribute("email");
        String name = oauthUser.getAttribute("name");
        String picture = oauthUser.getAttribute("picture");

        // ✅ FIND OR CREATE USER
        UserEntity user = userRepository.findByEmail(email)
                .orElseGet(() -> createGoogleUser(email, name, picture));

        // ✅ Generate JWT token (SAME as email login)
        UserDetails userDetails = appUserDetailsService.loadUserByUsername(email);
        String jwtToken = jwtUtil.generateToken(userDetails.getUsername(), user.getId());

        // ✅ Set JWT cookie (optional)
        ResponseCookie cookie = ResponseCookie.from("jwt", jwtToken)
                .httpOnly(true)
                .path("/")
                .maxAge(Duration.ofDays(1))
                .sameSite("Strict")
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());

        // ✅ PERMANENT FIX: Always return token in URL for frontend
        String redirectURL = String.format(
                "http://localhost:3001/oauth-callback?success=true&email=%s&name=%s&provider=GOOGLE&token=%s&userId=%s",
                URLEncoder.encode(email, StandardCharsets.UTF_8),
                URLEncoder.encode(name != null ? name : "", StandardCharsets.UTF_8),
                URLEncoder.encode(jwtToken, StandardCharsets.UTF_8), // ✅ ALWAYS include token
                URLEncoder.encode(user.getId().toString(), StandardCharsets.UTF_8)
        );

        System.out.println("✅ Google OAuth Success - Token returned to frontend");
        response.sendRedirect(redirectURL);
    }
    private UserEntity createGoogleUser(String email, String name, String picture) {
        UserEntity newUser = UserEntity.builder()
                .email(email)
                .name(name != null ? name : email.split("@")[0])
                .userId(generateUserId())
                .provider(AuthProvider.GOOGLE)
                .providerId(email) // Use email as provider ID or get from OAuth attributes
                .isAccountVerified(true)
                .build();

        return userRepository.save(newUser);
    }

    private String generateUserId() {
        return "USER_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

//    private void handleGoogleLoginSuccess(HttpServletRequest request, HttpServletResponse response,
//                                          Authentication authentication) throws IOException {
//        OAuth2User oauthUser = (OAuth2User) authentication.getPrincipal();
//
//        String email = oauthUser.getAttribute("email");
//        String name = oauthUser.getAttribute("name");
//        String picture = oauthUser.getAttribute("picture");
//
//        // ✅ FIND OR CREATE USER
//        UserEntity user = userRepository.findByEmail(email)
//                .orElseGet(() -> createGoogleUser(email, name, picture));
//
//        // ✅ UPDATED: Generate JWT token with email AND userId
//        UserDetails userDetails = appUserDetailsService.loadUserByUsername(email);
//        String jwtToken = jwtUtil.generateToken(userDetails.getUsername(), user.getId());
//
//        // ✅ Set JWT cookie
//        ResponseCookie cookie = ResponseCookie.from("jwt", jwtToken)
//                .httpOnly(true)
//                .path("/")
//                .maxAge(Duration.ofDays(1))
//                .sameSite("Strict")
//                .build();
//
//        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
//
//        // ✅ REDIRECT to frontend with user data in URL
//        String redirectURL = String.format(
//                "http://localhost:3001/oauth-callback?success=true&email=%s&name=%s&provider=GOOGLE",
//                URLEncoder.encode(email, StandardCharsets.UTF_8),
//                URLEncoder.encode(name != null ? name : "", StandardCharsets.UTF_8)
//        );
//        response.sendRedirect(redirectURL);
//    }

    private void handleGoogleLoginFailure(HttpServletRequest request, HttpServletResponse response,
                                          Exception exception) throws IOException {
        System.out.println("❌ OAuth Failure Handler Triggered");
        System.out.println("❌ Exception Type: " + exception.getClass().getSimpleName());
        System.out.println("❌ Exception Message: " + exception.getMessage());

        // Debug the cause chain
        Throwable cause = exception.getCause();
        int depth = 0;
        while (cause != null && depth < 5) {
            System.out.println("❌ Cause " + depth + ": " + cause.getClass().getSimpleName() + " - " + cause.getMessage());
            cause = cause.getCause();
            depth++;
        }

        response.setContentType("application/json");
        response.setStatus(401);

        java.util.Map<String, Object> errorData = new java.util.HashMap<>();

        String errorMessage = "Google authentication failed";

        if (exception.getMessage() != null && !exception.getMessage().isEmpty()) {
            errorMessage = exception.getMessage();
        } else if (exception.getCause() != null && exception.getCause().getMessage() != null) {
            errorMessage = exception.getCause().getMessage();
        }

        errorData.put("success", false);
        errorData.put("error", errorMessage);

        String jsonError = new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(errorData);
        response.getWriter().write(jsonError);
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsFilter corsFilter() {
        return new CorsFilter(corsConfigurationSource());
    }

    private CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of(
                "http://localhost:5173",
                "http://localhost:3001",
                "http://127.0.0.1:3001"
        ));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        config.setAllowedHeaders(List.of(
                "Authorization",
                "Content-Type",
                "Accept",
                "X-Requested-With"
        ));
        config.setExposedHeaders(List.of(
                "Authorization",
                "Content-Type"
        ));
        config.setAllowCredentials(true);
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public AuthenticationManager authenticationManager() {
        DaoAuthenticationProvider authenticationProvider = new DaoAuthenticationProvider();
        authenticationProvider.setUserDetailsService(appUserDetailsService);
        authenticationProvider.setPasswordEncoder(passwordEncoder());
        return new ProviderManager(authenticationProvider);
    }
}