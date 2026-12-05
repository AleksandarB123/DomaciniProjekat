package com.domacini.backend.entity;

// Tok zahteva: PENDING -> ACCEPTED ili REJECTED (domacin), PENDING/ACCEPTED -> CANCELLED (gost)
public enum TourRequestStatus {
    PENDING,
    ACCEPTED,
    REJECTED,
    CANCELLED
}
