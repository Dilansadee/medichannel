package com.exacom.medichannelmple.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SpecialisationRequest(
        @NotBlank @Size(max = 100) String name,
        @Size(max = 255) String description
) {}