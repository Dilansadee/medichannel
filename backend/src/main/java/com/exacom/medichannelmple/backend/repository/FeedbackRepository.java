package com.exacom.medichannelmple.backend.repository;

import com.exacom.medichannelmple.backend.entity.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FeedbackRepository extends JpaRepository<Feedback, Long> {

    boolean existsByAppointmentId(Long appointmentId);

    List<Feedback> findByDoctorIdAndStatusOrderByCreatedAtDesc(Long doctorId, String status);

    List<Feedback> findByStatusOrderByCreatedAtDesc(String status);
}