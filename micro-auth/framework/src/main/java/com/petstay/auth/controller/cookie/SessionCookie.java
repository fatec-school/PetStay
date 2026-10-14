package com.petstay.auth.controller.cookie;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.time.Duration;

// Cookie HttpOnly com o JWT para o portal web: o JavaScript da página não consegue ler o token,
// e o SameSite=Strict impede que outro site faça o navegador enviá-lo.
@Component
public class SessionCookie {

    public static final String NAME = "petstay_token";

    private final Duration validity;
    private final boolean secure;

    public SessionCookie(
            @Value("${petstay.jwt.expiration-hours}") long expirationHours,
            @Value("${petstay.cookie.secure}") boolean secure) {
        this.validity = Duration.ofHours(expirationHours);
        this.secure = secure;
    }

    public String create(String token) {
        return build(token, validity);
    }

    public String clear() {
        return build("", Duration.ZERO);
    }

    private String build(String value, Duration maxAge) {
        return ResponseCookie.from(NAME, value)
                .httpOnly(true)
                .secure(secure)
                .sameSite("Strict")
                .path("/")
                .maxAge(maxAge)
                .build()
                .toString();
    }
}
