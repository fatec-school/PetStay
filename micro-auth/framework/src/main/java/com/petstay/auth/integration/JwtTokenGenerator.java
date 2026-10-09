package com.petstay.auth.integration;

import com.petstay.auth.domain.integration.TokenGenerator;
import com.petstay.auth.domain.models.User;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;

@Component
public class JwtTokenGenerator implements TokenGenerator {

    private final SecretKey key;
    private final Duration validity;
    private final Clock clock;

    public JwtTokenGenerator(
            @Value("${petstay.jwt.secret}") String secret,
            @Value("${petstay.jwt.expiration-hours}") long expirationHours,
            Clock clock) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.validity = Duration.ofHours(expirationHours);
        this.clock = clock;
    }

    @Override
    public String generate(User user) {
        Instant now = Instant.now(clock);
        return Jwts.builder()
                .subject(user.id())
                .claim("role", user.role().name())
                .claim("name", user.name())
                .claim("email", user.email())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(validity)))
                .signWith(key, Jwts.SIG.HS256)
                .compact();
    }
}
