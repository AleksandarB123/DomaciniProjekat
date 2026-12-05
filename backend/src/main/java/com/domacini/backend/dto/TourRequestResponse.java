package com.domacini.backend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;
import com.domacini.backend.entity.TourRequestStatus;

public record TourRequestResponse(
        UUID id,
        TourParticipantResponse guest,
        TourParticipantResponse host,
        UUID cityId,
        String cityName,
        LocalDate tourDate,
        Integer guestsCount,
        String message,
        TourRequestStatus status,
        LocalDateTime createdAt,
        LocalDateTime respondedAt
) {
}
