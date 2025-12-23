package com.oauth.auth_service.controller;

import com.oauth.auth_service.entity.AuthProvider;
import com.oauth.auth_service.entity.UserEntity;
import com.oauth.auth_service.io.AuthRequest;
import com.oauth.auth_service.io.AuthResponse;
import com.oauth.auth_service.io.ResetPasswordRequest;
import com.oauth.auth_service.repository.UserRepository;
import com.oauth.auth_service.service.AppUserDetailsService;
import com.oauth.auth_service.service.ProfileService;
import com.oauth.auth_service.util.JwtUtil;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.annotation.CurrentSecurityContext;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final AppUserDetailsService appUserDetailsService;
    private final JwtUtil jwtUtil;
    private final ProfileService profileService;
    private final UserRepository userRepository;

//    @PostMapping("/login")
//    public ResponseEntity<?> login(@RequestBody AuthRequest request){
//        try{
//            // ✅ ADD: Check if user exists and their provider
//            Optional<UserEntity> userOpt = userRepository.findByEmail(request.getEmail());
//            if (userOpt.isPresent()) {
//                UserEntity user = userOpt.get();
//
//                // ✅ PREVENT Google users from using password login
//                if (user.getProvider() == AuthProvider.GOOGLE) {
//                    Map<String, Object> error = new HashMap<>();
//                    error.put("error", true);
//                    error.put("message", "This email is registered with Google. Please use Google Login.");
//                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
//                }
//            }
//
//            authenticate(request.getEmail(),request.getPassword());
//            final UserDetails userDetails=appUserDetailsService.loadUserByUsername(request.getEmail());
//
//            // ✅ FIX: Get user entity for userId
//            UserEntity user = userRepository.findByEmail(request.getEmail())
//                    .orElseThrow(() -> new RuntimeException("User not found"));
//
//            // ✅ UPDATED: Generate token with email AND userId
//            final String jwtToken= jwtUtil.generateToken(userDetails.getUsername(), user.getId());
//
//            ResponseCookie cookie=ResponseCookie.from("jwt",jwtToken)
//                    .httpOnly(true)
//                    .path("/")
//                    .maxAge(Duration.ofDays(1))
//                    .sameSite("Strict")
//                    .build();
//            AuthResponse authResponse = new AuthResponse(user.getName(), request.getEmail(), jwtToken);
//
//            return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE,cookie.toString())
//                    .body(authResponse);
//
//        }catch(BadCredentialsException ex){
//            Map<String, Object> error=new HashMap<>();
//            error.put("error",true);
//            error.put("message","Email or password is incorrect");
//            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
//        }catch(DisabledException ex){
//            Map<String, Object> error=new HashMap<>();
//            error.put("error",true);
//            error.put("message","Account is disabled");
//            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
//        }catch(Exception ex){
//            Map<String, Object> error=new HashMap<>();
//            error.put("error",true);
//            error.put("message","Authenticatin is failed");
//            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
//        }
//    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request){
        try{
            // ✅ ADD: Check if user exists and their provider
            Optional<UserEntity> userOpt = userRepository.findByEmail(request.getEmail());
            if (userOpt.isPresent()) {
                UserEntity user = userOpt.get();

                // ✅ PREVENT Google users from using password login
                if (user.getProvider() == AuthProvider.GOOGLE) {
                    Map<String, Object> error = new HashMap<>();
                    error.put("error", true);
                    error.put("message", "This email is registered with Google. Please use Google Login.");
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
                }
            }

            authenticate(request.getEmail(),request.getPassword());
            final UserDetails userDetails=appUserDetailsService.loadUserByUsername(request.getEmail());

            // ✅ FIX: Get user entity for userId
            UserEntity user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            Boolean actualVerificationStatus = user.getIsAccountVerified();
            System.out.println("🔍 DEBUG - User: " + user.getEmail() +
                    ", isAccountVerified: " + actualVerificationStatus +
                    ", class: " + (actualVerificationStatus != null ? actualVerificationStatus.getClass() : "null"));

            // ✅ UPDATED: Generate token with email AND userId
            final String jwtToken= jwtUtil.generateToken(userDetails.getUsername(), user.getId());

            ResponseCookie cookie=ResponseCookie.from("jwt",jwtToken)
                    .httpOnly(true)
                    .path("/")
                    .maxAge(Duration.ofDays(1))
                    .sameSite("Strict")
                    .build();

            // ✅ FIX: Create a Map response that includes isVerified
            Map<String, Object> response = new HashMap<>();
            response.put("name", user.getName());
            response.put("email", user.getEmail());
            response.put("token", jwtToken);
            response.put("isVerified", actualVerificationStatus != null ? actualVerificationStatus : false);

            System.out.println("📤 FINAL RESPONSE - isVerified: " + response.get("isVerified"));
            return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE,cookie.toString())
                    .body(response);

        }catch(BadCredentialsException ex){
            Map<String, Object> error=new HashMap<>();
            error.put("error",true);
            error.put("message","Email or password is incorrect");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }catch(DisabledException ex){
            Map<String, Object> error=new HashMap<>();
            error.put("error",true);
            error.put("message","Account is disabled");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }catch(Exception ex){
            Map<String, Object> error=new HashMap<>();
            error.put("error",true);
            error.put("message","Authenticatin is failed");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }
    }

    private void authenticate(String email, String password) {
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email,password));
    }

    @GetMapping("/is-authenticated")
    public ResponseEntity<Boolean> isAuthenticated(@CurrentSecurityContext(expression = "authentication.name")String email){
        return ResponseEntity.ok(email!=null);
    }

    @PostMapping("/send-reset-otp")
    public ResponseEntity<?> sendResetOtp(@RequestParam String email){
        try{
            profileService.sendResetOtp(email);

            // ✅ Always return success with generic message
            Map<String, Object> response = new HashMap<>();
            response.put("message", "If this email exists in our system, you will receive a verification code shortly.");
            return ResponseEntity.ok(response);

        }catch (Exception e){
            // ✅ Even on error, return generic success message for security
            Map<String, Object> response = new HashMap<>();
            response.put("message", "If this email exists in our system, you will receive a verification code shortly.");
            return ResponseEntity.ok(response);
        }
    }

    @PostMapping("/reset-password")
    public void resetPassword(@Valid @RequestBody ResetPasswordRequest request){
        try{
            profileService.resetPassword(request.getEmail(),request.getOtp(),request.getNewPassword());
        }catch(Exception e){
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,e.getMessage());
        }
    }

    @PostMapping("/send-otp")
    public ResponseEntity<?> sendVerifyOtp(@CurrentSecurityContext(expression = "authentication?.name")String email){
        try{
            profileService.sendOtp(email);

            // ✅ Always return success with generic message
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Verification code sent successfully");
            return ResponseEntity.ok(response);

        }catch (Exception e) {
            // ✅ Even on error, return generic success message for security
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Verification code sent successfully");
            return ResponseEntity.ok(response);
        }
    }

    @PostMapping("/verify-otp")
    public void verifyEmail(@RequestBody Map<String,Object> request,
                            @CurrentSecurityContext(expression = "authentication?.name")String email){
        if(request.get("otp").toString()==null){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Missing Details");
        }
        try{
            profileService.verifyOtp(email,request.get("otp").toString());
        }catch (Exception e){
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,e.getMessage());
        }
    }

    @PostMapping("/verify-reset-otp")
    public ResponseEntity<?> verifyResetOtp(@RequestBody Map<String,Object> request){
        if(request.get("otp") == null || request.get("email") == null){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Missing OTP or email");
        }

        try{
            String email = request.get("email").toString();
            String otp = request.get("otp").toString();

            // ✅ Call the NEW method for reset OTP verification
            profileService.verifyResetOtp(email, otp);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "OTP verified successfully");
            return ResponseEntity.ok(response);

        }catch (Exception e){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletResponse response){
        ResponseCookie cookie=ResponseCookie.from("jwt","")
                .httpOnly(true)
                .secure(false)
                .path("/")
                .maxAge(0)
                .sameSite("Strict")
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE,cookie.toString())
                .body("Logged out successfully");
    }
}