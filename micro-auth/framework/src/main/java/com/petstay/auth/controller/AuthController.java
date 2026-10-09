package com.petstay.auth.controller;

import com.petstay.auth.controller.adapter.UserControllerAdapter;
import com.petstay.auth.controller.dto.request.LoginRequest;
import com.petstay.auth.controller.dto.request.RegisterRequest;
import com.petstay.auth.controller.dto.response.SessionResponse;
import com.petstay.auth.controller.dto.response.UserResponse;
import com.petstay.auth.domain.models.Session;
import com.petstay.auth.domain.services.UserService;
import jakarta.validation.Valid;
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

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<SessionResponse> register(@Valid @RequestBody RegisterRequest request) {
        Session session = userService.registerClient(request.name(), request.email(), request.password());
        return ResponseEntity.status(HttpStatus.CREATED).body(UserControllerAdapter.castResponse(session));
    }

    @PostMapping("/login")
    public SessionResponse login(@Valid @RequestBody LoginRequest request) {
        return UserControllerAdapter.castResponse(userService.login(request.email(), request.password()));
    }

    @GetMapping("/me")
    public UserResponse me(@RequestHeader("X-User-Id") String userId) {
        return UserControllerAdapter.castResponse(userService.find(userId));
    }

}
