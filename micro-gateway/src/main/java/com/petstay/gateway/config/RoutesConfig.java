package com.petstay.gateway.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RoutesConfig {

    @Bean
    public RouteLocator routes(RouteLocatorBuilder builder, ServicesProperties services) {
        return builder.routes()
                .route("auth", r -> r.path("/auth/**", "/users/**").uri(services.auth()))
                .route("pet", r -> r.path("/pets/**").uri(services.pet()))
                .route("booking", r -> r.path("/availability/**", "/services/**", "/bookings/**", "/schedule/**",
                        "/capacity/**", "/reports/**").uri(services.booking()))
                .route("payment", r -> r.path("/payments/**").uri(services.payment()))
                .route("notification", r -> r.path("/notifications/**").uri(services.notification()))
                .build();
    }

}
