package com.petstay.auth.config;

import com.petstay.auth.domain.integration.PasswordHasher;
import com.petstay.auth.domain.integration.TokenGenerator;
import com.petstay.auth.domain.irepositories.UserRepository;
import com.petstay.auth.domain.services.UserService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Clock;

@Configuration
public class UserServiceConfig {

    @Bean
    public Clock clock() {
        return Clock.systemDefaultZone();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public UserService userService(
            UserRepository userRepository,
            PasswordHasher passwordHasher,
            TokenGenerator tokenGenerator,
            Clock clock
    ) {
        return new UserService(userRepository, passwordHasher, tokenGenerator, clock);
    }

}
