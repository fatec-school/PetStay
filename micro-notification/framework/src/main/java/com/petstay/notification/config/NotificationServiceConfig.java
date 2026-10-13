package com.petstay.notification.config;

import com.petstay.notification.domain.irepositories.NotificationRepository;
import com.petstay.notification.domain.services.NotificationService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

@Configuration
public class NotificationServiceConfig {

    @Bean
    public Clock clock() {
        return Clock.systemDefaultZone();
    }

    @Bean
    public NotificationService notificationService(NotificationRepository notificationRepository, Clock clock) {
        return new NotificationService(notificationRepository, clock);
    }

}
