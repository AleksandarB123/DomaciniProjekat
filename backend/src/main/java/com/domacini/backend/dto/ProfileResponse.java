package com.domacini.backend.dto;

import java.util.List;

// Sve sto stranica "Profil" prikazuje o prijavljenom korisniku
public record ProfileResponse(
        UserResponse user,
        int achievementCount,         // koliko dostignuca je osvojio
        int achievementPoints,        // zbir poena osvojenih dostignuca; od njega zavisi nivo
        LevelResponse level,
        LevelResponse nextLevel,      // null kad je korisnik na najvisem nivou
        List<LevelResponse> levels,   // svi nivoi, za prikaz napretka
        List<AchievementProgressResponse> achievements   // sva: osvojena prva (najnovije gore), pa najbliza osvajanju
) {
}
