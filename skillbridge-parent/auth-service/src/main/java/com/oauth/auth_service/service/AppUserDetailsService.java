package com.oauth.auth_service.service;

import com.oauth.auth_service.entity.UserEntity;
import com.oauth.auth_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class AppUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        UserEntity existingUser =userRepository.findByEmail(email)
                .orElseThrow(()->new UsernameNotFoundException("Email not found for the email: "+email));
        // ✅ Handle Google users (no password)
        String password = existingUser.getPassword() != null ?
                existingUser.getPassword() :
                "{noop}empty"; // Placeholder for OAuth users

        return new User(existingUser.getEmail(),password,new ArrayList<>());
    }
}
