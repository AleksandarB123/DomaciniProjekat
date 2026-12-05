package com.domacini.backend.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

// Nivoi igraca iz dizajna: dostignuca podizu nivo, a nivo mnozi bodove domacina
@Getter
@RequiredArgsConstructor
public enum UserLevel {

    BUREK(0, 1.0),
    PLJESKAVICA(5, 1.2),
    SARMA(15, 1.5),
    PRASE_NA_RAZNJU(30, 1.8);

    // Koliko dostignuca treba za ovaj nivo
    private final int requiredAchievements;

    // Bodovi domacina = bodovi mesta x mnozilac nivoa
    private final double pointsMultiplier;

    public static UserLevel fromAchievementCount(int achievementCount) {
        UserLevel result = BUREK;
        for (UserLevel level : values()) {
            if (achievementCount >= level.requiredAchievements) {
                result = level;
            }
        }
        return result;
    }

    // Sledeci nivo, ili null ako je ovo najvisi
    public UserLevel next() {
        int nextIndex = ordinal() + 1;
        return nextIndex < values().length ? values()[nextIndex] : null;
    }
}
