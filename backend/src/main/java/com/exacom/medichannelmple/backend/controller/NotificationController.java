package com.exacom.medichannelmple.backend.controller;

import com.exacom.medichannelmple.backend.dto.LiveDtos.NotificationResponse;
import com.exacom.medichannelmple.backend.service.NotificationService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @GetMapping
    public List<NotificationResponse> list(@AuthenticationPrincipal Jwt jwt) {
        return service.list(userId(jwt));
    }

    @GetMapping("/unread-count")
    public Map<String, Long> unread(@AuthenticationPrincipal Jwt jwt) {
        return Map.of("unread", service.unreadCount(userId(jwt)));
    }

    @PostMapping("/{id}/read")
    public Map<String, String> read(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        service.markRead(userId(jwt), id);
        return Map.of("message", "Marked as read");
    }

    @PostMapping("/read-all")
    public Map<String, String> readAll(@AuthenticationPrincipal Jwt jwt) {
        service.markAllRead(userId(jwt));
        return Map.of("message", "All marked as read");
    }

    private Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }
}