package com.domacini.backend.controller;

import com.domacini.backend.dto.CityResponse;
import com.domacini.backend.service.CityService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/cities")
@RequiredArgsConstructor
public class CityController {

    private final CityService cityService;

    // Javno: mapa na pocetnoj strani radi i bez prijave
    @GetMapping
    public List<CityResponse> getAll() {
        return cityService.getAll();
    }
}
