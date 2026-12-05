package com.domacini.backend.dto;

import java.util.List;

// Sve sto stranica "Profil" prikazuje o prijavljenom korisniku
public record ProfileResponse(
        UserResponse user,
        int achievementCount,
        LevelResponse level,
        LevelResponse nextLevel,      // null kad je korisnik na najvisem nivou
        List<LevelResponse> levels,   // svi nivoi, za prikaz napretka
        List<EarnedAchievementResponse> achievements
) {
}
