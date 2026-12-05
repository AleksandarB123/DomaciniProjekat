package com.domacini.backend.exception;

import java.time.LocalDateTime;
import java.util.Map;

// Isti oblik greske za ceo API, da je frontend obradjuje na jednom mestu
public record ErrorResponse(
        LocalDateTime timestamp,
        int status,
        String message,
        String path,
        Map<String, String> errors
) {
}
