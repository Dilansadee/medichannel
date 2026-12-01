package com.exacom.medichannelmple.backend.repository;

import com.exacom.medichannelmple.backend.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    boolean existsBySlmcNumber(String slmcNumber);
}