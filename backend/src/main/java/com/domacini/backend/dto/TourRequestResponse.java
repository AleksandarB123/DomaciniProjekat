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
        int pointsPerTour,          // cena ture u ovom gradu (toliko se skida gostu)
        LocalDate tourDate,
        Integer guestsCount,
        String message,
        TourRequestStatus status,
        LocalDateTime createdAt,
        LocalDateTime respondedAt,
        LocalDateTime completedAt,  // null dok tura nije zavrsena
        Integer guestPoints,        // koliko je gost platio; null dok tura nije zavrsena
        Integer hostPoints          // koliko je domacin dobio; null dok tura nije zavrsena
) {
}
