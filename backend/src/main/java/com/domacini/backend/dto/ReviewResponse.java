package com.domacini.backend.dto;

import java.time.LocalDateTime;
import java.util.UUID;

// Jedan utisak: ko ga je ostavio (gost) i ko ga je vodio (domacin)
public record ReviewResponse(
        UUID id,
        int rating,
        String comment,
        LocalDateTime createdAt,
        UserSummaryResponse reviewer,
        UserSummaryResponse host
) {
}
