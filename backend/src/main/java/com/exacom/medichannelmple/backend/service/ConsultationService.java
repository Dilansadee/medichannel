package com.exacom.medichannelmple.backend.service;

import com.exacom.medichannelmple.backend.crypto.CryptoService;
import com.exacom.medichannelmple.backend.dto.ConsultDtos.ChatMessageResponse;
import com.exacom.medichannelmple.backend.dto.ConsultDtos.ConsultationResponse;
import com.exacom.medichannelmple.backend.dto.ConsultDtos.NotesRequest;
import com.exacom.medichannelmple.backend.entity.*;
import com.exacom.medichannelmple.backend.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

@Service
public class ConsultationService {

    private final ConsultationRepository consultationRepository;
    private final ChatMessageRepository chatRepository;
    private final AppointmentRepository appointmentRepository;
    private final SessionRepository sessionRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final CryptoService crypto;
    private final NotificationService notifications;
    private final SimpMessagingTemplate messaging;

    public ConsultationService(ConsultationRepository consultationRepository,
                               ChatMessageRepository chatRepository,
                               AppointmentRepository appointmentRepository,
                               SessionRepository sessionRepository,
                               DoctorRepository doctorRepository,
                               PatientRepository patientRepository,
                               CryptoService crypto,
                               NotificationService notifications,
                               SimpMessagingTemplate messaging) {
        this.consultationRepository = consultationRepository;
        this.chatRepository = chatRepository;
        this.appointmentRepository = appointmentRepository;
        this.sessionRepository = sessionRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.crypto = crypto;
        this.notifications = notifications;
        this.messaging = messaging;
    }

    private record Parties(Consultation consultation, Appointment appointment, ClinicSession session,
                           Long doctorUserId, Long patientUserId) {}

    // ---------- doctor ----------

    /** The doctor opens the consultation for the patient who is currently being served. */
    @Transactional
    public ConsultationResponse start(Long doctorUserId, Long appointmentId) {
        Appointment a = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
        ClinicSession s = sessionRepository.findById(a.getSessionId()).orElseThrow();
        Doctor d = doctorRepository.findById(s.getDoctorId()).orElseThrow();
        if (!d.getUserId().equals(doctorUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This is not your appointment");
        }
        if (!a.getStatus().equals("IN_CONSULTATION")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Call this patient first");
        }

        Consultation c = consultationRepository.findByAppointmentId(appointmentId).orElseGet(() -> {
            Consultation created = new Consultation();
            created.setAppointmentId(appointmentId);
            return consultationRepository.save(created);
        });
        return toResponse(c, true);
    }

    public ConsultationResponse doctorView(Long doctorUserId, Long appointmentId) {
        Consultation c = consultationRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No consultation yet"));
        Parties p = parties(c.getId());
        requireDoctor(doctorUserId, p);
        return toResponse(c, true);
    }

    @Transactional
    public ConsultationResponse saveNotes(Long doctorUserId, Long consultationId, NotesRequest r) {
        Parties p = parties(consultationId);
        requireDoctor(doctorUserId, p);
        Consultation c = p.consultation();
        if (!c.getStatus().equals("ACTIVE")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This consultation has ended");
        }
        if (r.diagnosis() != null) c.setDiagnosisEnc(enc(r.diagnosis()));
        if (r.advice() != null) c.setAdviceEnc(enc(r.advice()));
        if (r.prescription() != null) c.setPrescriptionEnc(enc(r.prescription()));
        return toResponse(c, true);
    }

    @Transactional
    public ConsultationResponse end(Long doctorUserId, Long consultationId) {
        Parties p = parties(consultationId);
        requireDoctor(doctorUserId, p);
        Consultation c = p.consultation();
        if (!c.getStatus().equals("ACTIVE")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This consultation has already ended");
        }
        c.setStatus("ENDED");
        c.setEndedAt(Instant.now());
        p.appointment().setStatus("COMPLETED");

        notifications.notifyUser(p.patientUserId(), "CONSULTATION_ENDED",
                "Your consultation has ended. You can now view the doctor's advice.");
        return toResponse(c, true);
    }

    // ---------- patient ----------

    /** Patients see the notes only after the doctor has ended the consultation. */
    public ConsultationResponse patientView(Long patientUserId, Long appointmentId) {
        Patient patient = patientRepository.findByUserId(patientUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Only patients can do this"));
        appointmentRepository.findByIdAndPatientId(appointmentId, patient.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
        Consultation c = consultationRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No consultation yet"));
        return toResponse(c, c.getStatus().equals("ENDED"));
    }

    // ---------- chat (RT-03) ----------

    @Transactional
    public ChatMessageResponse send(Long userId, Long consultationId, String content) {
        Parties p = parties(consultationId);
        String role = roleOf(userId, p);

        if (!p.consultation().getStatus().equals("ACTIVE")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This consultation has ended");
        }
        if (!p.session().getType().equals("ONLINE")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chat is only for online sessions");
        }

        String text = content.trim();
        ChatMessage m = new ChatMessage();
        m.setConsultationId(consultationId);
        m.setSenderId(userId);
        m.setContentEnc(crypto.encrypt(text));
        m = chatRepository.save(m);

        ChatMessageResponse response =
                new ChatMessageResponse(m.getId(), consultationId, userId, role, text, m.getSentAt());

        // delivered only to the two people in this consultation
        LiveService.afterCommit(() -> {
            messaging.convertAndSendToUser(String.valueOf(p.doctorUserId()), "/queue/chat", response);
            messaging.convertAndSendToUser(String.valueOf(p.patientUserId()), "/queue/chat", response);
        });
        return response;
    }

    public List<ChatMessageResponse> messages(Long userId, Long consultationId) {
        Parties p = parties(consultationId);
        roleOf(userId, p);
        return chatRepository.findByConsultationIdOrderBySentAtAsc(consultationId).stream()
                .map(m -> new ChatMessageResponse(m.getId(), consultationId, m.getSenderId(),
                        m.getSenderId().equals(p.doctorUserId()) ? "DOCTOR" : "PATIENT",
                        crypto.decrypt(m.getContentEnc()), m.getSentAt()))
                .toList();
    }

    // ---------- helpers ----------

    private Parties parties(Long consultationId) {
        Consultation c = consultationRepository.findById(consultationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Consultation not found"));
        Appointment a = appointmentRepository.findById(c.getAppointmentId()).orElseThrow();
        ClinicSession s = sessionRepository.findById(a.getSessionId()).orElseThrow();
        Long doctorUserId = doctorRepository.findById(s.getDoctorId()).orElseThrow().getUserId();
        Long patientUserId = patientRepository.findById(a.getPatientId()).orElseThrow().getUserId();
        return new Parties(c, a, s, doctorUserId, patientUserId);
    }

    private void requireDoctor(Long userId, Parties p) {
        if (!userId.equals(p.doctorUserId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This is not your consultation");
        }
    }

    private String roleOf(Long userId, Parties p) {
        if (userId.equals(p.doctorUserId())) return "DOCTOR";
        if (userId.equals(p.patientUserId())) return "PATIENT";
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not part of this consultation");
    }

    private String enc(String value) {
        return value == null || value.isBlank() ? null : crypto.encrypt(value.trim());
    }

    private String dec(String value) {
        return value == null ? null : crypto.decrypt(value);
    }

    private ConsultationResponse toResponse(Consultation c, boolean showNotes) {
        return new ConsultationResponse(c.getId(), c.getAppointmentId(), c.getStatus(),
                showNotes ? dec(c.getDiagnosisEnc()) : null,
                showNotes ? dec(c.getAdviceEnc()) : null,
                showNotes ? dec(c.getPrescriptionEnc()) : null,
                c.getStartedAt(), c.getEndedAt());
    }
}