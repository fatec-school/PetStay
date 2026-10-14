package com.petstay.gateway.filter;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpCookie;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import javax.crypto.SecretKey;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;

@Component
public class AuthenticationFilter implements GlobalFilter, Ordered {

    private static final String BEARER = "Bearer ";
    // Mesmo nome do cookie criado pelo Auth Service (SessionCookie) no login do portal web.
    private static final String SESSION_COOKIE = "petstay_token";

    private final SecretKey key;

    public AuthenticationFilter(@Value("${petstay.jwt.secret}") String secret) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        HttpMethod method = exchange.getRequest().getMethod();
        String path = exchange.getRequest().getPath().value();

        ServerHttpRequest.Builder request = exchange.getRequest().mutate()
                .headers(h -> h.headerNames().stream()
                        .filter(name -> name.toLowerCase().startsWith("x-user-"))
                        .toList()
                        .forEach(h::remove));

        if (RoutePolicy.isPublic(method, path)) {
            return chain.filter(exchange.mutate().request(request.build()).build());
        }

        Claims claims = readToken(extractToken(exchange.getRequest()));
        if (claims == null) {
            return error(exchange.getResponse(), HttpStatus.UNAUTHORIZED, "Token ausente ou inválido.");
        }

        String role = claims.get("role", String.class);
        if (!RoutePolicy.allows(method, path, role)) {
            return error(exchange.getResponse(), HttpStatus.FORBIDDEN, "Acesso não permitido para o seu perfil.");
        }

        String name = claims.get("name", String.class);
        request.header("X-User-Id", claims.getSubject())
                .header("X-User-Role", role)
                .header("X-User-Name", URLEncoder.encode(name == null ? "" : name, StandardCharsets.UTF_8));
        return chain.filter(exchange.mutate().request(request.build()).build());
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE;
    }

    // O app nativo manda o token no header Authorization; o navegador manda o cookie HttpOnly.
    private String extractToken(ServerHttpRequest request) {
        String authorization = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authorization != null && authorization.startsWith(BEARER)) {
            return authorization.substring(BEARER.length());
        }
        HttpCookie cookie = request.getCookies().getFirst(SESSION_COOKIE);
        return cookie == null || cookie.getValue().isBlank() ? null : cookie.getValue();
    }

    private Claims readToken(String token) {
        if (token == null) {
            return null;
        }
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            if (claims.getSubject() == null || claims.get("role", String.class) == null) {
                return null;
            }
            return claims;
        } catch (JwtException | IllegalArgumentException e) {
            return null;
        }
    }

    private Mono<Void> error(ServerHttpResponse response, HttpStatus status, String message) {
        String body = String.format("{\"status\":%d,\"error\":\"%s\",\"message\":\"%s\",\"timestamp\":\"%s\"}",
                status.value(), status.getReasonPhrase(), message, Instant.now());
        response.setStatusCode(status);
        response.getHeaders().setContentType(new MediaType(MediaType.APPLICATION_JSON, StandardCharsets.UTF_8));
        return response.writeWith(Mono.just(response.bufferFactory().wrap(body.getBytes(StandardCharsets.UTF_8))));
    }
}
