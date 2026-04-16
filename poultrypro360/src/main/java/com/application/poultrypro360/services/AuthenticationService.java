package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.LoginRequest;
import com.application.poultrypro360.dto.LoginResponse;
import com.application.poultrypro360.dto.RegisterRequest;

public interface AuthenticationService {

    LoginResponse login(LoginRequest loginRequest);
    
    void logout(String token);
    
    LoginResponse refreshToken(String refreshToken);
    
    boolean validateToken(String token);
    
    String extractUsername(String token);

    /**
     * Register a new admin user. If users already exist, this can be disabled by controller.
     */
    LoginResponse registerAdmin(RegisterRequest request);
}
