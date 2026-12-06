package com.exacom.medichannelmple.backend.dto;

import jakarta.validation.constraints.*;

import java.time.Instant;

public final class MoreDtos {

    private MoreDtos() {}

    public record FeedbackRequest(
            @NotNull Long appointmentId,
            @NotNull @Min(1) @Max(5) Integer rating,
            @Size(max = 500) String comment
    ) {}

    public record FeedbackResponse(
            Long id, Long doctorId, String doctorName, int rating,
            String comment, String status, Instant createdAt
    ) {}

    public record NoticeRequest(
            @NotBlank @Size(max = 150) String title,
            @NotBlank @Size(max = 5000) String body
    ) {}

    public record NoticeResponse(
            Long id, String title, String body, boolean published, Instant createdAt
    ) {}

    public record PayRequest(
            @NotBlank @Pattern(regexp = "^(CASH|CARD)$", message = "Method must be CASH or CARD") String method
    ) {}

    public record PasswordResetRequest(
            @NotBlank @Size(min = 8, max = 64)
            @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).+$",
                    message = "Password needs a letter, a number and a symbol")
            String newPassword
    ) {}
}