package com.exacom.medichannelmple.backend.controller;

import com.exacom.medichannelmple.backend.dto.ConsultDtos.ChatMessageResponse;
import com.exacom.medichannelmple.backend.dto.ConsultDtos.ChatRequest;
import com.exacom.medichannelmple.backend.service.ConsultationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ConsultationService service;

    public ChatController(ConsultationService service) {
        this.service = service;
    }

    @PostMapping("/{consultationId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ChatMessageResponse send(@AuthenticationPrincipal Jwt jwt, @PathVariable Long consultationId,
                                    @Valid @RequestBody ChatRequest request) {
        return service.send(Long.valueOf(jwt.getSubject()), consultationId, request.content());
    }

    @GetMapping("/{consultationId}/messages")
    public List<ChatMessageResponse> messages(@AuthenticationPrincipal Jwt jwt, @PathVariable Long consultationId) {
        return service.messages(Long.valueOf(jwt.getSubject()), consultationId);
    }
}