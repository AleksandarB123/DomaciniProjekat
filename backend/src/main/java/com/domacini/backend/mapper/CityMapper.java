package com.domacini.backend.mapper;

import com.domacini.backend.dto.CityResponse;
import com.domacini.backend.entity.City;
import com.domacini.backend.entity.CityCategory;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring", imports = CityCategory.class)
public interface CityMapper {

    // Kategorija i bodovi se ne cuvaju u bazi, nego racunaju iz broja domacih turista
    @Mapping(target = "category",
            expression = "java(CityCategory.fromDomesticTourists(city.getDomesticTourists()))")
    @Mapping(target = "pointsPerTour",
            expression = "java(CityCategory.fromDomesticTourists(city.getDomesticTourists()).getPointsPerTour())")
    CityResponse toResponse(City city);

    List<CityResponse> toResponses(List<City> cities);
}
