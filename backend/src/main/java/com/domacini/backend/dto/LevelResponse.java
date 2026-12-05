package com.domacini.backend.dto;

import com.domacini.backend.entity.UserLevel;

public record LevelResponse(
        UserLevel code,
        int requiredAchievements,
        double pointsMultiplier
) {

    public static LevelResponse of(UserLevel level) {
        return new LevelResponse(level, level.getRequiredAchievements(), level.getPointsMultiplier());
    }
}
