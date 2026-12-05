package com.domacini.backend.dto;

import java.util.UUID;

// Podaci o korisniku koje backend vraca frontendu (bez lozinke)
public record UserResponse(
        UUID id,
        String firstName,
        String lastName,
        String email,
        String phoneNumber,
        Boolean isHost,
        Integer points
) {
}
