package com.exacom.medichannelmple.backend.controller;

import com.exacom.medichannelmple.backend.dto.MoreDtos.NoticeRequest;
import com.exacom.medichannelmple.backend.dto.MoreDtos.NoticeResponse;
import com.exacom.medichannelmple.backend.service.NoticeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class NoticeController {

    private final NoticeService service;

    public NoticeController(NoticeService service) {
        this.service = service;
    }

    @GetMapping("/api/public/notices")
    public List<NoticeResponse> published() {
        return service.published();
    }

    @GetMapping("/api/manager/notices")
    public List<NoticeResponse> all() {
        return service.all();
    }

    @PostMapping("/api/manager/notices")
    @ResponseStatus(HttpStatus.CREATED)
    public NoticeResponse create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody NoticeRequest request) {
        return service.create(Long.valueOf(jwt.getSubject()), request);
    }

    @PatchMapping("/api/manager/notices/{id}/published")
    public Map<String, String> setPublished(@PathVariable Long id, @RequestParam boolean value) {
        service.setPublished(id, value);
        return Map.of("message", value ? "Notice published" : "Notice hidden");
    }
}