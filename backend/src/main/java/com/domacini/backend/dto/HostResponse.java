package com.domacini.backend.dto;

import java.util.UUID;

// Vodic u gradu, za izbor vodica pri slanju zahteva za turu
public record HostResponse(
        UUID id,
        String firstName,
        String lastName,
        Double averageRating,   // prosecna ocena iz utisaka, jedna decimala; null bez utisaka
        int reviewCount
) {
}
