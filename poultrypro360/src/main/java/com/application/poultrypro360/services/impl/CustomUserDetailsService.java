package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String usernameOrEmail) throws UsernameNotFoundException {
        User user = userRepository.findByUsername(usernameOrEmail)
                .orElseGet(() -> usernameOrEmail.contains("@")
                        ? userRepository.findByEmail(usernameOrEmail).orElse(null)
                        : null);

        if (user == null) {
            throw new UsernameNotFoundException("User not found with username/email: " + usernameOrEmail);
        }
        
        if (!user.getIsActive()) {
            throw new UsernameNotFoundException("User account is disabled: " + user.getUsername());
        }
        
        return user;
    }
}
