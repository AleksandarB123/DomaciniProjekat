package com.domacini.backend.mapper;

import com.domacini.backend.dto.TourParticipantResponse;
import com.domacini.backend.dto.TourRequestResponse;
import com.domacini.backend.entity.CityCategory;
import com.domacini.backend.entity.TourRequest;
import com.domacini.backend.entity.TourRequestStatus;
import com.domacini.backend.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring", imports = CityCategory.class)
public interface TourRequestMapper {

    @Mapping(target = "guest", expression = "java(toParticipant(request.getGuest(), request.getStatus()))")
    @Mapping(target = "host", expression = "java(toParticipant(request.getHost(), request.getStatus()))")
    @Mapping(target = "cityId", source = "city.id")
    @Mapping(target = "cityName", source = "city.name")
    @Mapping(target = "pointsPerTour",
            expression = "java(CityCategory.fromDomesticTourists(request.getCity().getDomesticTourists()).getPointsPerTour())")
    TourRequestResponse toResponse(TourRequest request);

    List<TourRequestResponse> toResponses(List<TourRequest> requests);

    // Email i telefon druge strane vide se tek kad domacin prihvati zahtev (i posle zavrsene ture)
    default TourParticipantResponse toParticipant(User user, TourRequestStatus status) {
        boolean visible = status == TourRequestStatus.ACCEPTED || status == TourRequestStatus.COMPLETED;
        return new TourParticipantResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                visible ? user.getEmail() : null,
                visible ? user.getPhoneNumber() : null
        );
    }
}
