package com.domacini.backend.service;

import com.domacini.backend.dto.CategoryRuleResponse;
import com.domacini.backend.dto.LevelResponse;
import com.domacini.backend.dto.RulesResponse;
import com.domacini.backend.entity.CityCategory;
import com.domacini.backend.entity.UserLevel;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;

// Kategorije mesta i nivoi se citaju iz enuma po kojima backend i racuna bodove i nivoe,
// a dostignuca iz baze (tabela achievements), pa stranica uvek pokazuje prava pravila
@Service
@RequiredArgsConstructor
public class RulesService {

    private final AchievementService achievementService;

    @Transactional(readOnly = true)
    public RulesResponse getRules() {
        return new RulesResponse(
                Arrays.stream(CityCategory.values()).map(CategoryRuleResponse::of).toList(),
                Arrays.stream(UserLevel.values()).map(LevelResponse::of).toList(),
                achievementService.getCatalog()
        );
    }
}
