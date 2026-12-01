package com.exacom.medichannelmple.backend.service;

import com.exacom.medichannelmple.backend.crypto.CryptoService;
import com.exacom.medichannelmple.backend.entity.Appointment;
import com.exacom.medichannelmple.backend.repository.AppointmentRepository;
import com.exacom.medichannelmple.backend.repository.SessionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** The reception desk: arrivals and payments. Used by managers. */
@Service
public class ReceptionService {

    private final AppointmentRepository appointmentRepository;
    private final SessionRepository sessionRepository;
    private final NotificationService notifications;
    private final JdbcTemplate jdbc;
    private final CryptoService crypto;

    public ReceptionService(AppointmentRepository appointmentRepository,
                            SessionRepository sessionRepository,
                            NotificationService notifications,
                            JdbcTemplate jdbc,
                            CryptoService crypto) {
        this.appointmentRepository = appointmentRepository;
        this.sessionRepository = sessionRepository;
        this.notifications = notifications;
        this.jdbc = jdbc;
        this.crypto = crypto;
    }

    /** Everyone booked in one session, with the patient's decrypted name and phone. */
    public List<Map<String, Object>> sessionAppointments(Long sessionId) {
        if (!sessionRepository.existsById(sessionId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found");
        }
        String sql = """
                select a.id, a.appointment_number, a.booking_ref, a.status, a.payment_status,
                       a.payment_method, p.full_name_enc, p.phone_enc
                from appointments a
                join patients p on p.id = a.patient_id
                where a.session_id = ?
                order by a.appointment_number
                """;
        return jdbc.query(sql, (rs, rowNum) -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("appointmentId", rs.getLong("id"));
            m.put("number", rs.getInt("appointment_number"));
            m.put("bookingRef", rs.getString("booking_ref"));
            m.put("status", rs.getString("status"));
            m.put("paymentStatus", rs.getString("payment_status"));
            m.put("paymentMethod", rs.getString("payment_method"));
            m.put("patientName", crypto.decrypt(rs.getString("full_name_enc")));
            m.put("patientPhone", crypto.decrypt(rs.getString("phone_enc")));
            return m;
        }, sessionId);
    }

    @Transactional
    public void markArrived(Long appointmentId) {
        Appointment a = find(appointmentId);
        if (!a.getStatus().equals("BOOKED")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only a booked appointment can be marked as arrived");
        }
        a.setStatus("ARRIVED");
    }

    @Transactional
    public void pay(Long appointmentId, String method) {
        Appointment a = find(appointmentId);
        if (!a.getStatus().equals("BOOKED") && !a.getStatus().equals("ARRIVED")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This appointment cannot be paid");
        }
        if (!a.getPaymentStatus().equals("PENDING")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This appointment is already paid");
        }
        a.setPaymentStatus("PAID");
        a.setPaymentMethod(method);

        notifications.notifyPatient(a.getPatientId(), "PAYMENT_RECEIVED",
                "Payment received for booking " + a.getBookingRef() + ". Thank you.");
    }

    private Appointment find(Long id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));
    }
}