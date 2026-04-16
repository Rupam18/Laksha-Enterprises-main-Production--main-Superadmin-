package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.CreateUserRequest;
import com.application.poultrypro360.dto.UserDTO;
import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.entities.Permission;
import com.application.poultrypro360.entities.UserRole;
import com.application.poultrypro360.exceptions.BusinessException;
import com.application.poultrypro360.exceptions.ResourceNotFoundException;
import com.application.poultrypro360.mappers.UserMapper;
import com.application.poultrypro360.repositories.UserRepository;
import com.application.poultrypro360.repositories.CompanyRepository;
import com.application.poultrypro360.services.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    @Override
    public UserDTO createUser(CreateUserRequest createUserRequest) {
        User currentUser = getCurrentUser();
        
        // Log user creation attempt
        log.info("User creation attempt by {} for new user {}", currentUser.getUsername(), createUserRequest.getUsername());

        // Validate username and email uniqueness
        if (userRepository.existsByUsername(createUserRequest.getUsername())) {
            log.warn("User creation failed: Username {} already exists", createUserRequest.getUsername());
            throw new BusinessException("Username already exists", HttpStatus.CONFLICT);
        }
        
        if (createUserRequest.getEmail() != null && userRepository.existsByEmail(createUserRequest.getEmail())) {
            log.warn("User creation failed: Email {} already exists", createUserRequest.getEmail());
            throw new BusinessException("Email already exists", HttpStatus.CONFLICT);
        }

        if (createUserRequest.getRole() == null) {
            throw new BusinessException("User role is required", HttpStatus.BAD_REQUEST);
        }

        // Prevent role escalation (Standard users cannot create ADMINS)
        if (createUserRequest.getRole() == UserRole.ADMIN && currentUser.getRole() != UserRole.ADMIN) {
            log.warn("Unauthorized role escalation attempt by {} to create ADMIN", currentUser.getUsername());
            throw new AccessDeniedException("Only administrators can create other administrators");
        }

        User user = User.builder()
                .username(createUserRequest.getUsername())
                .password(passwordEncoder.encode(createUserRequest.getPassword()))
                .email(createUserRequest.getEmail())
                .fullName(createUserRequest.getFullName())
                .phone(createUserRequest.getPhone())
                .role(createUserRequest.getRole())
                .company(currentUser.getCompany())
                .isActive(true)
                .isAccountNonExpired(true)
                .isAccountNonLocked(true)
                .isCredentialsNonExpired(true)
                .createdBy(currentUser.getUsername())
                .build();

        User savedUser = userRepository.save(user);
        log.info("User {} successfully created by {}", savedUser.getUsername(), currentUser.getUsername());
        return userMapper.toDTO(savedUser);
    }

    @Override
    public UserDTO updateUser(Long id, UserDTO userDTO) {
        User currentUser = getCurrentUser();
        User existingUser = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));

        // Company ownership check
        if (!existingUser.getCompany().getId().equals(currentUser.getCompany().getId())) {
            log.warn("Unauthorized user update attempt by {} on user ID {} belonging to different company", currentUser.getUsername(), id);
            throw new AccessDeniedException("You do not have permission to update this user");
        }

        // Role escalation check for update
        if (userDTO.getRole() != null && userDTO.getRole() != existingUser.getRole()) {
            if (currentUser.getRole() != UserRole.ADMIN) {
                log.warn("Unauthorized role change attempt by {} for user {}", currentUser.getUsername(), existingUser.getUsername());
                throw new AccessDeniedException("Only administrators can change user roles");
            }
        }

        // Update fields (excluding password and username)
        existingUser.setEmail(userDTO.getEmail());
        existingUser.setFullName(userDTO.getFullName());
        existingUser.setPhone(userDTO.getPhone());
        if (userDTO.getRole() != null) existingUser.setRole(userDTO.getRole());
        existingUser.setIsActive(userDTO.getIsActive());
        existingUser.setCompanyLogo(userDTO.getCompanyLogo());

        User updatedUser = userRepository.save(existingUser);
        log.info("User {} updated by {}", updatedUser.getUsername(), currentUser.getUsername());
        return userMapper.toDTO(updatedUser);
    }

    @Override
    @Transactional(readOnly = true)
    public UserDTO getUserById(Long id) {
        User currentUser = getCurrentUser();
        User user = userRepository.findByIdAndCompanyId(id, currentUser.getCompany().getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        return userMapper.toDTO(user);
    }

    @Override
    @Transactional(readOnly = true)
    public UserDTO getUserByUsername(String username) {
        User currentUser = getCurrentUser();
        User user = userRepository.findByUsernameAndCompanyId(username, currentUser.getCompany().getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));
        return userMapper.toDTO(user);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UserDTO> getAllUsers(Pageable pageable) {
        User currentUser = getCurrentUser();
        Page<User> users = userRepository.findAllByCompanyId(currentUser.getCompany().getId(), pageable);
        return users.map(userMapper::toDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserDTO> getUsersByRole(UserRole role) {
        User currentUser = getCurrentUser();
        List<User> users = userRepository.findByRoleAndCompanyId(role, currentUser.getCompany().getId());
        return users.stream()
                .map(userMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserDTO> getActiveUsers() {
        User currentUser = getCurrentUser();
        List<User> users = userRepository.findByIsActiveAndCompanyId(true, currentUser.getCompany().getId());
        return users.stream()
                .map(userMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public void deleteUser(Long id) {
        User currentUser = getCurrentUser();
        User userToDelete = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));

        // Company ownership check
        if (!userToDelete.getCompany().getId().equals(currentUser.getCompany().getId())) {
            log.warn("Unauthorized user deletion attempt by {} on user ID {} belonging to different company", currentUser.getUsername(), id);
            throw new AccessDeniedException("You do not have permission to delete this user");
        }
        
        // Safety check: Prevent deletion of last ADMIN
        if (userToDelete.getRole() == UserRole.ADMIN) {
            long adminCount = userRepository.countAdminsInCompany(currentUser.getCompany().getId());
            if (adminCount <= 1) {
                throw new BusinessException("Cannot delete the last administrator of the company", HttpStatus.BAD_REQUEST);
            }
        }
        
        userRepository.delete(userToDelete);
        log.info("User {} deleted by {}", userToDelete.getUsername(), currentUser.getUsername());
    }

    @Override
    public void deactivateUser(Long id) {
        User currentUser = getCurrentUser();
        User user = userRepository.findByIdAndCompanyId(id, currentUser.getCompany().getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        user.setIsActive(false);
        userRepository.save(user);
    }

    @Override
    public void activateUser(Long id) {
        User currentUser = getCurrentUser();
        User user = userRepository.findByIdAndCompanyId(id, currentUser.getCompany().getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        user.setIsActive(true);
        userRepository.save(user);
    }

    @Override
    public void changePassword(Long userId, String oldPassword, String newPassword) {
        User currentUser = getCurrentUser();
        User user = userRepository.findByIdAndCompanyId(userId, currentUser.getCompany().getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new BusinessException("Current password is incorrect", HttpStatus.BAD_REQUEST);
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    @Override
    public void resetPassword(Long userId, String newPassword) {
        User currentUser = getCurrentUser();
        User user = userRepository.findByIdAndCompanyId(userId, currentUser.getCompany().getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    @Override
    @Transactional(readOnly = true)
    public Long countUsersByRole(UserRole role) {
        User currentUser = getCurrentUser();
        return userRepository.countActiveUsersByRoleAndCompany(role, currentUser.getCompany().getId());
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserDTO> getRecentlyActiveUsers(LocalDateTime since) {
        User currentUser = getCurrentUser();
        List<User> users = userRepository.findUsersWithLoginBetweenAndCompany(since, LocalDateTime.now(), currentUser.getCompany().getId());
        return users.stream()
                .map(userMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean isUsernameAvailable(String username) {
        return !userRepository.existsByUsername(username);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean isEmailAvailable(String email) {
        return !userRepository.existsByEmail(email);
    }

    @Override
    public void updateLastLogin(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        // Also update company activity
        if (user.getCompany() != null) {
            com.application.poultrypro360.entities.Company company = user.getCompany();
            company.setLastActiveAt(LocalDateTime.now());
            companyRepository.save(company);
            log.debug("Updated lastActiveAt for company: {}", company.getName());
        }
    }

    @Override
    @Transactional(readOnly = true)
    public Set<Permission> getUserPermissions(Long userId) {
        User currentUser = getCurrentUser();
        User user = userRepository.findByIdAndCompanyId(userId, currentUser.getCompany().getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        return user.getCustomPermissions();
    }

    @Override
    public Set<Permission> updateUserPermissions(Long userId, Set<Permission> permissions) {
        User currentUser = getCurrentUser();
        User user = userRepository.findByIdAndCompanyId(userId, currentUser.getCompany().getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        user.setCustomPermissions(permissions);
        userRepository.save(user);
        return user.getCustomPermissions();
    }

    private User getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new BusinessException("Current authenticated user not found", HttpStatus.UNAUTHORIZED));
    }
}
