package com.exacom.medichannelmple.backend.service;

import com.exacom.medichannelmple.backend.dto.Dtos.DoctorResponse;
import com.exacom.medichannelmple.backend.dto.Dtos.SessionRequest;
import com.exacom.medichannelmple.backend.dto.Dtos.SessionResponse;
import com.exacom.medichannelmple.backend.entity.*;
import com.exacom.medichannelmple.backend.repository.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class SessionService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Colombo");

    private final SessionRepository sessionRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final RoomRepository roomRepository;
    private final SpecialisationRepository specialisationRepository;
    private final NotificationService notifications;
    private final LiveService live;

    public SessionService(SessionRepository sessionRepository,
                          AppointmentRepository appointmentRepository,
                          DoctorRepository doctorRepository,
                          RoomRepository roomRepository,
                          SpecialisationRepository specialisationRepository,
                          NotificationService notifications,
                          LiveService live) {
        this.sessionRepository = sessionRepository;
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.roomRepository = roomRepository;
        this.specialisationRepository = specialisationRepository;
        this.notifications = notifications;
        this.live = live;
    }

    /** Public doctor list (search by name or specialisation). */
    public List<DoctorResponse> doctors(Long specialisationId, String name) {
        Map<Long, String> specNames = new HashMap<>();
        specialisationRepository.findAll().forEach(s -> specNames.put(s.getId(), s.getName()));

        return doctorRepository.findAll().stream()
                .filter(Doctor::isActive)
                .filter(d -> specialisationId == null || specialisationId.equals(d.getSpecialisationId()))
                .filter(d -> name == null || name.isBlank()
                        || d.getFullName().toLowerCase().contains(name.trim().toLowerCase()))
                .map(d -> new DoctorResponse(d.getId(), d.getFullName(),
                        specNames.get(d.getSpecialisationId()), d.getQualifications(), d.getFee(), d.getBio()))
                .toList();
    }

    /** Upcoming sessions, optionally filtered by date, type and doctor. */
    public List<SessionResponse> search(LocalDate date, String type, Long doctorId) {
        LocalDate from = date != null ? date : LocalDate.now(ZONE);
        return sessionRepository
                .findBySessionDateGreaterThanEqualAndStatusNotOrderBySessionDateAscStartTimeAsc(from, "CANCELLED")
                .stream()
                .filter(s -> date == null || s.getSessionDate().equals(date))
                .filter(s -> type == null || type.isBlank() || s.getType().equalsIgnoreCase(type))
                .filter(s -> doctorId == null || s.getDoctorId().equals(doctorId))
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public SessionResponse create(SessionRequest r) {
        Doctor doctor = doctorRepository.findById(r.doctorId())
                .filter(Doctor::isActive)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Doctor not found"));

        if (!r.endTime().isAfter(r.startTime())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "End time must be after start time");
        }

        // BR-01: physical sessions need a room, online sessions do not
        if ("PHYSICAL".equals(r.type())) {
            if (r.roomId() == null || !roomRepository.existsById(r.roomId())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A physical session needs a valid room");
            }
        } else if (r.roomId() != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "An online session cannot have a room");
        }

        ClinicSession s = new ClinicSession();
        s.setDoctorId(doctor.getId());
        s.setRoomId(r.roomId());
        s.setSessionDate(r.sessionDate());
        s.setStartTime(r.startTime());
        s.setEndTime(r.endTime());
        s.setType(r.type());
        s.setMaxPatients(r.maxPatients());
        s.setMinutesPerPatient(r.minutesPerPatient());
        s.setFee(r.fee());

        try {
            // BR-02: the database exclusion constraints reject overlapping doctor/room sessions
            s = sessionRepository.saveAndFlush(s);
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "The doctor or the room already has a session at this time");
        }
        live.sessionChanged(s);
        return toResponse(s);
    }

    @Transactional
    public void delay(Long id, int minutes) {
        if (minutes < 0 || minutes > 240) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Delay must be between 0 and 240 minutes");
        }
        ClinicSession s = find(id);
        if (s.getStatus().equals("CANCELLED") || s.getStatus().equals("COMPLETED")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This session can no longer be changed");
        }
        s.setDelayMinutes(minutes);

        String doctor = doctorName(s);
        for (Appointment a : appointmentRepository.findBySessionIdOrderByAppointmentNumber(id)) {
            if (a.getStatus().equals("BOOKED") || a.getStatus().equals("ARRIVED")) {
                notifications.notifyPatient(a.getPatientId(), "SESSION_DELAYED",
                        "Your session with " + doctor + " is delayed by " + minutes + " minutes.");
            }
        }
        live.sessionChanged(s);
    }

    /** Cancelling a session cancels every active appointment in it (records are kept, BR-11). */
    @Transactional
    public int cancel(Long id) {
        ClinicSession s = find(id);
        if (s.getStatus().equals("CANCELLED") || s.getStatus().equals("COMPLETED")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This session can no longer be cancelled");
        }
        s.setStatus("CANCELLED");

        String doctor = doctorName(s);
        int count = 0;
        for (Appointment a : appointmentRepository.findBySessionIdOrderByAppointmentNumber(id)) {
            if (a.getStatus().equals("BOOKED") || a.getStatus().equals("ARRIVED")) {
                a.setStatus("CANCELLED");
                a.setCancelledAt(Instant.now());
                notifications.notifyPatient(a.getPatientId(), "SESSION_CANCELLED",
                        "Your session with " + doctor + " on " + s.getSessionDate() + " was cancelled.");
                count++;
            }
        }
        live.sessionChanged(s);
        return count;
    }

    private ClinicSession find(Long id) {
        return sessionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found"));
    }

    private String doctorName(ClinicSession s) {
        return doctorRepository.findById(s.getDoctorId()).map(Doctor::getFullName).orElse("the doctor");
    }

    public SessionResponse toResponse(ClinicSession s) {
        Doctor doctor = doctorRepository.findById(s.getDoctorId()).orElse(null);
        String specialisation = doctor == null ? null
                : specialisationRepository.findById(doctor.getSpecialisationId()).map(Specialisation::getName).orElse(null);
        String room = s.getRoomId() == null ? null
                : roomRepository.findById(s.getRoomId()).map(Room::getName).orElse(null);

        return new SessionResponse(s.getId(), s.getDoctorId(), doctor == null ? "" : doctor.getFullName(),
                specialisation, room, s.getSessionDate(), s.getStartTime(), s.getEndTime(), s.getType(),
                s.getMaxPatients(), s.getMinutesPerPatient(), s.getFee(), s.getStatus(),
                s.getDelayMinutes(), s.getCurrentNumber(), s.getMaxPatients() - s.getLastNumber());
    }
}