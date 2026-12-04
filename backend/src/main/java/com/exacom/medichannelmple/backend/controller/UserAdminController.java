package com.exacom.medichannelmple.backend.controller;

import com.exacom.medichannelmple.backend.dto.MoreDtos.PasswordResetRequest;
import com.exacom.medichannelmple.backend.service.UserAdminService;
import jakarta.validation.Valid;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/users")
public class UserAdminController {

    private final UserAdminService service;

    public UserAdminController(UserAdminService service) {
        this.service = service;
    }

    @GetMapping
    public List<Map<String, Object>> list() {
        return service.list();
    }

    @PatchMapping("/{id}/active")
    @CacheEvict(value = "doctors", allEntries = true)
    public Map<String, String> setActive(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id,
                                         @RequestParam boolean value) {
        service.setActive(Long.valueOf(jwt.getSubject()), id, value);
        return Map.of("message", value ? "Account activated" : "Account deactivated");
    }

    @PostMapping("/{id}/reset-password")
    public Map<String, String> resetPassword(@PathVariable Long id, @Valid @RequestBody PasswordResetRequest request) {
        service.resetPassword(id, request.newPassword());
        return Map.of("message", "Password reset. The user must change it at the next login.");
    }
}