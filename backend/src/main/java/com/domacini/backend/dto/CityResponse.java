package com.domacini.backend.dto;

import com.domacini.backend.entity.CityCategory;

import java.util.UUID;

// Grad za mapu utisaka na pocetnoj strani
public record CityResponse(
        UUID id,
        String name,
        String specialty,
        Integer domesticTourists,
        CityCategory category,
        int pointsPerTour,
        Double mapX,
        Double mapY
) {
}
