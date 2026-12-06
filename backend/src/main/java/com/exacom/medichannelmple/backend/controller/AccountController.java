package com.exacom.medichannelmple.backend.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/account")
public class AccountController {

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 8, max = 64)
            @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).+$",
                    message = "Password needs a letter, a number and a symbol")
            String newPassword
    ) {}

    private final JdbcTemplate jdbc;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    public AccountController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @PostMapping("/change-password")
    public Map<String, String> changePassword(Authentication auth, @Valid @RequestBody ChangePasswordRequest request) {
        Long userId = Long.valueOf(auth.getName());

        String hash = jdbc.query(
                "select password_hash from users where id = ?",
                rs -> rs.next() ? rs.getString(1) : null,
                userId);

        if (hash == null || !encoder.matches(request.currentPassword(), hash)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }
        if (request.currentPassword().equals(request.newPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password must be different");
        }

        jdbc.update(
                "update users set password_hash = ?, must_change_password = false where id = ?",
                encoder.encode(request.newPassword()), userId);

        return Map.of("message", "Password changed");
    }
}