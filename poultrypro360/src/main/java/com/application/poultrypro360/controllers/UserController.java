package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.CreateUserRequest;
import com.application.poultrypro360.dto.UserDTO;
import com.application.poultrypro360.entities.UserRole;
import com.application.poultrypro360.entities.Permission;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserDTO>> createUser(@Valid @RequestBody CreateUserRequest createUserRequest) {
        UserDTO createdUser = userService.createUser(createUserRequest);
        ApiResponse<UserDTO> resp = ApiResponse.<UserDTO>builder()
                .responseCode(HttpStatus.CREATED.value())
                .responseMessage("User created successfully")
                .responseData(createdUser)
                .build();
        return ResponseEntity.status(HttpStatus.CREATED).body(resp);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserDTO>> updateUser(@PathVariable Long id, @Valid @RequestBody UserDTO userDTO) {
        UserDTO updatedUser = userService.updateUser(id, userDTO);
        ApiResponse<UserDTO> resp = ApiResponse.<UserDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("User updated successfully")
                .responseData(updatedUser)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserDTO>> getUserById(@PathVariable Long id) {
        UserDTO user = userService.getUserById(id);
        ApiResponse<UserDTO> resp = ApiResponse.<UserDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("User retrieved successfully")
                .responseData(user)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/username/{username}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserDTO>> getUserByUsername(@PathVariable String username) {
        UserDTO user = userService.getUserByUsername(username);
        ApiResponse<UserDTO> resp = ApiResponse.<UserDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("User retrieved successfully")
                .responseData(user)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<UserDTO>>> getAllUsers(Pageable pageable) {
        Page<UserDTO> users = userService.getAllUsers(pageable);
        ApiResponse<Page<UserDTO>> resp = ApiResponse.<Page<UserDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Users retrieved successfully")
                .responseData(users)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/role/{role}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<UserDTO>>> getUsersByRole(@PathVariable UserRole role) {
        List<UserDTO> users = userService.getUsersByRole(role);
        ApiResponse<List<UserDTO>> resp = ApiResponse.<List<UserDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Users by role retrieved successfully")
                .responseData(users)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/active")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<UserDTO>>> getActiveUsers() {
        List<UserDTO> users = userService.getActiveUsers();
        ApiResponse<List<UserDTO>> resp = ApiResponse.<List<UserDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Active users retrieved successfully")
                .responseData(users)
                .build();
        return ResponseEntity.ok(resp);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("User deleted successfully")
                .responseData(null)
                .build();
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deactivateUser(@PathVariable Long id) {
        userService.deactivateUser(id);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("User deactivated successfully")
                .responseData(null)
                .build();
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/{id}/activate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> activateUser(@PathVariable Long id) {
        userService.activateUser(id);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("User activated successfully")
                .responseData(null)
                .build();
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/{id}/change-password")
    @PreAuthorize("hasRole('ADMIN') or #id == authentication.principal.id")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @PathVariable Long id,
            @RequestBody Map<String, String> passwordData) {
        
        String oldPassword = passwordData.get("oldPassword");
        String newPassword = passwordData.get("newPassword");
        
        userService.changePassword(id, oldPassword, newPassword);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Password changed successfully")
                .responseData(null)
                .build();
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/{id}/reset-password")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @PathVariable Long id,
            @RequestBody Map<String, String> passwordData) {
        
        String newPassword = passwordData.get("newPassword");
        userService.resetPassword(id, newPassword);
        ApiResponse<Void> resp = ApiResponse.<Void>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Password reset successfully")
                .responseData(null)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/statistics/count-by-role/{role}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Long>> countUsersByRole(@PathVariable UserRole role) {
        Long count = userService.countUsersByRole(role);
        ApiResponse<Long> resp = ApiResponse.<Long>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("User count by role retrieved successfully")
                .responseData(count)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/recent-activity")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<UserDTO>>> getRecentlyActiveUsers(
            @RequestParam(defaultValue = "7") int days) {
        
        LocalDateTime since = LocalDateTime.now().minusDays(days);
        List<UserDTO> users = userService.getRecentlyActiveUsers(since);
        ApiResponse<List<UserDTO>> resp = ApiResponse.<List<UserDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Recently active users retrieved successfully")
                .responseData(users)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/check-username/{username}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Boolean>> checkUsernameAvailability(@PathVariable String username) {
        boolean isAvailable = userService.isUsernameAvailable(username);
        ApiResponse<Boolean> resp = ApiResponse.<Boolean>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Username availability checked")
                .responseData(isAvailable)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/check-email/{email}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Boolean>> checkEmailAvailability(@PathVariable String email) {
        boolean isAvailable = userService.isEmailAvailable(email);
        ApiResponse<Boolean> resp = ApiResponse.<Boolean>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Email availability checked")
                .responseData(isAvailable)
                .build();
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/{id}/permissions")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Set<Permission>>> getUserPermissions(@PathVariable Long id) {
        Set<Permission> permissions = userService.getUserPermissions(id);
        ApiResponse<Set<Permission>> resp = ApiResponse.<Set<Permission>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("User permissions retrieved successfully")
                .responseData(permissions)
                .build();
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/{id}/permissions")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Set<Permission>>> updateUserPermissions(
            @PathVariable Long id,
            @RequestBody Set<Permission> permissions
    ) {
        Set<Permission> updated = userService.updateUserPermissions(id, permissions);
        ApiResponse<Set<Permission>> resp = ApiResponse.<Set<Permission>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("User permissions updated successfully")
                .responseData(updated)
                .build();
        return ResponseEntity.ok(resp);
    }
}
