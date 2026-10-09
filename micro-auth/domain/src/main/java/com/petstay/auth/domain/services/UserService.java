package com.petstay.auth.domain.services;

import com.petstay.auth.domain.exceptions.BusinessRuleException;
import com.petstay.auth.domain.exceptions.ConflictException;
import com.petstay.auth.domain.exceptions.ForbiddenException;
import com.petstay.auth.domain.exceptions.InvalidCredentialsException;
import com.petstay.auth.domain.exceptions.NotFoundException;
import com.petstay.auth.domain.integration.PasswordHasher;
import com.petstay.auth.domain.integration.TokenGenerator;
import com.petstay.auth.domain.irepositories.UserRepository;
import com.petstay.auth.domain.models.Requester;
import com.petstay.auth.domain.models.Session;
import com.petstay.auth.domain.models.User;
import com.petstay.auth.domain.models.enumerable.Role;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

public class UserService {

    private static final int MIN_PASSWORD_LENGTH = 6;
    private static final String INVALID_CREDENTIALS = "E-mail ou senha incorretos.";

    private final UserRepository userRepository;
    private final PasswordHasher passwordHasher;
    private final TokenGenerator tokenGenerator;
    private final Clock clock;

    public UserService(
            UserRepository userRepository,
            PasswordHasher passwordHasher,
            TokenGenerator tokenGenerator,
            Clock clock) {
        this.userRepository = userRepository;
        this.passwordHasher = passwordHasher;
        this.tokenGenerator = tokenGenerator;
        this.clock = clock;
    }

    public Session registerClient(String name, String email, String password) {
        User user = create(name, email, password, Role.CLIENT);
        return new Session(tokenGenerator.generate(user), user);
    }

    public Session login(String email, String password) {
        if (email == null || password == null) {
            throw new InvalidCredentialsException(INVALID_CREDENTIALS);
        }
        User user = userRepository.findByEmail(normalizeEmail(email))
                .orElseThrow(() -> new InvalidCredentialsException(INVALID_CREDENTIALS));
        if (!passwordHasher.matches(password, user.passwordHash())) {
            throw new InvalidCredentialsException(INVALID_CREDENTIALS);
        }
        return new Session(tokenGenerator.generate(user), user);
    }

    public User find(String id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Usuário não encontrado."));
    }

    public List<User> list(Requester requester) {
        requireAdmin(requester);
        return userRepository.list();
    }

    public User createUser(Requester requester, String name, String email, String password, Role role) {
        requireAdmin(requester);
        if (role == null) {
            throw new BusinessRuleException("Informe o perfil do usuário.");
        }
        return create(name, email, password, role);
    }

    public User update(Requester requester, String id, String name, Role role) {
        requireAdmin(requester);
        validateName(name);
        if (role == null) {
            throw new BusinessRuleException("Informe o perfil do usuário.");
        }
        User user = find(id);
        if (user.id().equals(requester.userId()) && role != Role.ADMIN) {
            throw new BusinessRuleException("Você não pode remover o seu próprio acesso.");
        }
        return userRepository.save(user.withData(name.trim(), role));
    }

    private User create(String name, String email, String password, Role role) {
        validateName(name);
        validateEmail(email);
        validatePassword(password);

        String normalizedEmail = normalizeEmail(email);
        if (userRepository.findByEmail(normalizedEmail).isPresent()) {
            throw new ConflictException("Já existe uma conta com este e-mail.");
        }
        User user = new User(
                UUID.randomUUID().toString(),
                name.trim(),
                normalizedEmail,
                passwordHasher.hash(password),
                role,
                Instant.now(clock));
        return userRepository.save(user);
    }



    private void validateName(String name) {
        if (name == null || name.isBlank()) {
            throw new BusinessRuleException("Informe o nome.");
        }
    }

    public void validateEmail(String email) {
        if (email == null || !email.contains("@")) {
            throw new BusinessRuleException("Informe um e-mail válido.");
        }
    }

    public void validatePassword(String password) {
        if (password == null || password.length() < MIN_PASSWORD_LENGTH) {
            throw new BusinessRuleException("A senha precisa ter pelo menos " + MIN_PASSWORD_LENGTH + " caracteres.");
        }
    }

    private void requireAdmin(Requester requester) {
        if (!requester.isAdmin()) {
            throw new ForbiddenException("Apenas administradores gerenciam usuários.");
        }
    }

    private static String normalizeEmail(String email) {
        return email.trim().toLowerCase();
    }
}
