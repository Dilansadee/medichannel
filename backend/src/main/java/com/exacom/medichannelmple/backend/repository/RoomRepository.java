package com.exacom.medichannelmple.backend.repository;

import com.exacom.medichannelmple.backend.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RoomRepository extends JpaRepository<Room, Long> {

    boolean existsByNameIgnoreCase(String name);

    List<Room> findByActiveTrueOrderByName();
}