package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.UserDTO;
import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import lombok.extern.slf4j.Slf4j;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = "*")
@Slf4j
public class ProfileController {

    @Autowired
    private UserService userService;

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    private static final String COMPANY_LOGO_FILENAME = "company-logo";
    private static final long MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB

    @PostMapping("/company-logo")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadCompanyLogo(
            @RequestParam("logo") MultipartFile file) {
        
        try {
            // Get current user
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String username = authentication.getName();
            UserDTO currentUser = userService.getUserByUsername(username);
            
            // Validate file
            if (file.isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(ApiResponse.<Map<String, String>>builder()
                        .responseCode(HttpStatus.BAD_REQUEST.value())
                        .responseMessage("Please select a file to upload")
                        .build());
            }

            if (file.getSize() > MAX_FILE_SIZE) {
                return ResponseEntity.badRequest()
                    .body(ApiResponse.<Map<String, String>>builder()
                        .responseCode(HttpStatus.BAD_REQUEST.value())
                        .responseMessage("File size must be less than 2MB")
                        .build());
            }

            // Validate file type
            String contentType = file.getContentType();
            if (contentType == null || !contentType.startsWith("image/")) {
                return ResponseEntity.badRequest()
                    .body(ApiResponse.<Map<String, String>>builder()
                        .responseCode(HttpStatus.BAD_REQUEST.value())
                        .responseMessage("Please upload a valid image file")
                        .build());
            }

            // Create upload directory if it doesn't exist
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Get file extension
            String originalFilename = file.getOriginalFilename();
            String fileExtension = "";
            if (originalFilename != null && originalFilename.contains(".")) {
                fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
            }

            // Generate unique filename for this user
            String filename = "company-logo-" + currentUser.getId() + fileExtension;
            Path filePath = uploadPath.resolve(filename);
            
            // Delete existing logo if it exists (handle any extension)
            if (currentUser.getCompanyLogo() != null && !currentUser.getCompanyLogo().isEmpty()) {
                try {
                    Path oldLogoPath = Paths.get(uploadDir, currentUser.getCompanyLogo());
                    Files.deleteIfExists(oldLogoPath);
                } catch (IOException e) {
                    // Ignore deletion errors
                }
            }
            
            // Also clean up any other logo files for this user (in case extension changed)
            try {
                String userLogoPrefix = "company-logo-" + currentUser.getId();
                File[] existingLogos = uploadPath.toFile().listFiles((dir, name) -> 
                    name.startsWith(userLogoPrefix) && !name.equals(filename));
                if (existingLogos != null) {
                    for (File existingLogo : existingLogos) {
                        existingLogo.delete();
                    }
                }
            } catch (Exception e) {
                // Ignore cleanup errors
            }
            
            // Save new file
            Files.copy(file.getInputStream(), filePath);

            // Update user's company logo in database
            String oldLogo = currentUser.getCompanyLogo();
            currentUser.setCompanyLogo(filename);
            UserDTO updatedUser = userService.updateUser(currentUser.getId(), currentUser);
            
            // Log the update for debugging
            log.debug("Logo update: {} -> {}", oldLogo, filename);
            log.debug("Database updated: {}", updatedUser.getCompanyLogo());

            // Return response with logo URL
            Map<String, String> responseData = new HashMap<>();
            responseData.put("logoUrl", "/api/profile/company-logo/image");
            responseData.put("filename", filename);

            return ResponseEntity.ok(ApiResponse.<Map<String, String>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Company logo uploaded successfully")
                .responseData(responseData)
                .build());

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.<Map<String, String>>builder()
                    .responseCode(HttpStatus.INTERNAL_SERVER_ERROR.value())
                    .responseMessage("Failed to upload logo: " + e.getMessage())
                    .build());
        }
    }

    @GetMapping("/company-logo")
    public ResponseEntity<ApiResponse<Map<String, String>>> getCompanyLogoInfo() {
        try {
            // Get current user
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String username = authentication.getName();
            UserDTO currentUser = userService.getUserByUsername(username);
            
            if (currentUser.getCompanyLogo() != null && !currentUser.getCompanyLogo().isEmpty()) {
                // Check if file exists
                Path logoPath = Paths.get(uploadDir, currentUser.getCompanyLogo());
                if (Files.exists(logoPath)) {
                    Map<String, String> responseData = new HashMap<>();
                    responseData.put("logoUrl", "/api/profile/company-logo/image");
                    responseData.put("filename", currentUser.getCompanyLogo());
                    
                    return ResponseEntity.ok(ApiResponse.<Map<String, String>>builder()
                        .responseCode(HttpStatus.OK.value())
                        .responseMessage("Company logo found")
                        .responseData(responseData)
                        .build());
                }
            }
            
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.<Map<String, String>>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("No company logo found")
                    .build());
                    
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.<Map<String, String>>builder()
                    .responseCode(HttpStatus.INTERNAL_SERVER_ERROR.value())
                    .responseMessage("Failed to get logo info: " + e.getMessage())
                    .build());
        }
    }

    @GetMapping("/company-logo/image")
    public ResponseEntity<byte[]> getCompanyLogoImage() {
        try {
            // Try to get current user, but handle case where no authentication exists
            String username = null;
            try {
                Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
                if (authentication != null && authentication.isAuthenticated() && 
                    !authentication.getName().equals("anonymousUser")) {
                    username = authentication.getName();
                }
            } catch (Exception e) {
                // No authentication available, will look for any logo file
            }
            
            UserDTO currentUser = null;
            if (username != null) {
                try {
                    currentUser = userService.getUserByUsername(username);
                } catch (Exception e) {
                    // User not found, continue without user context
                }
            }
            
            // If we have a user and they have a logo, serve it
            if (currentUser != null && currentUser.getCompanyLogo() != null && !currentUser.getCompanyLogo().isEmpty()) {
                Path logoPath = Paths.get(uploadDir, currentUser.getCompanyLogo());
                
                if (Files.exists(logoPath)) {
                    byte[] imageBytes = Files.readAllBytes(logoPath);
                    String contentType = getContentType(currentUser.getCompanyLogo());
                    
                    return ResponseEntity.ok()
                        .header("Content-Type", contentType)
                        .header("Cache-Control", "max-age=3600")
                        .body(imageBytes);
                }
            }
            
            // If no user context, try to get the first active user's logo as fallback
            // This ensures consistency when accessed without authentication
            try {
                // Get the first active user (usually the admin/main user)
                List<UserDTO> activeUsers = userService.getActiveUsers();
                if (!activeUsers.isEmpty()) {
                    UserDTO firstUser = activeUsers.get(0);
                    if (firstUser.getCompanyLogo() != null && !firstUser.getCompanyLogo().isEmpty()) {
                        Path logoPath = Paths.get(uploadDir, firstUser.getCompanyLogo());
                        if (Files.exists(logoPath)) {
                            byte[] imageBytes = Files.readAllBytes(logoPath);
                            String contentType = getContentType(firstUser.getCompanyLogo());
                            
                            return ResponseEntity.ok()
                                .header("Content-Type", contentType)
                                .header("Cache-Control", "max-age=3600")
                                .body(imageBytes);
                        }
                    }
                }
            } catch (Exception e) {
                // Continue to file system fallback if user lookup fails
            }
            
            // Final fallback: look for any company logo file in the upload directory
            Path uploadPath = Paths.get(uploadDir);
            if (Files.exists(uploadPath)) {
                File[] logoFiles = uploadPath.toFile().listFiles((dir, name) -> 
                    name.startsWith("company-logo-") && (
                        name.toLowerCase().endsWith(".png") ||
                        name.toLowerCase().endsWith(".jpg") ||
                        name.toLowerCase().endsWith(".jpeg") ||
                        name.toLowerCase().endsWith(".gif") ||
                        name.toLowerCase().endsWith(".svg") ||
                        name.toLowerCase().endsWith(".webp")
                    ));
                
                if (logoFiles != null && logoFiles.length > 0) {
                    // Sort by last modified date to get the most recent
                    java.util.Arrays.sort(logoFiles, (a, b) -> 
                        Long.compare(b.lastModified(), a.lastModified()));
                    
                    File logoFile = logoFiles[0]; // Most recent file
                    byte[] imageBytes = Files.readAllBytes(logoFile.toPath());
                    String contentType = getContentType(logoFile.getName());
                    
                    return ResponseEntity.ok()
                        .header("Content-Type", contentType)
                        .header("Cache-Control", "max-age=3600")
                        .body(imageBytes);
                }
            }
            
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    private String getContentType(String filename) {
        String contentType = "image/jpeg"; // default
        if (filename.toLowerCase().endsWith(".png")) {
            contentType = "image/png";
        } else if (filename.toLowerCase().endsWith(".gif")) {
            contentType = "image/gif";
        } else if (filename.toLowerCase().endsWith(".webp")) {
            contentType = "image/webp";
        } else if (filename.toLowerCase().endsWith(".svg")) {
            contentType = "image/svg+xml";
        }
        return contentType;
    }

    @GetMapping("/user")
    public ResponseEntity<ApiResponse<UserDTO>> getCurrentUserProfile() {
        try {
            // Get current user
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String username = authentication.getName();
            UserDTO currentUser = userService.getUserByUsername(username);
            
            return ResponseEntity.ok(ApiResponse.<UserDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("User profile retrieved successfully")
                .responseData(currentUser)
                .build());
                
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.<UserDTO>builder()
                    .responseCode(HttpStatus.INTERNAL_SERVER_ERROR.value())
                    .responseMessage("Failed to get user profile: " + e.getMessage())
                    .build());
        }
    }

    @PutMapping("/user")
    public ResponseEntity<ApiResponse<UserDTO>> updateUserProfile(@RequestBody UserDTO userDTO) {
        try {
            // Get current user
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String username = authentication.getName();
            UserDTO currentUser = userService.getUserByUsername(username);
            
            // Only allow updating certain fields for security
            userDTO.setId(currentUser.getId());
            userDTO.setUsername(currentUser.getUsername());
            userDTO.setRole(currentUser.getRole()); // Don't allow role changes
            userDTO.setIsActive(currentUser.getIsActive()); // Don't allow status changes
            userDTO.setCompanyLogo(currentUser.getCompanyLogo()); // Keep existing logo
            
            UserDTO updatedUser = userService.updateUser(currentUser.getId(), userDTO);
            
            return ResponseEntity.ok(ApiResponse.<UserDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("User profile updated successfully")
                .responseData(updatedUser)
                .build());
                
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.<UserDTO>builder()
                    .responseCode(HttpStatus.INTERNAL_SERVER_ERROR.value())
                    .responseMessage("Failed to update user profile: " + e.getMessage())
                    .build());
        }
    }

    @GetMapping("/company-logo/test")
    public ResponseEntity<String> testPublicAccess() {
        return ResponseEntity.ok("Public access working!");
    }
}