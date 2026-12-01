package com.exacom.medichannelmple.backend.controller;

import com.exacom.medichannelmple.backend.dto.MoreDtos.PayRequest;
import com.exacom.medichannelmple.backend.service.ReceptionService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/manager")
public class ReceptionController {

    private final ReceptionService service;

    public ReceptionController(ReceptionService service) {
        this.service = service;
    }

    @GetMapping("/sessions/{sessionId}/appointments")
    public List<Map<String, Object>> sessionAppointments(@PathVariable Long sessionId) {
        return service.sessionAppointments(sessionId);
    }

    @PostMapping("/appointments/{id}/arrived")
    public Map<String, String> arrived(@PathVariable Long id) {
        service.markArrived(id);
        return Map.of("message", "Marked as arrived");
    }

    @PostMapping("/appointments/{id}/pay")
    public Map<String, String> pay(@PathVariable Long id, @Valid @RequestBody PayRequest request) {
        service.pay(id, request.method());
        return Map.of("message", "Payment recorded");
    }
}