package com.domacini.backend.mapper;

import com.domacini.backend.dto.AchievementProgressResponse;
import com.domacini.backend.dto.AchievementResponse;
import com.domacini.backend.entity.Achievement;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.time.LocalDateTime;
import java.util.List;

@Mapper(componentModel = "spring")
public interface AchievementMapper {

    AchievementResponse toResponse(Achievement achievement);

    List<AchievementResponse> toResponses(List<Achievement> achievements);

    // Dostignuce sa napretkom korisnika; earnedAt je null dok ga ne osvoji
    @Mapping(target = "progress", source = "progress")
    @Mapping(target = "earnedAt", source = "earnedAt")
    @Mapping(target = "earned", expression = "java(earnedAt != null)")
    AchievementProgressResponse toProgress(Achievement achievement, int progress, LocalDateTime earnedAt);
}
