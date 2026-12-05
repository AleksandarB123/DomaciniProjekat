package com.domacini.backend.mapper;

import com.domacini.backend.dto.RegisterRequest;
import com.domacini.backend.dto.UserResponse;
import com.domacini.backend.dto.UserSummaryResponse;
import com.domacini.backend.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

// componentModel = "spring" znaci da MapStruct pravi Spring bean,
// pa mapper mozes da ubacis u servis kroz konstruktor
@Mapper(componentModel = "spring")
public interface UserMapper {

    // Lozinku ne mapiramo ovde: servis je hesira pre cuvanja.
    // id, isHost, points i achievements dobijaju pocetne vrednosti iz entiteta;
    // grad domacina (hostCityId) postavlja AuthService.
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "password", ignore = true)
    @Mapping(target = "isHost", ignore = true)
    @Mapping(target = "points", ignore = true)
    @Mapping(target = "achievements", ignore = true)
    @Mapping(target = "city", ignore = true)
    User toEntity(RegisterRequest request);

    @Mapping(target = "hostCityId", source = "city.id")
    @Mapping(target = "hostCityName", source = "city.name")
    UserResponse toResponse(User user);

    UserSummaryResponse toSummary(User user);
}
