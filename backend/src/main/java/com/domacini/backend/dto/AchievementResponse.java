package com.domacini.backend.dto;

import com.domacini.backend.entity.AchievementType;

// Dostignuce iz kataloga, za stranicu "Kako funkcionise"
public record AchievementResponse(
        String code,
        String name,
        String description,
        String iconUrl,
        AchievementType type,
        int threshold,   // koliko treba, npr. 5 tura
        int points       // poeni dostignuca koje donosi
) {
}
