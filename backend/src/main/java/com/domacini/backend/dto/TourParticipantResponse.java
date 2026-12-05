package com.domacini.backend.dto;

import java.util.UUID;

// Gost ili domacin u zahtevu. Email i telefon su popunjeni tek kad je zahtev prihvacen,
// da bi se dogovorili oko ture; do tada su null.
public record TourParticipantResponse(
        UUID id,
        String firstName,
        String lastName,
        String email,
        String phoneNumber
) {
}
