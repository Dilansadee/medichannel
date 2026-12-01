package com.exacom.medichannelmple.backend.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record DoctorRequest(
        @NotBlank @Email @Size(max = 100) String email,

        @NotBlank
        @Size(min = 8, max = 72)
        @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).+$",
                message = "Password needs a letter, a number and a symbol")
        String temporaryPassword,

        @NotBlank @Size(max = 100) String fullName,
        @NotBlank @Size(max = 30) String slmcNumber,
        @NotNull Long specialisationId,
        @NotBlank @Size(max = 255) String qualifications,
        @NotNull @DecimalMin("0.00") BigDecimal fee,
        String bio
) {}