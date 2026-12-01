package com.exacom.medichannelmple.backend.dto;

import jakarta.validation.constraints.*;

public record ManagerRequest(
        @NotBlank @Email @Size(max = 100) String email,

        @NotBlank
        @Size(min = 8, max = 72)
        @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).+$",
                message = "Password needs a letter, a number and a symbol")
        String temporaryPassword,

        @NotBlank @Size(max = 100) String displayName
) {}