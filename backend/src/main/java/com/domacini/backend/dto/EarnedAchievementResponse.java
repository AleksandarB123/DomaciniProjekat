package com.domacini.backend.dto;

import java.time.LocalDateTime;

// Dostignuce koje je korisnik osvojio i kada
public record EarnedAchievementResponse(
        String code,
        String name,
        String description,
        String iconUrl,
        LocalDateTime earnedAt
) {
}
