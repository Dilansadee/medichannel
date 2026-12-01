package com.exacom.medichannelmple.backend.service;

import com.exacom.medichannelmple.backend.dto.LiveDtos.LiveUpdate;
import com.exacom.medichannelmple.backend.entity.ClinicSession;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
public class LiveService {

    private final SimpMessagingTemplate messaging;

    public LiveService(SimpMessagingTemplate messaging) {
        this.messaging = messaging;
    }

    /** RT-01 / RT-02: tell every watcher the session state changed (sent only after the DB commit). */
    public void sessionChanged(ClinicSession s) {
        LiveUpdate update = new LiveUpdate(s.getId(), s.getStatus(), s.getCurrentNumber(),
                s.getDelayMinutes(), s.getMaxPatients() - s.getLastNumber());
        afterCommit(() -> {
            messaging.convertAndSend("/topic/sessions/" + update.sessionId(), update);
            messaging.convertAndSend("/topic/availability", update);
        });
    }

    /** Runs the action after the current transaction commits (or at once if there is none). */
    public static void afterCommit(Runnable action) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    action.run();
                }
            });
        } else {
            action.run();
        }
    }
}