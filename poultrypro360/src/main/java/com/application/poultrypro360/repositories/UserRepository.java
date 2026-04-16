package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.entities.UserRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);
    
    Optional<User> findByEmail(String email);
    
    Optional<User> findByIdAndCompanyId(Long id, Long companyId);
    
    Optional<User> findByUsernameAndCompanyId(String username, Long companyId);
    
    List<User> findByRole(UserRole role);
    
    List<User> findByCompanyId(Long companyId);
    
    Page<User> findAllByCompanyId(Long companyId, Pageable pageable);
    
    List<User> findByRoleAndCompanyId(UserRole role, Long companyId);
    
    List<User> findByIsActiveAndCompanyId(Boolean isActive, Long companyId);
    
    @Query("SELECT u FROM User u WHERE u.role = :role AND u.isActive = true AND u.company.id = :companyId")
    List<User> findActiveUsersByRoleAndCompany(@Param("role") UserRole role, @Param("companyId") Long companyId);
    
    @Query("SELECT u FROM User u WHERE u.lastLogin BETWEEN :startDate AND :endDate AND u.company.id = :companyId")
    List<User> findUsersWithLoginBetweenAndCompany(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate, @Param("companyId") Long companyId);
    
    @Query("SELECT COUNT(u) FROM User u WHERE u.role = :role AND u.isActive = true AND u.company.id = :companyId")
    Long countActiveUsersByRoleAndCompany(@Param("role") UserRole role, @Param("companyId") Long companyId);
    
    @Query("SELECT COUNT(u) FROM User u WHERE u.role = 'ADMIN' AND u.company.id = :companyId")
    Long countAdminsInCompany(@Param("companyId") Long companyId);

    boolean existsByUsername(String username);
    
    boolean existsByEmail(String email);
}
