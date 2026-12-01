package com.exacom.medichannelmple.backend.controller;

import com.exacom.medichannelmple.backend.dto.RoomRequest;
import com.exacom.medichannelmple.backend.dto.SpecialisationRequest;
import com.exacom.medichannelmple.backend.entity.Room;
import com.exacom.medichannelmple.backend.entity.Specialisation;
import com.exacom.medichannelmple.backend.service.CatalogService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    /** Public: anyone can see the specialisations. */
    @GetMapping("/api/public/specialisations")
    public List<Specialisation> publicSpecialisations() {
        return catalogService.activeSpecialisations();
    }

    @PostMapping("/api/manager/specialisations")
    @ResponseStatus(HttpStatus.CREATED)
    public Specialisation createSpecialisation(@Valid @RequestBody SpecialisationRequest request) {
        return catalogService.createSpecialisation(request);
    }

    @GetMapping("/api/manager/rooms")
    public List<Room> rooms() {
        return catalogService.activeRooms();
    }

    @PostMapping("/api/manager/rooms")
    @ResponseStatus(HttpStatus.CREATED)
    public Room createRoom(@Valid @RequestBody RoomRequest request) {
        return catalogService.createRoom(request);
    }
}