package com.exacom.medichannelmple.backend.service;

import com.exacom.medichannelmple.backend.dto.ConsultDtos.AuditResponse;
import com.exacom.medichannelmple.backend.entity.AuditLog;
import com.exacom.medichannelmple.backend.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuditService {

    private final AuditLogRepository repository;

    public AuditService(AuditLogRepository repository) {
        this.repository = repository;
    }

    /** Writes one audit row. It never contains medical data and never breaks the request if it fails. */
    public void record(Long userId, String action, String details, String ip) {
        try {
            AuditLog log = new AuditLog();
            log.setUserId(userId);
            log.setAction(cut(action, 60));
            log.setDetails(cut(details, 255));
            log.setIpAddress(cut(ip, 45));
            repository.save(log);
        } catch (Exception ignored) {
            // auditing must never stop the real request
        }
    }

    public List<AuditResponse> latest() {
        return repository.findTop100ByOrderByCreatedAtDesc().stream()
                .map(a -> new AuditResponse(a.getId(), a.getUserId(), a.getAction(),
                        a.getDetails(), a.getIpAddress(), a.getCreatedAt()))
                .toList();
    }

    private String cut(String value, int max) {
        if (value == null) return null;
        return value.length() > max ? value.substring(0, max) : value;
    }
}