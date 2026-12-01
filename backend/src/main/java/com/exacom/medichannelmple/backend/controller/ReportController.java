package com.exacom.medichannelmple.backend.controller;

import com.exacom.medichannelmple.backend.service.ReportService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;

@RestController
public class ReportController {

    private static final ZoneId ZONE = ZoneId.of("Asia/Colombo");

    private final ReportService service;

    public ReportController(ReportService service) {
        this.service = service;
    }

    @GetMapping("/api/manager/dashboard")
    public Map<String, Object> dashboard() {
        return service.managerDashboard();
    }

    @GetMapping("/api/manager/reports/revenue")
    public List<Map<String, Object>> revenue(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        LocalDate end = to != null ? to : LocalDate.now(ZONE);
        LocalDate start = from != null ? from : end.minusDays(29);
        return service.revenue(start, end);
    }

    @GetMapping("/api/manager/reports/doctors")
    public List<Map<String, Object>> doctors() {
        return service.doctorReport();
    }

    @GetMapping("/api/patient/summary")
    public Map<String, Object> patientSummary(@AuthenticationPrincipal Jwt jwt) {
        return service.patientSummary(Long.valueOf(jwt.getSubject()));
    }

    @GetMapping("/api/doctor/summary")
    public Map<String, Object> doctorSummary(@AuthenticationPrincipal Jwt jwt) {
        return service.doctorSummary(Long.valueOf(jwt.getSubject()));
    }
}