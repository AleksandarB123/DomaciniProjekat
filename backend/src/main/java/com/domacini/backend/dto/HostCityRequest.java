package com.domacini.backend.dto;

import java.util.UUID;
import jakarta.validation.constraints.NotNull;

// Korisnik postaje domacin (vodic) u izabranom gradu, ili menja grad
public record HostCityRequest(
        @NotNull(message = "Izaberi grad")
        UUID cityId
) {
}
