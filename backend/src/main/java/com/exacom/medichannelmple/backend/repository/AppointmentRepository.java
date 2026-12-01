package com.exacom.medichannelmple.backend.repository;

import com.exacom.medichannelmple.backend.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findBySessionIdOrderByAppointmentNumber(Long sessionId);

    List<Appointment> findByPatientIdOrderByCreatedAtDesc(Long patientId);

    boolean existsBySessionIdAndPatientIdAndStatusNot(Long sessionId, Long patientId, String status);

    Optional<Appointment> findByIdAndPatientId(Long id, Long patientId);
}