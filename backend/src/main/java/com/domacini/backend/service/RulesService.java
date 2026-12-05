package com.domacini.backend.service;

import com.domacini.backend.dto.CategoryRuleResponse;
import com.domacini.backend.dto.LevelResponse;
import com.domacini.backend.dto.RulesResponse;
import com.domacini.backend.entity.CityCategory;
import com.domacini.backend.entity.UserLevel;
import org.springframework.stereotype.Service;

import java.util.Arrays;

// Pravila se ne cuvaju u bazi: citaju se iz enuma po kojima backend i racuna bodove i nivoe
@Service
public class RulesService {

    public RulesResponse getRules() {
        return new RulesResponse(
                Arrays.stream(CityCategory.values()).map(CategoryRuleResponse::of).toList(),
                Arrays.stream(UserLevel.values()).map(LevelResponse::of).toList()
        );
    }
}
