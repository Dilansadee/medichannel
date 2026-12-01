package com.exacom.medichannelmple.backend.controller;

import com.exacom.medichannelmple.backend.dto.Dtos.AppointmentResponse;
import com.exacom.medichannelmple.backend.dto.Dtos.BookRequest;
import com.exacom.medichannelmple.backend.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/patient/appointments")
public class PatientController {

    private final BookingService bookingService;

    public PatientController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AppointmentResponse book(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody BookRequest request) {
        return bookingService.book(userId(jwt), request);
    }

    @GetMapping
    public List<AppointmentResponse> mine(@AuthenticationPrincipal Jwt jwt) {
        return bookingService.mine(userId(jwt));
    }

    @PostMapping("/{id}/cancel")
    public Map<String, String> cancel(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        bookingService.cancel(userId(jwt), id);
        return Map.of("message", "Appointment cancelled");
    }

    private Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }
}