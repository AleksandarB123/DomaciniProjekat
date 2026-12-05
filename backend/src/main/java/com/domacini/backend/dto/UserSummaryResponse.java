package com.domacini.backend.dto;

import java.util.UUID;

// Korisnik u rezultatima pretrage: samo ime, bez kontakt podataka
public record UserSummaryResponse(
        UUID id,
        String firstName,
        String lastName
) {
}
