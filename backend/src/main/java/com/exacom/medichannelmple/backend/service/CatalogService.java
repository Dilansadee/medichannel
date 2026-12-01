package com.exacom.medichannelmple.backend.service;

import com.exacom.medichannelmple.backend.dto.RoomRequest;
import com.exacom.medichannelmple.backend.dto.SpecialisationRequest;
import com.exacom.medichannelmple.backend.entity.Room;
import com.exacom.medichannelmple.backend.entity.Specialisation;
import com.exacom.medichannelmple.backend.repository.RoomRepository;
import com.exacom.medichannelmple.backend.repository.SpecialisationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CatalogService {

    private final SpecialisationRepository specialisationRepository;
    private final RoomRepository roomRepository;

    public CatalogService(SpecialisationRepository specialisationRepository,
                          RoomRepository roomRepository) {
        this.specialisationRepository = specialisationRepository;
        this.roomRepository = roomRepository;
    }

    public List<Specialisation> activeSpecialisations() {
        return specialisationRepository.findByActiveTrueOrderByName();
    }

    public Specialisation createSpecialisation(SpecialisationRequest r) {
        if (specialisationRepository.existsByNameIgnoreCase(r.name().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This specialisation already exists");
        }
        Specialisation s = new Specialisation();
        s.setName(r.name().trim());
        s.setDescription(r.description());
        return specialisationRepository.save(s);
    }

    public List<Room> activeRooms() {
        return roomRepository.findByActiveTrueOrderByName();
    }

    public Room createRoom(RoomRequest r) {
        if (roomRepository.existsByNameIgnoreCase(r.name().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This room already exists");
        }
        Room room = new Room();
        room.setName(r.name().trim());
        room.setLocation(r.location());
        return roomRepository.save(room);
    }
}