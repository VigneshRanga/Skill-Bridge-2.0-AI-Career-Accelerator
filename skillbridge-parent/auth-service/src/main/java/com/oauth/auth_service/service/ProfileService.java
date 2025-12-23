package com.oauth.auth_service.service;

import com.oauth.auth_service.io.ProfileRequest;
import com.oauth.auth_service.io.ProfileResponse;

public interface ProfileService {

    ProfileResponse createProfile(ProfileRequest request);

    ProfileResponse getProfile(String email);

    void sendResetOtp(String email);

    void resetPassword(String email,String otp, String newPassword);

    void sendOtp(String email);

    void verifyOtp(String email,String otp);

    void verifyResetOtp(String email, String otp);

}
