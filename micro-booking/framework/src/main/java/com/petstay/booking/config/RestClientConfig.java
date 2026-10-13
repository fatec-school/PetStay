package com.petstay.booking.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class RestClientConfig {

    @Bean
    public RestClient petRestClient(RestClient.Builder builder, @Value("${petstay.services.pet}") String petUrl) {
        return builder.baseUrl(petUrl).build();
    }

}
