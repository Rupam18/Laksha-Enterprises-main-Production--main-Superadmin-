package com.application.poultrypro360;

import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class SaaSVerificationTest {

    @Autowired
    private UserRepository userRepository;

    @Test
    @Transactional
    void verifyUserCompanyLink() {
        // Fetch the 'Admin' user who should be linked to ID 1
        Optional<User> adminOpt = userRepository.findByUsername("Admin");
        
        assertTrue(adminOpt.isPresent(), "Admin user should exist");
        User admin = adminOpt.get();
        
        assertNotNull(admin.getCompany(), "Admin should have an associated company");
        assertEquals("Default Company", admin.getCompany().getName(), "Admin should be linked to 'Default Company'");
        System.out.println("VERIFICATION SUCCESS: User " + admin.getUsername() + " is linked to company: " + admin.getCompany().getName());
    }
}
