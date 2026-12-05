package com.domacini.backend.dto;

import java.time.LocalDate;
import java.util.UUID;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// Podaci koje gost salje kad trazi turu od domacina
public record CreateTourRequestRequest(
        @NotNull(message = "Izaberi domaćina")
        UUID hostId,

        @NotNull(message = "Izaberi grad")
        UUID cityId,

        @NotNull(message = "Datum je obavezan")
        @FutureOrPresent(message = "Datum ne može biti u prošlosti")
        LocalDate tourDate,

        @NotNull(message = "Broj gostiju je obavezan")
        @Min(value = 1, message = "Mora biti bar 1 gost")
        @Max(value = 20, message = "Najviše 20 gostiju")
        Integer guestsCount,

        @Size(max = 500, message = "Poruka može imati najviše 500 karaktera")
        String message
) {
}
