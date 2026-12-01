package com.exacom.medichannelmple.backend.dto;

import java.time.Instant;

public final class LiveDtos {

    private LiveDtos() {}

    /** Sent to /topic/sessions/{id} and /topic/availability (no personal data). */
    public record LiveUpdate(Long sessionId, String status, int currentNumber,
                             int delayMinutes, int numbersLeft) {}

    public record NotificationResponse(Long id, String type, String message,
                                       boolean read, Instant createdAt) {}

    public record QueueItem(Long appointmentId, int appointmentNumber, String bookingRef,
                            String status, String paymentStatus, String reason) {}
}