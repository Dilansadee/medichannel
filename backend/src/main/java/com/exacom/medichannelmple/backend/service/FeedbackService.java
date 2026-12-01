package com.exacom.medichannelmple.backend.service;

import com.exacom.medichannelmple.backend.dto.MoreDtos.FeedbackRequest;
import com.exacom.medichannelmple.backend.dto.MoreDtos.FeedbackResponse;
import com.exacom.medichannelmple.backend.entity.*;
import com.exacom.medichannelmple.backend.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@Service
public class FeedbackService {

    private final FeedbackRepository feedbackRepository;
    private final AppointmentRepository appointmentRepository;
    private final SessionRepository sessionRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;

    public FeedbackService(FeedbackRepository feedbackRepository,
                           AppointmentRepository appointmentRepository,
                           SessionRepository sessionRepository,
                           PatientRepository patientRepository,
                           DoctorRepository doctorRepository) {
        this.feedbackRepository = feedbackRepository;
        this.appointmentRepository = appointmentRepository;
        this.sessionRepository = sessionRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
    }

    /** One review per completed appointment. It stays hidden until a manager approves it. */
    @Transactional
    public FeedbackResponse submit(Long userId, FeedbackRequest r) {
        Patient patient = patientRepository.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Only patients can do this"));
        Appointment a = appointmentRepository.findByIdAndPatientId(r.appointmentId(), patient.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

        if (!a.getStatus().equals("COMPLETED")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You can only review a completed appointment");
        }
        if (feedbackRepository.existsByAppointmentId(a.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You already reviewed this appointment");
        }

        ClinicSession s = sessionRepository.findById(a.getSessionId()).orElseThrow();

        Feedback f = new Feedback();
        f.setAppointmentId(a.getId());
        f.setPatientId(patient.getId());
        f.setDoctorId(s.getDoctorId());
        f.setRating(r.rating());
        f.setComment(r.comment() == null || r.comment().isBlank() ? null : r.comment().trim());
        return toResponse(feedbackRepository.save(f));
    }

    /** Public: only approved reviews, no patient details. */
    public Map<String, Object> publicForDoctor(Long doctorId) {
        List<FeedbackResponse> reviews = feedbackRepository
                .findByDoctorIdAndStatusOrderByCreatedAtDesc(doctorId, "APPROVED").stream()
                .map(this::toResponse)
                .toList();
        double average = reviews.stream().mapToInt(FeedbackResponse::rating).average().orElse(0);
        double rounded = Math.round(average * 100.0) / 100.0;
        return Map.of("averageRating", rounded, "count", reviews.size(), "reviews", reviews);
    }

    public List<FeedbackResponse> byStatus(String status) {
        return feedbackRepository.findByStatusOrderByCreatedAtDesc(status).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public void setStatus(Long id, String value) {
        if (!value.equals("APPROVED") && !value.equals("HIDDEN")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status must be APPROVED or HIDDEN");
        }
        Feedback f = feedbackRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Feedback not found"));
        f.setStatus(value);
    }

    private FeedbackResponse toResponse(Feedback f) {
        String doctor = doctorRepository.findById(f.getDoctorId()).map(Doctor::getFullName).orElse("");
        return new FeedbackResponse(f.getId(), f.getDoctorId(), doctor, f.getRating(),
                f.getComment(), f.getStatus(), f.getCreatedAt());
    }
}