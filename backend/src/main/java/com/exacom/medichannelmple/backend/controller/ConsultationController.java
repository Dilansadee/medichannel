package com.exacom.medichannelmple.backend.controller;

import com.exacom.medichannelmple.backend.dto.ConsultDtos.ConsultationResponse;
import com.exacom.medichannelmple.backend.dto.ConsultDtos.NotesRequest;
import com.exacom.medichannelmple.backend.service.ConsultationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
public class ConsultationController {

    private final ConsultationService service;

    public ConsultationController(ConsultationService service) {
        this.service = service;
    }

    // ---------- doctor ----------

    @PostMapping("/api/doctor/appointments/{appointmentId}/consultation")
    @ResponseStatus(HttpStatus.CREATED)
    public ConsultationResponse start(@AuthenticationPrincipal Jwt jwt, @PathVariable Long appointmentId) {
        return service.start(userId(jwt), appointmentId);
    }

    @GetMapping("/api/doctor/appointments/{appointmentId}/consultation")
    public ConsultationResponse doctorView(@AuthenticationPrincipal Jwt jwt, @PathVariable Long appointmentId) {
        return service.doctorView(userId(jwt), appointmentId);
    }

    @PutMapping("/api/doctor/consultations/{id}/notes")
    public ConsultationResponse notes(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id,
                                      @Valid @RequestBody NotesRequest request) {
        return service.saveNotes(userId(jwt), id, request);
    }

    @PostMapping("/api/doctor/consultations/{id}/end")
    public ConsultationResponse end(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return service.end(userId(jwt), id);
    }

    // ---------- patient ----------

    @GetMapping("/api/patient/appointments/{appointmentId}/consultation")
    public ConsultationResponse patientView(@AuthenticationPrincipal Jwt jwt, @PathVariable Long appointmentId) {
        return service.patientView(userId(jwt), appointmentId);
    }

    private Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }
}