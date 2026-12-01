package com.exacom.medichannelmple.backend.controller;

import com.exacom.medichannelmple.backend.dto.Dtos.SessionResponse;
import com.exacom.medichannelmple.backend.dto.LiveDtos.QueueItem;
import com.exacom.medichannelmple.backend.service.DoctorSessionService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/doctor")
public class DoctorController {

    private final DoctorSessionService service;

    public DoctorController(DoctorSessionService service) {
        this.service = service;
    }

    @GetMapping("/sessions")
    public List<SessionResponse> sessions(@AuthenticationPrincipal Jwt jwt) {
        return service.mySessions(userId(jwt));
    }

    @GetMapping("/sessions/{id}/queue")
    public List<QueueItem> queue(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return service.queue(userId(jwt), id);
    }

    @PostMapping("/sessions/{id}/start")
    public Map<String, String> start(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        service.start(userId(jwt), id);
        return Map.of("message", "Session started");
    }

    @PostMapping("/sessions/{id}/next")
    public Map<String, Object> next(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        Integer number = service.next(userId(jwt), id);
        if (number == null) {
            return Map.of("message", "No more patients. You can end the session.", "hasNext", false);
        }
        return Map.of("message", "Now serving number " + number, "currentNumber", number, "hasNext", true);
    }

    @PostMapping("/sessions/{id}/end")
    public Map<String, String> end(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        service.end(userId(jwt), id);
        return Map.of("message", "Session completed");
    }

    @PostMapping("/appointments/{id}/no-show")
    public Map<String, String> noShow(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        service.noShow(userId(jwt), id);
        return Map.of("message", "Marked as no-show");
    }

    private Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }
}