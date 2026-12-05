package com.domacini.backend.dto;

import com.domacini.backend.entity.UserLevel;

public record LevelResponse(
        UserLevel code,
        int requiredAchievementPoints,   // zbir poena dostignuca potreban za nivo
        double pointsMultiplier          // mnozilac bodova domacina
) {

    public static LevelResponse of(UserLevel level) {
        return new LevelResponse(level, level.getRequiredAchievementPoints(), level.getPointsMultiplier());
    }
}
