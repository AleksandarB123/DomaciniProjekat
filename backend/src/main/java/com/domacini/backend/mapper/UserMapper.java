package com.domacini.backend.mapper;

import com.domacini.backend.dto.EarnedAchievementResponse;
import com.domacini.backend.dto.RegisterRequest;
import com.domacini.backend.dto.UserResponse;
import com.domacini.backend.dto.UserSummaryResponse;
import com.domacini.backend.entity.User;
import com.domacini.backend.entity.UserAchievement;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

// componentModel = "spring" znaci da MapStruct pravi Spring bean,
// pa mapper mozes da ubacis u servis kroz konstruktor
@Mapper(componentModel = "spring")
public interface UserMapper {

    // Lozinku ne mapiramo ovde: servis je hesira pre cuvanja.
    // id, isHost, points i achievements dobijaju pocetne vrednosti iz entiteta.
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "password", ignore = true)
    @Mapping(target = "isHost", ignore = true)
    @Mapping(target = "points", ignore = true)
    @Mapping(target = "achievements", ignore = true)
    User toEntity(RegisterRequest request);

    UserResponse toResponse(User user);

    UserSummaryResponse toSummary(User user);

    List<UserSummaryResponse> toSummaries(List<User> users);

    @Mapping(target = "code", source = "achievement.code")
    @Mapping(target = "name", source = "achievement.name")
    @Mapping(target = "description", source = "achievement.description")
    @Mapping(target = "iconUrl", source = "achievement.iconUrl")
    EarnedAchievementResponse toEarnedAchievement(UserAchievement userAchievement);
}
