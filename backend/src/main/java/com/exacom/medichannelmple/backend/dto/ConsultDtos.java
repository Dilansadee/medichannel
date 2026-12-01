package com.exacom.medichannelmple.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class ConsultDtos {

    private ConsultDtos() {}

    public record NotesRequest(
            @Size(max = 2000) String diagnosis,
            @Size(max = 2000) String advice,
            @Size(max = 2000) String prescription
    ) {}

    public record ConsultationResponse(
            Long id, Long appointmentId, String status,
            String diagnosis, String advice, String prescription,
            Instant startedAt, Instant endedAt
    ) {}

    public record ChatRequest(
            @NotBlank @Size(max = 1000) String content
    ) {}

    public record ChatMessageResponse(
            Long id, Long consultationId, Long senderId, String senderRole,
            String content, Instant sentAt
    ) {}

    public record AuditResponse(
            Long id, Long userId, String action, String details,
            String ipAddress, Instant createdAt
    ) {}
}