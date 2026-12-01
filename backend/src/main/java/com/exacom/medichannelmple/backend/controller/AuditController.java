package com.exacom.medichannelmple.backend.controller;

import com.exacom.medichannelmple.backend.dto.ConsultDtos.AuditResponse;
import com.exacom.medichannelmple.backend.service.AuditService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/audit")
public class AuditController {

    private final AuditService service;

    public AuditController(AuditService service) {
        this.service = service;
    }

    @GetMapping
    public List<AuditResponse> latest() {
        return service.latest();
    }
}