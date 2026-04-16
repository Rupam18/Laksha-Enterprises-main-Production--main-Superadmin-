package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.LoginRequest;
import com.application.poultrypro360.dto.LoginResponse;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.dto.RegisterRequest;
import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import com.application.poultrypro360.services.AuthenticationService;
import com.application.poultrypro360.services.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.Random;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationService authenticationService;
    private final UserRepository userRepository;
    private final EmailService emailService;
    @Value("${app.auth.registration-mode:initial}")
    private String registrationMode; // values: initial | always | disabled

    @Value("${spring.profiles.active:default}")
    private String activeProfile;
    
    // In-memory OTP storage (in production, use Redis or database)
    private final Map<String, String> otpStorage = new ConcurrentHashMap<>();
    private final Map<String, Long> otpExpiry = new ConcurrentHashMap<>();
    private final Random random = new Random();

    @PostMapping("/send-registration-otp")
    public ResponseEntity<ApiResponse<Object>> sendRegistrationOTP(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        if (email == null || email.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.<Object>builder()
                    .responseCode(400)
                    .responseMessage("Email is required")
                    .responseData(null)
                    .build());
        }

        // Check if email already exists
        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().body(ApiResponse.<Object>builder()
                    .responseCode(400)
                    .responseMessage("Email already registered")
                    .responseData(null)
                    .build());
        }

        // Generate 6-digit OTP
        String otp = String.format("%06d", random.nextInt(1000000));
        
        // Store OTP with 10-minute expiry
        otpStorage.put(email, otp);
        otpExpiry.put(email, System.currentTimeMillis() + 600000); // 10 minutes

        try {
            // Send OTP email
            emailService.sendOTPEmail(email, otp);
            
            Object responseData = "OTP sent to " + email;
            if ("dev".equalsIgnoreCase(activeProfile)) {
                responseData = Map.of(
                    "message", "OTP sent to " + email,
                    "devOtp", otp
                );
            }

            ApiResponse<Object> resp = ApiResponse.<Object>builder()
                    .responseCode(200)
                    .responseMessage("OTP sent successfully")
                    .responseData(responseData)
                    .build();
            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            // Clean up on failure
            otpStorage.remove(email);
            otpExpiry.remove(email);
            
            return ResponseEntity.status(500).body(ApiResponse.<Object>builder()
                    .responseCode(500)
                    .responseMessage("Failed to send OTP: " + e.getMessage())
                    .responseData(null)
                    .build());
        }
    }

    @PostMapping("/verify-registration-otp")
    public ResponseEntity<ApiResponse<String>> verifyRegistrationOTP(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String otp = request.get("otp");
        
        if (email == null || otp == null) {
            return ResponseEntity.badRequest().body(ApiResponse.<String>builder()
                    .responseCode(400)
                    .responseMessage("Email and OTP are required")
                    .responseData(null)
                    .build());
        }

        // Check if OTP exists and is not expired
        String storedOtp = otpStorage.get(email);
        Long expiryTime = otpExpiry.get(email);
        
        if (storedOtp == null || expiryTime == null || System.currentTimeMillis() > expiryTime) {
            // Clean up expired OTP
            otpStorage.remove(email);
            otpExpiry.remove(email);
            
            return ResponseEntity.badRequest().body(ApiResponse.<String>builder()
                    .responseCode(400)
                    .responseMessage("OTP expired or not found")
                    .responseData(null)
                    .build());
        }

        if (!storedOtp.equals(otp)) {
            return ResponseEntity.badRequest().body(ApiResponse.<String>builder()
                    .responseCode(400)
                    .responseMessage("Invalid OTP")
                    .responseData(null)
                    .build());
        }

        // OTP verified successfully - mark as verified
        otpStorage.put(email, "VERIFIED");
        
        ApiResponse<String> resp = ApiResponse.<String>builder()
                .responseCode(200)
                .responseMessage("OTP verified successfully")
                .responseData("Email verified")
                .build();
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody LoginRequest loginRequest) {
        LoginResponse loginResponse = authenticationService.login(loginRequest);
        ApiResponse<LoginResponse> resp = ApiResponse.<LoginResponse>builder()
                .responseCode(200)
                .responseMessage("Login successful")
                .responseData(loginResponse)
                .build();
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<LoginResponse>> register(@Valid @RequestBody RegisterRequest request) {
        boolean allow;
        switch (registrationMode == null ? "always" : registrationMode.toLowerCase()) {
            case "always":
                allow = true; break;
            case "disabled":
                allow = false; break;
            default:
                allow = userRepository.count() == 0; // initial only
        }

        if (!allow) {
            return ResponseEntity.status(403).body(ApiResponse.<LoginResponse>builder()
                    .responseCode(403)
                    .responseMessage("Registration disabled by server configuration")
                    .responseData(null)
                    .build());
        }

        // Check if email is OTP verified
        String email = request.getEmail();
        String otpStatus = otpStorage.get(email);
        if (!"VERIFIED".equals(otpStatus)) {
            return ResponseEntity.badRequest().body(ApiResponse.<LoginResponse>builder()
                    .responseCode(400)
                    .responseMessage("Email not verified. Please complete OTP verification first.")
                    .responseData(null)
                    .build());
        }

        // Clean up OTP after successful registration
        otpStorage.remove(email);
        otpExpiry.remove(email);

        LoginResponse result = authenticationService.registerAdmin(request);
        ApiResponse<LoginResponse> resp = ApiResponse.<LoginResponse>builder()
                .responseCode(200)
                .responseMessage("Registration successful")
                .responseData(result)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/registration-allowed")
    public ResponseEntity<ApiResponse<Boolean>> isRegistrationAllowed() {
        boolean allowed;
        switch (registrationMode == null ? "initial" : registrationMode.toLowerCase()) {
            case "always":
                allowed = true; break;
            case "disabled":
                allowed = false; break;
            default:
                allowed = userRepository.count() == 0; // initial only
        }

        ApiResponse<Boolean> resp = ApiResponse.<Boolean>builder()
                .responseCode(200)
                .responseMessage("Registration allowed status")
                .responseData(allowed)
                .build();
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(@RequestHeader("Authorization") String token) {
        String jwt = extractBearerTokenOrThrow(token);
        authenticationService.logout(jwt);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(200)
                .responseMessage("Logout successful")
                .responseData(null)
                .build();
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<LoginResponse>> refreshToken(@RequestHeader("Authorization") String token) {
        String jwt = extractBearerTokenOrThrow(token);
        LoginResponse loginResponse = authenticationService.refreshToken(jwt);
        ApiResponse<LoginResponse> resp = ApiResponse.<LoginResponse>builder()
                .responseCode(200)
                .responseMessage("Token refreshed successfully")
                .responseData(loginResponse)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/validate")
    public ResponseEntity<ApiResponse<Boolean>> validateToken(@RequestHeader("Authorization") String token) {
        String jwt = extractBearerTokenOrThrow(token);
        boolean isValid = authenticationService.validateToken(jwt);
        ApiResponse<Boolean> resp = ApiResponse.<Boolean>builder()
                .responseCode(200)
                .responseMessage("Token validation result")
                .responseData(isValid)
                .build();
        return ResponseEntity.ok(resp);
    }

    private String extractBearerTokenOrThrow(String authorizationHeader) {
        if (authorizationHeader == null) {
            throw new IllegalArgumentException("Missing Authorization header");
        }
        String prefix = "Bearer ";
        if (!authorizationHeader.regionMatches(true, 0, prefix, 0, prefix.length())) {
            throw new IllegalArgumentException("Authorization header must start with Bearer");
        }
        if (authorizationHeader.length() <= prefix.length()) {
            throw new IllegalArgumentException("Bearer token is missing");
        }
        return authorizationHeader.substring(prefix.length());
    }
}
