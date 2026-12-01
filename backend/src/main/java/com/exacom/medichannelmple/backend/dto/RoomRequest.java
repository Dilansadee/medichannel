package com.exacom.medichannelmple.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RoomRequest(
        @NotBlank @Size(max = 50) String name,
        @Size(max = 100) String location
) {}