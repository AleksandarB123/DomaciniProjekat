package com.domacini.backend.entity;

// Tok zahteva: PENDING -> ACCEPTED ili REJECTED (domacin), PENDING/ACCEPTED -> CANCELLED (gost),
// ACCEPTED -> COMPLETED kad gost potvrdi da je tura zavrsena (tada se prenose bodovi)
public enum TourRequestStatus {
    PENDING,
    ACCEPTED,
    REJECTED,
    CANCELLED,
    COMPLETED
}
