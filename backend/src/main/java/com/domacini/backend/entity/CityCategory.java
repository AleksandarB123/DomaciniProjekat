package com.domacini.backend.entity;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

// Sto manje domacih turista mesto ima, to vise vredi ugostiti nekoga tamo
@Getter
@RequiredArgsConstructor
public enum CityCategory {

    POPULAR(50, 60_001, null),         // preko 60.000 domacih turista godisnje
    MEDIUM(80, 20_000, 60_000),        // 20.000 - 60.000
    UNDISCOVERED(120, null, 19_999);   // ispod 20.000 ili RZS ne prati mesto

    private final int pointsPerTour;

    // Granice broja domacih turista godisnje, obe ukljucene; null znaci da granice nema.
    // Iste granice prikazuje i stranica "Kako funkcionise" (GET /api/rules).
    private final Integer minDomesticTourists;
    private final Integer maxDomesticTourists;

    public static CityCategory fromDomesticTourists(Integer domesticTourists) {
        // Mesto koje RZS ne prati posebno racuna se kao neotkriveno
        if (domesticTourists == null) {
            return UNDISCOVERED;
        }
        for (CityCategory category : values()) {
            if (category.contains(domesticTourists)) {
                return category;
            }
        }
        return UNDISCOVERED;
    }

    private boolean contains(int domesticTourists) {
        return (minDomesticTourists == null || domesticTourists >= minDomesticTourists)
                && (maxDomesticTourists == null || domesticTourists <= maxDomesticTourists);
    }
}
