package com.exacom.medichannelmple.backend.repository;

import com.exacom.medichannelmple.backend.entity.Specialisation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SpecialisationRepository extends JpaRepository<Specialisation, Long> {

    boolean existsByNameIgnoreCase(String name);

    List<Specialisation> findByActiveTrueOrderByName();
}