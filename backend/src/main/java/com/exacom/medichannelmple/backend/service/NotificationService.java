package com.exacom.medichannelmple.backend.service;

import com.exacom.medichannelmple.backend.dto.LiveDtos.NotificationResponse;
import com.exacom.medichannelmple.backend.entity.Notification;
import com.exacom.medichannelmple.backend.repository.NotificationRepository;
import com.exacom.medichannelmple.backend.repository.PatientRepository;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository repository;
    private final PatientRepository patientRepository;
    private final SimpMessagingTemplate messaging;

    public NotificationService(NotificationRepository repository,
                               PatientRepository patientRepository,
                               SimpMessagingTemplate messaging) {
        this.repository = repository;
        this.patientRepository = patientRepository;
        this.messaging = messaging;
    }

    /** Saves a notification and pushes it live to that user (RT-04). Never put medical data in here. */
    @Transactional
    public void notifyUser(Long userId, String type, String message) {
        Notification n = new Notification();
        n.setUserId(userId);
        n.setType(type);
        n.setMessage(message.length() > 250 ? message.substring(0, 250) : message);
        n = repository.save(n);

        NotificationResponse payload =
                new NotificationResponse(n.getId(), n.getType(), n.getMessage(), false, Instant.now());
        LiveService.afterCommit(() ->
                messaging.convertAndSendToUser(String.valueOf(userId), "/queue/notifications", payload));
    }

    @Transactional
    public void notifyPatient(Long patientId, String type, String message) {
        patientRepository.findById(patientId)
                .ifPresent(p -> notifyUser(p.getUserId(), type, message));
    }

    public List<NotificationResponse> list(Long userId) {
        return repository.findTop50ByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(n -> new NotificationResponse(n.getId(), n.getType(), n.getMessage(), n.isRead(), n.getCreatedAt()))
                .toList();
    }

    public long unreadCount(Long userId) {
        return repository.countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public void markRead(Long userId, Long id) {
        Notification n = repository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));
        n.setRead(true);
    }

    @Transactional
    public void markAllRead(Long userId) {
        repository.findByUserIdAndReadFalse(userId).forEach(n -> n.setRead(true));
    }
}