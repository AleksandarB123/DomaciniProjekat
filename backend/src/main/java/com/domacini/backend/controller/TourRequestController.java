package com.domacini.backend.controller;

import com.domacini.backend.dto.CreateTourRequestRequest;
import com.domacini.backend.dto.TourRequestResponse;
import com.domacini.backend.service.TourRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

// Svi endpointi traze prijavu; ko salje zahtev cita se iz tokena
@RestController
@RequestMapping("/api/tour-requests")
@RequiredArgsConstructor
public class TourRequestController {

    private final TourRequestService tourRequestService;

    // Gost salje zahtev domacinu
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TourRequestResponse create(@AuthenticationPrincipal Jwt jwt,
                                      @Valid @RequestBody CreateTourRequestRequest request) {
        return tourRequestService.create(userId(jwt), request);
    }

    // Zahtevi koje sam poslao
    @GetMapping("/sent")
    public List<TourRequestResponse> sent(@AuthenticationPrincipal Jwt jwt) {
        return tourRequestService.getSent(userId(jwt));
    }

    // Zahtevi koje sam dobio kao domacin
    @GetMapping("/received")
    public List<TourRequestResponse> received(@AuthenticationPrincipal Jwt jwt) {
        return tourRequestService.getReceived(userId(jwt));
    }

    @PostMapping("/{id}/accept")
    public TourRequestResponse accept(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        return tourRequestService.accept(id, userId(jwt));
    }

    @PostMapping("/{id}/reject")
    public TourRequestResponse reject(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        return tourRequestService.reject(id, userId(jwt));
    }

    @PostMapping("/{id}/cancel")
    public TourRequestResponse cancel(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        return tourRequestService.cancel(id, userId(jwt));
    }

    // Gost potvrdjuje da je tura zavrsena: gostu se skidaju bodovi, domacinu se dodaju
    @PostMapping("/{id}/complete")
    public TourRequestResponse complete(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        return tourRequestService.complete(id, userId(jwt));
    }

    private UUID userId(Jwt jwt) {
        return UUID.fromString(jwt.getSubject());
    }
}
