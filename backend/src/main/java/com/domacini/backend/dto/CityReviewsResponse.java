package com.domacini.backend.dto;

import java.util.List;

// Utisci za karticu grada na mapi
public record CityReviewsResponse(
        Double averageRating,   // null kad grad nema nijedan utisak
        int reviewCount,
        List<ReviewResponse> reviews
) {
}
