package com.petstay.auth.config;

import com.petstay.auth.domain.integration.PasswordHasher;
import com.petstay.auth.domain.irepositories.UserRepository;
import com.petstay.auth.domain.models.User;
import com.petstay.auth.domain.models.enumerable.Role;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.time.Instant;
import java.util.UUID;

@Configuration
public class AdminSeedConfig {

    @Bean
    public CommandLineRunner seedAdmin(UserRepository userRepository, PasswordHasher passwordHasher, Clock clock,
                                       @Value("${petstay.admin.name}") String name,
                                       @Value("${petstay.admin.email}") String email,
                                       @Value("${petstay.admin.password}") String password) {
        return args -> {
            String normalizedEmail = email.trim().toLowerCase();
            if (userRepository.findByEmail(normalizedEmail).isPresent()) {
                return;
            }
            userRepository.save(new User(UUID.randomUUID().toString(), name, normalizedEmail,
                    passwordHasher.hash(password), Role.ADMIN, Instant.now(clock)));
        };
    }

}
