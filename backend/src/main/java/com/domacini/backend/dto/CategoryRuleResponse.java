package com.domacini.backend.dto;

import com.domacini.backend.entity.CityCategory;

// Jedna kategorija mesta: koliko domacih turista godisnje i koliko bodova po turi
public record CategoryRuleResponse(
        CityCategory code,
        Integer minDomesticTourists,
        Integer maxDomesticTourists,
        int pointsPerTour
) {

    public static CategoryRuleResponse of(CityCategory category) {
        return new CategoryRuleResponse(category, category.getMinDomesticTourists(),
                category.getMaxDomesticTourists(), category.getPointsPerTour());
    }
}
