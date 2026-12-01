package com.exacom.medichannelmple.backend.service;

import com.exacom.medichannelmple.backend.crypto.CryptoService;
import com.exacom.medichannelmple.backend.dto.Dtos.AppointmentResponse;
import com.exacom.medichannelmple.backend.dto.Dtos.BookRequest;
import com.exacom.medichannelmple.backend.entity.*;
import com.exacom.medichannelmple.backend.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;

@Service
public class BookingService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Colombo");
    private static final String REF_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private final SecureRandom random = new SecureRandom();

    private final SessionRepository sessionRepository;
    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final RoomRepository roomRepository;
    private final CryptoService crypto;
    private final NotificationService notifications;
    private final LiveService live;

    public BookingService(SessionRepository sessionRepository,
                          AppointmentRepository appointmentRepository,
                          PatientRepository patientRepository,
                          DoctorRepository doctorRepository,
                          RoomRepository roomRepository,
                          CryptoService crypto,
                          NotificationService notifications,
                          LiveService live) {
        this.sessionRepository = sessionRepository;
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.roomRepository = roomRepository;
        this.crypto = crypto;
        this.notifications = notifications;
        this.live = live;
    }

    @Transactional
    public AppointmentResponse book(Long userId, BookRequest r) {
        Patient patient = patientOf(userId);

        // The row is locked until this transaction ends, so two patients can never get the same number (BR-03)
        ClinicSession s = sessionRepository.findByIdForUpdate(r.sessionId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found"));

        if (!s.getStatus().equals("SCHEDULED") && !s.getStatus().equals("OPEN")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This session is not open for booking");
        }

        // BR-05: booking closes 1 hour (physical) or 30 minutes (online) before the session
        int closeMinutes = "PHYSICAL".equals(s.getType()) ? 60 : 30;
        LocalDateTime start = LocalDateTime.of(s.getSessionDate(), s.getStartTime());
        if (LocalDateTime.now(ZONE).isAfter(start.minusMinutes(closeMinutes))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Booking for this session is closed");
        }

        // BR-04: one active appointment per patient per session
        if (appointmentRepository.existsBySessionIdAndPatientIdAndStatusNot(s.getId(), patient.getId(), "CANCELLED")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You already have an appointment in this session");
        }

        // BR-03: numbers start at 1, are never reused and never exceed the maximum
        if (s.getLastNumber() >= s.getMaxPatients()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This session is full");
        }
        int number = s.getLastNumber() + 1;
        s.setLastNumber(number);

        Appointment a = new Appointment();
        a.setSessionId(s.getId());
        a.setPatientId(patient.getId());
        a.setAppointmentNumber(number);
        a.setBookingRef(newBookingRef());
        a.setReasonEnc(crypto.encrypt(r.reason().trim()));
        a = appointmentRepository.save(a);

        String doctor = doctorRepository.findById(s.getDoctorId()).map(Doctor::getFullName).orElse("the doctor");
        notifications.notifyUser(userId, "BOOKING_CONFIRMED",
                "Booking " + a.getBookingRef() + " confirmed with " + doctor + ". Your number is " + number + ".");
        live.sessionChanged(s);

        return toResponse(a, s);
    }

    public List<AppointmentResponse> mine(Long userId) {
        Patient patient = patientOf(userId);
        return appointmentRepository.findByPatientIdOrderByCreatedAtDesc(patient.getId()).stream()
                .map(a -> toResponse(a, sessionRepository.findById(a.getSessionId()).orElseThrow()))
                .toList();
    }

    /** BR-07: only unpaid appointments, until 3 hours before the session. The record is kept. */
    @Transactional
    public void cancel(Long userId, Long appointmentId) {
        Patient patient = patientOf(userId);
        Appointment a = appointmentRepository.findByIdAndPatientId(appointmentId, patient.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

        if (!a.getStatus().equals("BOOKED")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This appointment can no longer be cancelled");
        }
        if (!a.getPaymentStatus().equals("PENDING")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A paid appointment cannot be cancelled online");
        }

        ClinicSession s = sessionRepository.findById(a.getSessionId()).orElseThrow();
        LocalDateTime start = LocalDateTime.of(s.getSessionDate(), s.getStartTime());
        if (LocalDateTime.now(ZONE).isAfter(start.minusHours(3))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Cancellation closes 3 hours before the session");
        }

        a.setStatus("CANCELLED");
        a.setCancelledAt(Instant.now());
        live.sessionChanged(s);
    }

    private Patient patientOf(Long userId) {
        return patientRepository.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Only patients can do this"));
    }

    private String newBookingRef() {
        StringBuilder sb = new StringBuilder("MC-");
        for (int i = 0; i < 8; i++) {
            sb.append(REF_CHARS.charAt(random.nextInt(REF_CHARS.length())));
        }
        return sb.toString();
    }

    private AppointmentResponse toResponse(Appointment a, ClinicSession s) {
        // BR-06: estimated time = start + (number - 1) x minutes per patient + delay
        LocalTime estimated = s.getStartTime()
                .plusMinutes((long) (a.getAppointmentNumber() - 1) * s.getMinutesPerPatient() + s.getDelayMinutes());

        String doctor = doctorRepository.findById(s.getDoctorId()).map(Doctor::getFullName).orElse("");
        String room = s.getRoomId() == null ? null
                : roomRepository.findById(s.getRoomId()).map(Room::getName).orElse(null);

        return new AppointmentResponse(a.getId(), a.getBookingRef(), s.getId(), a.getAppointmentNumber(),
                s.getSessionDate(), estimated, s.getType(), doctor, room, a.getStatus(), a.getPaymentStatus(),
                crypto.decrypt(a.getReasonEnc()), s.getCurrentNumber());
    }
}