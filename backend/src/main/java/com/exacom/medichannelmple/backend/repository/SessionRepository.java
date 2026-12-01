package com.exacom.medichannelmple.backend.repository;

import com.exacom.medichannelmple.backend.entity.ClinicSession;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface SessionRepository extends JpaRepository<ClinicSession, Long> {

    /** Locks the row so two patients cannot get the same appointment number (BR-03). */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from ClinicSession s where s.id = :id")
    Optional<ClinicSession> findByIdForUpdate(@Param("id") Long id);

    List<ClinicSession> findBySessionDateGreaterThanEqualAndStatusNotOrderBySessionDateAscStartTimeAsc(
            LocalDate from, String status);

    List<ClinicSession> findByDoctorIdOrderBySessionDateDescStartTimeDesc(Long doctorId);
}