package com.skillbridge.learning_service.config;

import com.skillbridge.learning_service.util.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;
import java.util.List;

@Component
public class JwtRequestFilter extends OncePerRequestFilter {

    private static final Logger logger = LoggerFactory.getLogger(JwtRequestFilter.class);

    @Autowired
    private JwtUtil jwtUtil;

    // Public endpoints that don't require JWT validation
    private static final List<String> PUBLIC_PATHS = List.of(
            "/health",
            "/debug/",
            "/test/",
            "/actuator/",
            "/error"
    );

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        final String requestURI = request.getRequestURI();
        logger.debug("JWT Filter - Processing request: {}", requestURI);

        // Skip JWT validation for public endpoints
        if (isPublicEndpoint(requestURI)) {
            logger.debug("JWT Filter - Skipping public endpoint: {}", requestURI);
            filterChain.doFilter(request, response);
            return;
        }

        String header = request.getHeader("Authorization");
        String token = null;

        if (StringUtils.hasText(header) && header.startsWith("Bearer ")) {
            token = header.substring(7);
            logger.debug("JWT Filter - Token extracted");
        }

        if (token != null && jwtUtil.validateToken(token)) {
            try {
                String email = jwtUtil.extractEmail(token);
                Long userId = jwtUtil.extractUserId(token);

                logger.info("JWT Filter - Setting authentication for user: {}, ID: {}", email, userId);

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                email,
                                null,
                                Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
                        );

                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authentication);

                logger.debug("JWT Filter - Authentication successfully set in SecurityContext");

            } catch (Exception e) {
                logger.error("JWT Filter - Error setting authentication: {}", e.getMessage());
                SecurityContextHolder.clearContext();
            }
        } else {
            logger.warn("JWT Filter - No valid token found for secured endpoint: {}", requestURI);
        }

        filterChain.doFilter(request, response);
    }

    private boolean isPublicEndpoint(String requestURI) {
        // Remove context path to get the actual mapping
        String path = requestURI.replace("/api/v1.0", "");
        if (path.isEmpty()) {
            path = "/";
        }

        return PUBLIC_PATHS.stream().anyMatch(path::startsWith) ||
                requestURI.contains("/actuator") ||
                requestURI.endsWith("/health") ||
                requestURI.contains("/debug") ||
                requestURI.contains("/test") ||
                requestURI.equals("/error");
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return isPublicEndpoint(request.getRequestURI());
    }
}