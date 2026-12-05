package com.domacini.backend.dto;

// Odgovor na uspesnu prijavu: token za dalje zahteve i podaci o korisniku
public record AuthResponse(
        String token,
        UserResponse user
) {
}
