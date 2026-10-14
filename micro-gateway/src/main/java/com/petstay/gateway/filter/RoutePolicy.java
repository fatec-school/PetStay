package com.petstay.gateway.filter;

import org.springframework.http.HttpMethod;
import org.springframework.util.AntPathMatcher;

import java.util.List;
import java.util.Set;

public final class RoutePolicy {

    private static final AntPathMatcher MATCHER = new AntPathMatcher();
    private static final Set<String> ADMIN = Set.of("ADMIN");
    private static final Set<String> STAFF = Set.of("EMPLOYEE", "ADMIN");
    private static final Set<String> CLIENT = Set.of("CLIENT");
    private static final Set<HttpMethod> WRITE = Set.of(HttpMethod.POST, HttpMethod.PUT, HttpMethod.DELETE);

    private record Rule(Set<HttpMethod> methods, String pattern, Set<String> roles) {
        boolean matches(HttpMethod method, String path) {
            return (methods.isEmpty() || methods.contains(method)) && MATCHER.match(pattern, path);
        }
    }

    private static final List<Rule> PUBLIC = List.of(
            new Rule(Set.of(HttpMethod.POST), "/auth/login", Set.of()),
            new Rule(Set.of(HttpMethod.POST), "/auth/register", Set.of()),
            new Rule(Set.of(HttpMethod.POST), "/auth/logout", Set.of()),
            new Rule(Set.of(HttpMethod.GET), "/availability/**", Set.of()),
            new Rule(Set.of(HttpMethod.GET), "/services/**", Set.of()),
            new Rule(Set.of(), "/actuator/health/**", Set.of()));

    private static final List<Rule> RESTRICTED = List.of(
            new Rule(Set.of(), "/users/**", ADMIN),
            new Rule(Set.of(), "/capacity/**", ADMIN),
            new Rule(Set.of(), "/reports/**", ADMIN),
            new Rule(WRITE, "/services/**", ADMIN),
            new Rule(Set.of(), "/schedule/**", STAFF),
            new Rule(Set.of(), "/bookings/*/check-in", STAFF),
            new Rule(Set.of(), "/bookings/*/check-out", STAFF),
            new Rule(Set.of(), "/bookings/*/addons/**", STAFF),
            new Rule(Set.of(), "/bookings/*/notes", STAFF),
            new Rule(Set.of(HttpMethod.POST), "/bookings", CLIENT),
            new Rule(WRITE, "/pets/**", CLIENT),
            new Rule(Set.of(HttpMethod.GET), "/payments", ADMIN));

    private RoutePolicy() {
    }

    public static boolean isPublic(HttpMethod method, String path) {
        return method == HttpMethod.OPTIONS || PUBLIC.stream().anyMatch(r -> r.matches(method, path));
    }

    public static boolean allows(HttpMethod method, String path, String role) {
        return RESTRICTED.stream()
                .filter(r -> r.matches(method, path))
                .findFirst()
                .map(r -> r.roles().contains(role))
                .orElse(true);
    }
}
