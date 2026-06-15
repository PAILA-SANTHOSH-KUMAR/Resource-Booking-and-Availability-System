package com.project.resourcebooking.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.project.resourcebooking.entity.User;
import com.project.resourcebooking.repository.UserRepository;
import com.project.resourcebooking.security.JwtService;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174", "http://localhost:8000"})
public class AuthController {

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(UserRepository repository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody User user) {
        if (user.getName() == null || user.getName().isBlank()
                || user.getEmail() == null || user.getEmail().isBlank()
                || user.getPassword() == null || user.getPassword().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Name, email and password are required"));
        }

        if (repository.findByEmail(user.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is already registered"));
        }

        user.setRole("USER");
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        User savedUser = repository.save(user);
        return ResponseEntity.ok(Map.of(
                "id", savedUser.getId(),
                "name", savedUser.getName(),
                "email", savedUser.getEmail(),
                "role", savedUser.getRole()));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User user) {
        User dbUser = repository.findByEmail(user.getEmail()).orElse(null);

        if (dbUser == null) {
            return ResponseEntity.status(401).body(Map.of("message", "User not found"));
        }

        if (!passwordMatches(user.getPassword(), dbUser.getPassword())) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid password"));
        }

        if (!isBcryptHash(dbUser.getPassword())) {
            dbUser.setPassword(passwordEncoder.encode(user.getPassword()));
            repository.save(dbUser);
        }

        return ResponseEntity.ok(Map.of(
                "token", jwtService.generateToken(dbUser),
                "tokenType", "Bearer",
                "name", dbUser.getName(),
                "email", dbUser.getEmail(),
                "role", dbUser.getRole()));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(@RequestHeader("Authorization") String authorization) {
        String token = authorization.replace("Bearer ", "");
        Map<String, Object> claims = jwtService.validateAndGetClaims(token);

        if (claims == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid token"));
        }

        return ResponseEntity.ok(claims);
    }

    private boolean passwordMatches(String rawPassword, String storedPassword) {
        if (isBcryptHash(storedPassword)) {
            return passwordEncoder.matches(rawPassword, storedPassword);
        }

        return storedPassword != null && storedPassword.equals(rawPassword);
    }

    private boolean isBcryptHash(String value) {
        return value != null && (value.startsWith("$2a$") || value.startsWith("$2b$") || value.startsWith("$2y$"));
    }
}
