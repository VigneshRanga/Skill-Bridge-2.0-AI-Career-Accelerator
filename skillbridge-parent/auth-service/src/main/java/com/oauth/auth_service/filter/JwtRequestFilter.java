package com.oauth.auth_service.filter;

import com.oauth.auth_service.service.AppUserDetailsService;
import com.oauth.auth_service.util.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
@RequiredArgsConstructor
public class JwtRequestFilter extends OncePerRequestFilter {

    private final AppUserDetailsService appUserDetailsService;
    private final JwtUtil jwtUtil;

    private static final List<String> PUBLIC_URLS= List.of("/logic","/register","/send-reset-otp","/reset-password","/logout","/oauth2/**", "/login/oauth2/**");

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        String path=request.getServletPath();
        if(isPublicPath(path)){
            filterChain.doFilter(request,response);
            return;
        }
        String jwt=null;
        String email=null;
        //1. Check the authorization haader
        final String authorizationHeader =request.getHeader("Authorization");
        if(authorizationHeader!=null&&authorizationHeader.startsWith("Bearer ")){
            jwt=authorizationHeader.substring(7);
        }
        //2. If not found in header, check cookies
        if(jwt==null){
            Cookie[] cookies=request.getCookies();
            if(cookies!=null){
                for(Cookie cookie:cookies){
                    if("jwt".equals(cookie.getName())){
                        jwt=cookie.getValue();
                        break;
                    }
                }
            }
        }
        //3. Validate the token and set security context
        if(jwt!=null){
            email=jwtUtil.extractEmail(jwt);
            if(email!=null&& SecurityContextHolder.getContext().getAuthentication()==null){
                UserDetails userDetails=appUserDetailsService.loadUserByUsername(email);
                if(jwtUtil.validateToken(jwt,userDetails)){
                    UsernamePasswordAuthenticationToken authenticationToken=
                    new UsernamePasswordAuthenticationToken(userDetails,null,userDetails.getAuthorities());
                    authenticationToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authenticationToken);
                }

            }
        }

        filterChain.doFilter(request,response);

    }
    // Better path matching for public URLs
    private boolean isPublicPath(String path) {
        return PUBLIC_URLS.stream().anyMatch(publicPath ->
                path.equals(publicPath) ||
                        (publicPath.endsWith("/**") && path.startsWith(publicPath.replace("/**", "")))
        );
    }
}
