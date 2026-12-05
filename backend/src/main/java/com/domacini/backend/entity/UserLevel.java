package com.domacini.backend.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

// Nivoi igraca iz dizajna: poeni dostignuca podizu nivo, a nivo mnozi bodove domacina.
// Poeni dostignuca se ne trose (za razliku od bodova za ture), pa nivo nikad ne pada.
@Getter
@RequiredArgsConstructor
public enum UserLevel {

    BUREK(0, 1.0),
    PLJESKAVICA(100, 1.2),
    SARMA(250, 1.5),
    PRASE_NA_RAZNJU(500, 1.8);

    // Koliko poena dostignuca treba za ovaj nivo (zbir poena svih osvojenih dostignuca)
    private final int requiredAchievementPoints;

    // Bodovi domacina = bodovi mesta x mnozilac nivoa
    private final double pointsMultiplier;

    public static UserLevel fromAchievementPoints(int achievementPoints) {
        UserLevel result = BUREK;
        for (UserLevel level : values()) {
            if (achievementPoints >= level.requiredAchievementPoints) {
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
