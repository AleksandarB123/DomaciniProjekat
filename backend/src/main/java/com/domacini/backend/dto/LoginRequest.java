package com.domacini.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

// Podaci koje frontend salje pri prijavi
public record LoginRequest(

        @NotBlank(message = "Email je obavezan")
        @Email(message = "Email nije ispravan")
        String email,

        @NotBlank(message = "Lozinka je obavezna")
        String password
) {
}
