package com.exacom.medichannelmple.backend.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public final class Dtos {

    private Dtos() {}

    public record SessionRequest(
            @NotNull Long doctorId,
            Long roomId,
            @NotNull @FutureOrPresent LocalDate sessionDate,
            @NotNull LocalTime startTime,
            @NotNull LocalTime endTime,
            @NotBlank @Pattern(regexp = "^(PHYSICAL|ONLINE)$", message = "Type must be PHYSICAL or ONLINE") String type,
            @NotNull @Min(1) @Max(60) Integer maxPatients,
            @NotNull @Min(5) @Max(30) Integer minutesPerPatient,
            @NotNull @DecimalMin("0.00") BigDecimal fee
    ) {}

    public record SessionResponse(
            Long id, Long doctorId, String doctorName, String specialisation, String roomName,
            LocalDate sessionDate, LocalTime startTime, LocalTime endTime, String type,
            int maxPatients, int minutesPerPatient, BigDecimal fee, String status,
            int delayMinutes, int currentNumber, int numbersLeft
    ) {}

    public record DoctorResponse(
            Long id, String fullName, String specialisation, String qualifications,
            BigDecimal fee, String bio
    ) {}

    public record BookRequest(
            @NotNull Long sessionId,
            @NotBlank @Size(max = 500) String reason
    ) {}

    public record AppointmentResponse(
            Long id, String bookingRef, Long sessionId, int appointmentNumber,
            LocalDate sessionDate, LocalTime estimatedTime, String type, String doctorName,
            String roomName, String status, String paymentStatus, String reason, int nowServing
    ) {}
}