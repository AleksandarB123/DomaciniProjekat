package com.domacini.backend.controller;

import com.domacini.backend.dto.CityResponse;
import com.domacini.backend.dto.CityReviewsResponse;
import com.domacini.backend.dto.HostResponse;
import com.domacini.backend.service.CityService;
import com.domacini.backend.service.HostService;
import com.domacini.backend.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/cities")
@RequiredArgsConstructor
public class CityController {

    private final CityService cityService;
    private final ReviewService reviewService;
    private final HostService hostService;

    // Javno: mapa na pocetnoj strani radi i bez prijave
    @GetMapping
    public List<CityResponse> getAll() {
        return cityService.getAll();
    }

    // Javno (GET /api/cities/** je u permitAll): utisci gostiju za karticu grada
    @GetMapping("/{id}/reviews")
    public CityReviewsResponse getReviews(@PathVariable UUID id) {
        return reviewService.getForCity(id);
    }

    // Javno: vodici u gradu sa ocenama, za izbor vodica pri slanju zahteva za turu
    @GetMapping("/{id}/hosts")
    public List<HostResponse> getHosts(@PathVariable UUID id) {
        return hostService.getHostsInCity(id);
    }
}
