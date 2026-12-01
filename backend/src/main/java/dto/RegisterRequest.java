package com.exacom.medichannelmple.backend.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record RegisterRequest(
        @NotBlank @Size(max = 100) String fullName,

        @NotBlank
        @Pattern(regexp = "^([0-9]{9}[VvXx]|[0-9]{12})$", message = "Invalid NIC number")
        String nic,

        @NotNull @Past LocalDate dateOfBirth,

        @NotBlank
        @Pattern(regexp = "^(MALE|FEMALE|OTHER)$", message = "Gender must be MALE, FEMALE or OTHER")
        String gender,

        @NotBlank
        @Pattern(regexp = "^07[0-9]{8}$", message = "Phone must be in the form 07XXXXXXXX")
        String phone,

        @NotBlank @Email @Size(max = 100) String email,

        @NotBlank @Size(max = 255) String address,

        @NotBlank
        @Size(min = 8, max = 72)
        @Pattern(regexp = "^(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).+$",
                message = "Password needs a letter, a number and a symbol")
        String password
) {}