package com.exacom.medichannelmple.backend.controller;

import com.exacom.medichannelmple.backend.dto.MoreDtos.FeedbackRequest;
import com.exacom.medichannelmple.backend.dto.MoreDtos.FeedbackResponse;
import com.exacom.medichannelmple.backend.service.FeedbackService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class FeedbackController {

    private final FeedbackService service;

    public FeedbackController(FeedbackService service) {
        this.service = service;
    }

    @GetMapping("/api/public/doctors/{doctorId}/feedback")
    public Map<String, Object> publicFeedback(@PathVariable Long doctorId) {
        return service.publicForDoctor(doctorId);
    }

    @PostMapping("/api/patient/feedback")
    @ResponseStatus(HttpStatus.CREATED)
    public FeedbackResponse submit(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody FeedbackRequest request) {
        return service.submit(Long.valueOf(jwt.getSubject()), request);
    }

    @GetMapping("/api/manager/feedback")
    public List<FeedbackResponse> list(@RequestParam(defaultValue = "PENDING") String status) {
        return service.byStatus(status);
    }

    @PatchMapping("/api/manager/feedback/{id}/status")
    public Map<String, String> setStatus(@PathVariable Long id, @RequestParam String value) {
        service.setStatus(id, value);
        return Map.of("message", "Feedback " + value);
    }
}