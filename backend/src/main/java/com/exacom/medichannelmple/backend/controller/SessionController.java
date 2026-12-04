package com.exacom.medichannelmple.backend.controller;

import com.exacom.medichannelmple.backend.dto.Dtos.DoctorResponse;
import com.exacom.medichannelmple.backend.dto.Dtos.SessionRequest;
import com.exacom.medichannelmple.backend.dto.Dtos.SessionResponse;
import com.exacom.medichannelmple.backend.service.SessionService;
import jakarta.validation.Valid;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
public class SessionController {

    private final SessionService sessionService;

    public SessionController(SessionService sessionService) {
        this.sessionService = sessionService;
    }

    // ---------- public ----------

    /** Cached for 60 seconds. The key is the pair (specialisationId, name). Evicted when doctors change. */
    @GetMapping("/api/public/doctors")
    @Cacheable(value = "doctors", key = "T(java.util.Arrays).asList(#root.args)")
    public List<DoctorResponse> doctors(@RequestParam(required = false) Long specialisationId,
                                        @RequestParam(required = false) String name) {
        return sessionService.doctors(specialisationId, name);
    }

    /** Not cached: seats left must always be correct. */
    @GetMapping("/api/public/sessions")
    public List<SessionResponse> sessions(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Long doctorId) {
        return sessionService.search(date, type, doctorId);
    }

    // ---------- manager ----------

    @GetMapping("/api/manager/sessions")
    public List<SessionResponse> managerSessions() {
        return sessionService.search(null, null, null);
    }

    @PostMapping("/api/manager/sessions")
    @ResponseStatus(HttpStatus.CREATED)
    public SessionResponse create(@Valid @RequestBody SessionRequest request) {
        return sessionService.create(request);
    }

    @PatchMapping("/api/manager/sessions/{id}/delay")
    public Map<String, String> delay(@PathVariable Long id, @RequestParam int minutes) {
        sessionService.delay(id, minutes);
        return Map.of("message", "Session delayed by " + minutes + " minutes");
    }

    @PostMapping("/api/manager/sessions/{id}/cancel")
    public Map<String, Object> cancel(@PathVariable Long id) {
        int cancelled = sessionService.cancel(id);
        return Map.of("message", "Session cancelled", "appointmentsCancelled", cancelled);
    }
}