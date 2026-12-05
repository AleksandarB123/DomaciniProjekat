package com.domacini.backend.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

// Sto manje domacih turista mesto ima, to vise vredi ugostiti nekoga tamo
@Getter
@RequiredArgsConstructor
public enum CityCategory {

    POPULAR(50),       // preko 60.000 domacih turista godisnje
    MEDIUM(80),        // 20.000 - 60.000
    UNDISCOVERED(120); // ispod 20.000 ili RZS ne prati mesto

    private final int pointsPerTour;

    public static CityCategory fromDomesticTourists(Integer domesticTourists) {
        if (domesticTourists == null || domesticTourists < 20_000) {
            return UNDISCOVERED;
        }
        if (domesticTourists <= 60_000) {
            return MEDIUM;
        }
        return POPULAR;
    }
}
