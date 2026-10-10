package com.petstay.pet.controller;

import com.petstay.pet.controller.adapter.PetControllerAdapter;
import com.petstay.pet.controller.adapter.RequesterAdapter;
import com.petstay.pet.controller.dto.request.PetRequest;
import com.petstay.pet.controller.dto.response.PetResponse;
import com.petstay.pet.domain.models.Pet;
import com.petstay.pet.domain.models.Requester;
import com.petstay.pet.domain.services.PetService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/pets")
public class PetController {

    private static final String USER_ID = "X-User-Id";
    private static final String USER_ROLE = "X-User-Role";

    private final PetService petService;

    public PetController(PetService petService) {
        this.petService = petService;
    }

    @GetMapping
    public List<PetResponse> list(
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @RequestParam(required = false) String ownerId) {
        Requester requester = RequesterAdapter.castHeaders(userId, role);
        return petService.list(requester, ownerId).stream()
                .map(PetControllerAdapter::castResponse)
                .toList();
    }

    @GetMapping("/{id}")
    public PetResponse find(
            @PathVariable String id,
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role) {
        Requester requester = RequesterAdapter.castHeaders(userId, role);
        return PetControllerAdapter.castResponse(petService.find(id, requester));
    }

    @PostMapping
    public ResponseEntity<PetResponse> create(
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @Valid @RequestBody PetRequest request) {
        Requester requester = RequesterAdapter.castHeaders(userId, role);
        Pet pet = petService.create(requester, PetControllerAdapter.castRequest(request));
        return ResponseEntity.status(HttpStatus.CREATED).body(PetControllerAdapter.castResponse(pet));
    }

    @PutMapping("/{id}")
    public PetResponse update(
            @PathVariable String id,
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role,
            @Valid @RequestBody PetRequest request) {
        Requester requester = RequesterAdapter.castHeaders(userId, role);
        Pet pet = petService.update(id, requester, PetControllerAdapter.castRequest(request));
        return PetControllerAdapter.castResponse(pet);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable String id,
            @RequestHeader(USER_ID) String userId,
            @RequestHeader(USER_ROLE) String role) {
        petService.delete(id, RequesterAdapter.castHeaders(userId, role));
        return ResponseEntity.noContent().build();
    }

}
