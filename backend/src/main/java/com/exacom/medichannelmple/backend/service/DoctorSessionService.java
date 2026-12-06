package com.exacom.medichannelmple.backend.service;

import com.exacom.medichannelmple.backend.crypto.CryptoService;
import com.exacom.medichannelmple.backend.dto.Dtos.SessionResponse;
import com.exacom.medichannelmple.backend.dto.LiveDtos.QueueItem;
import com.exacom.medichannelmple.backend.entity.Appointment;
import com.exacom.medichannelmple.backend.entity.ClinicSession;
import com.exacom.medichannelmple.backend.entity.Doctor;
import com.exacom.medichannelmple.backend.repository.AppointmentRepository;
import com.exacom.medichannelmple.backend.repository.DoctorRepository;
import com.exacom.medichannelmple.backend.repository.SessionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class DoctorSessionService {

    private final DoctorRepository doctorRepository;
    private final SessionRepository sessionRepository;
    private final AppointmentRepository appointmentRepository;
    private final SessionService sessionService;
    private final NotificationService notifications;
    private final LiveService live;
    private final CryptoService crypto;

    public DoctorSessionService(DoctorRepository doctorRepository,
                                SessionRepository sessionRepository,
                                AppointmentRepository appointmentRepository,
                                SessionService sessionService,
                                NotificationService notifications,
                                LiveService live,
                                CryptoService crypto) {
        this.doctorRepository = doctorRepository;
        this.sessionRepository = sessionRepository;
        this.appointmentRepository = appointmentRepository;
        this.sessionService = sessionService;
        this.notifications = notifications;
        this.live = live;
        this.crypto = crypto;
    }

    public List<SessionResponse> mySessions(Long userId) {
        Doctor d = doctorOf(userId);
        return sessionRepository.findByDoctorIdOrderBySessionDateDescStartTimeDesc(d.getId()).stream()
                .map(sessionService::toResponse)
                .toList();
    }

    public List<QueueItem> queue(Long userId, Long sessionId) {
        ClinicSession s = owned(userId, sessionId, false);
        return appointmentRepository.findBySessionIdOrderByAppointmentNumber(s.getId()).stream()
                .map(a -> new QueueItem(a.getId(), a.getAppointmentNumber(), a.getBookingRef(),
                        a.getStatus(), a.getPaymentStatus(), crypto.decrypt(a.getReasonEnc())))
                .toList();
    }

    @Transactional
    public void start(Long userId, Long sessionId) {
        ClinicSession s = owned(userId, sessionId, true);
        if (!s.getStatus().equals("SCHEDULED") && !s.getStatus().equals("OPEN")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This session cannot be started");
        }
        s.setStatus("IN_PROGRESS");

        for (Appointment a : appointmentRepository.findBySessionIdOrderByAppointmentNumber(s.getId())) {
            if (isActive(a)) {
                notifications.notifyPatient(a.getPatientId(), "SESSION_STARTED",
                        "The doctor has started the session. Your number is " + a.getAppointmentNumber() + ".");
            }
        }
        live.sessionChanged(s);
    }

    /** Finishes the current patient and calls the next one. Returns the new number, or null if nobody is left. */
    @Transactional
    public Integer next(Long userId, Long sessionId) {
        ClinicSession s = owned(userId, sessionId, true);
        if (!s.getStatus().equals("IN_PROGRESS")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Start the session first");
        }

        List<Appointment> list = appointmentRepository.findBySessionIdOrderByAppointmentNumber(s.getId());
        for (Appointment a : list) {
            if (a.getStatus().equals("IN_CONSULTATION")) {
                a.setStatus("COMPLETED");
            }
        }

        Appointment next = list.stream()
                .filter(a -> a.getAppointmentNumber() > s.getCurrentNumber() && isActive(a))
                .findFirst().orElse(null);

        if (next == null) {
            live.sessionChanged(s);
            return null;
        }

        next.setStatus("IN_CONSULTATION");
        s.setCurrentNumber(next.getAppointmentNumber());
        notifications.notifyPatient(next.getPatientId(), "YOUR_TURN",
                "It is your turn. Number " + next.getAppointmentNumber() + ", please go in now.");

        Appointment after = list.stream()
                .filter(a -> a.getAppointmentNumber() > next.getAppointmentNumber() && isActive(a))
                .findFirst().orElse(null);
        if (after != null) {
            notifications.notifyPatient(after.getPatientId(), "YOU_ARE_NEXT",
                    "You are next. Please be ready.");
        }

        live.sessionChanged(s);
        return next.getAppointmentNumber();
    }

    @Transactional
    public void noShow(Long userId, Long appointmentId) {
        Appointment a = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
        ClinicSession s = owned(userId, a.getSessionId(), false);

        if (!isActive(a)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This appointment cannot be marked as no-show");
        }
        a.setStatus("NO_SHOW");
        live.sessionChanged(s);
    }

    @Transactional
    public void end(Long userId, Long sessionId) {
        ClinicSession s = owned(userId, sessionId, true);
        if (!s.getStatus().equals("IN_PROGRESS")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only a running session can be ended");
        }
        for (Appointment a : appointmentRepository.findBySessionIdOrderByAppointmentNumber(s.getId())) {
            if (a.getStatus().equals("IN_CONSULTATION")) {
                a.setStatus("COMPLETED");
            } else if (isActive(a)) {
                a.setStatus("NO_SHOW");
            }
        }
        s.setStatus("COMPLETED");
        live.sessionChanged(s);
    }

    private boolean isActive(Appointment a) {
        return a.getStatus().equals("BOOKED") || a.getStatus().equals("ARRIVED");
    }

    private Doctor doctorOf(Long userId) {
        return doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Only doctors can do this"));
    }

    private ClinicSession owned(Long userId, Long sessionId, boolean lock) {
        Doctor d = doctorOf(userId);
        ClinicSession s = (lock ? sessionRepository.findByIdForUpdate(sessionId) : sessionRepository.findById(sessionId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found"));
        if (!s.getDoctorId().equals(d.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This is not your session");
        }
        return s;
    }
}