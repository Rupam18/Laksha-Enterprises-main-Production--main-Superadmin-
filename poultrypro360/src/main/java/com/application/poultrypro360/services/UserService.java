package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.CreateUserRequest;
import com.application.poultrypro360.dto.UserDTO;
import com.application.poultrypro360.entities.UserRole;
import com.application.poultrypro360.entities.Permission;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

public interface UserService {

    // User CRUD operations
    UserDTO createUser(CreateUserRequest createUserRequest);
    
    UserDTO updateUser(Long id, UserDTO userDTO);
    
    UserDTO getUserById(Long id);
    
    UserDTO getUserByUsername(String username);
    
    Page<UserDTO> getAllUsers(Pageable pageable);
    
    List<UserDTO> getUsersByRole(UserRole role);
    
    List<UserDTO> getActiveUsers();
    
    void deleteUser(Long id);
    
    void deactivateUser(Long id);
    
    void activateUser(Long id);
    
    // Password management
    void changePassword(Long userId, String oldPassword, String newPassword);
    
    void resetPassword(Long userId, String newPassword);
    
    // User statistics
    Long countUsersByRole(UserRole role);
    
    List<UserDTO> getRecentlyActiveUsers(LocalDateTime since);
    
    // User validation
    boolean isUsernameAvailable(String username);
    
    boolean isEmailAvailable(String email);
    
    // Update last login
    void updateLastLogin(String username);

    // Permissions
    Set<Permission> getUserPermissions(Long userId);
    Set<Permission> updateUserPermissions(Long userId, Set<Permission> permissions);
}
