package com.domacini.backend.controller;

import com.domacini.backend.dto.RulesResponse;
import com.domacini.backend.service.RulesService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/rules")
@RequiredArgsConstructor
public class RulesController {

    private final RulesService rulesService;

    // Javno: stranicu "Kako funkcionise" vide i gosti
    @GetMapping
    public RulesResponse getRules() {
        return rulesService.getRules();
    }
}
