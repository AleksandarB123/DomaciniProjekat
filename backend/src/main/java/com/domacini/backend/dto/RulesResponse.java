package com.domacini.backend.dto;

import java.util.List;

// Pravila igre za stranicu "Kako funkcionise": kategorije mesta, nivoi igraca i dostignuca
public record RulesResponse(
        List<CategoryRuleResponse> categories,
        List<LevelResponse> levels,
        List<AchievementResponse> achievements
) {
}
