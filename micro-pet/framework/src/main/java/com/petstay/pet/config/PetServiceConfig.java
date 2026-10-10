package com.petstay.pet.config;

import com.petstay.pet.domain.irepositories.PetRepository;
import com.petstay.pet.domain.services.PetService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

@Configuration
public class PetServiceConfig {

    @Bean
    public Clock clock() {
        return Clock.systemDefaultZone();
    }

    @Bean
    public PetService petService(PetRepository petRepository, Clock clock) {
        return new PetService(petRepository, clock);
    }

}
