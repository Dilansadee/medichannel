package com.exacom.medichannelmple.backend.dto;

public record AuthResponse(
        String token,
        String role,
        String name,
        boolean mustChangePassword,
        long expiresInSeconds
) {}