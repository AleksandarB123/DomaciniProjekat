package com.domacini.backend.dto;

import java.time.LocalDateTime;

// Dostignuce sa napretkom korisnika, za stranicu "Profil"
public record AchievementProgressResponse(
        String code,
        String name,
        String description,
        String iconUrl,
        int points,              // poeni dostignuca koje donosi
        int threshold,           // koliko treba, npr. 5 tura
        int progress,            // koliko korisnik ima, najvise threshold
        boolean earned,
        LocalDateTime earnedAt   // null dok nije osvojeno
) {
}
