package com.petstay.auth.controller;

import com.petstay.auth.controller.adapter.RequesterAdapter;
import com.petstay.auth.controller.adapter.UserControllerAdapter;
import com.petstay.auth.controller.dto.request.CreateUserRequest;
import com.petstay.auth.controller.dto.request.UpdateUserRequest;
import com.petstay.auth.controller.dto.response.UserResponse;
import com.petstay.auth.domain.models.Requester;
import com.petstay.auth.domain.models.User;
import com.petstay.auth.domain.services.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/users")
public class UserController {

    private static final String USER_ID = "X-User-Id";
    private static final String USER_ROLE = "X-User-Role";

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<UserResponse> list(
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role
    ) {
        Requester requester = RequesterAdapter.castHeaders(userId, role);
        return userService.list(requester).stream()
                .map(UserControllerAdapter::castResponse)
                .toList();
    }

    @PostMapping
    public ResponseEntity<UserResponse> create(
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @Valid @RequestBody CreateUserRequest request
    ) {
        Requester requester = RequesterAdapter.castHeaders(userId, role);
        User user = userService.createUser(
                requester,
                request.name(),
                request.email(),
                request.password(),
                request.role()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(UserControllerAdapter.castResponse(user));
    }

    @PutMapping("/{id}")
    public UserResponse update(
            @PathVariable String id,
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @Valid @RequestBody UpdateUserRequest request) {
        Requester requester = RequesterAdapter.castHeaders(userId, role);
        User user = userService.update(requester, id, request.name(), request.role());
        return UserControllerAdapter.castResponse(user);
    }

}
