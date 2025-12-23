package com.skillbridge.learning_service.util;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import java.security.Key;
import java.util.Date;

@Component
public class JwtUtil {

    private static final Logger logger = LoggerFactory.getLogger(JwtUtil.class);

    @Value("${jwt.secret.key}")
    private String jwtSecret;

    public String extractEmail(String token) {
        return extractClaims(token).getSubject();
    }

    public Long extractUserId(String token) {
        try {
            return extractClaims(token).get("userId", Long.class);
        } catch (Exception e) {
            logger.error("Error extracting user ID from token: {}", e.getMessage());
            return null;
        }
    }

    // FIXED: Add proper validation without UserDetails
    public boolean validateToken(String token) {
        try {
            Claims claims = extractClaims(token);
            boolean isExpired = claims.getExpiration().before(new Date());
            if (isExpired) {
                logger.error("JWT Token expired");
                return false;
            }
            logger.info("JWT Token validated successfully for user: {}", claims.getSubject());
            return true;
        } catch (ExpiredJwtException e) {
            logger.error("JWT Token expired: {}", e.getMessage());
            return false;
        } catch (MalformedJwtException e) {
            logger.error("Invalid JWT Token: {}", e.getMessage());
            return false;
        } catch (SecurityException e) {
            logger.error("JWT Signature validation failed: {}", e.getMessage());
            return false;
        } catch (JwtException | IllegalArgumentException e) {
            logger.error("JWT Token validation failed: {}", e.getMessage());
            return false;
        }
    }

    private Claims extractClaims(String token) {
        // Remove "Bearer " prefix if present
        String cleanToken = token.replace("Bearer ", "");
        logger.debug("Extracting claims from token: {}...", cleanToken.substring(0, Math.min(20, cleanToken.length())));

        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(cleanToken)
                .getBody();
    }

    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(jwtSecret.getBytes());
    }
}