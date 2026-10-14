package com.petstay.auth.controller;

import com.petstay.auth.controller.adapter.UserControllerAdapter;
import com.petstay.auth.controller.cookie.SessionCookie;
import com.petstay.auth.controller.dto.request.LoginRequest;
import com.petstay.auth.controller.dto.request.RegisterRequest;
import com.petstay.auth.controller.dto.response.SessionResponse;
import com.petstay.auth.controller.dto.response.UserResponse;
import com.petstay.auth.domain.models.Session;
import com.petstay.auth.domain.services.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final UserService userService;
    private final SessionCookie sessionCookie;

    public AuthController(UserService userService, SessionCookie sessionCookie) {
        this.userService = userService;
        this.sessionCookie = sessionCookie;
    }

    @PostMapping("/register")
    public ResponseEntity<SessionResponse> register(@Valid @RequestBody RegisterRequest request) {
        Session session = userService.registerClient(request.name(), request.email(), request.password());
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.SET_COOKIE, sessionCookie.create(session.token()))
                .body(UserControllerAdapter.castResponse(session));
    }

    @PostMapping("/login")
    public ResponseEntity<SessionResponse> login(@Valid @RequestBody LoginRequest request) {
        Session session = userService.login(request.email(), request.password());
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, sessionCookie.create(session.token()))
                .body(UserControllerAdapter.castResponse(session));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, sessionCookie.clear())
                .build();
    }

    @GetMapping("/me")
    public UserResponse me(@RequestHeader("X-User-Id") String userId) {
        return UserControllerAdapter.castResponse(userService.find(userId));
    }

}
