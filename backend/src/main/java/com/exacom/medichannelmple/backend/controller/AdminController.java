package com.exacom.medichannelmple.backend.controller;

import com.exacom.medichannelmple.backend.dto.DoctorRequest;
import com.exacom.medichannelmple.backend.dto.ManagerRequest;
import com.exacom.medichannelmple.backend.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @PostMapping("/doctors")
    @ResponseStatus(HttpStatus.CREATED)
    @CacheEvict(value = "doctors", allEntries = true)
    public Map<String, Object> createDoctor(@Valid @RequestBody DoctorRequest request) {
        return Map.of("message", "Doctor account created", "doctorId", adminService.createDoctor(request));
    }

    @PostMapping("/managers")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> createManager(@Valid @RequestBody ManagerRequest request) {
        return Map.of("message", "Manager account created", "userId", adminService.createManager(request));
    }
}