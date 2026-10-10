package com.petstay.gateway.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "petstay.services")
public record ServicesProperties(
        String auth,
        String pet,
        String booking,
        String payment,
        String notification
) {
}
