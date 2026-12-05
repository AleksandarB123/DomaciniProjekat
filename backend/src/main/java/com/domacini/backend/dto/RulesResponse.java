package com.domacini.backend.dto;

import java.util.List;

// Pravila igre za stranicu "Kako funkcionise": kategorije mesta i nivoi igraca
public record RulesResponse(
        List<CategoryRuleResponse> categories,
        List<LevelResponse> levels
) {
}
