package com.domacini.backend.mapper;

import com.domacini.backend.dto.TourParticipantResponse;
import com.domacini.backend.dto.TourRequestResponse;
import com.domacini.backend.entity.TourRequest;
import com.domacini.backend.entity.TourRequestStatus;
import com.domacini.backend.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface TourRequestMapper {

    @Mapping(target = "guest", expression = "java(toParticipant(request.getGuest(), request.getStatus()))")
    @Mapping(target = "host", expression = "java(toParticipant(request.getHost(), request.getStatus()))")
    @Mapping(target = "cityId", source = "city.id")
    @Mapping(target = "cityName", source = "city.name")
    TourRequestResponse toResponse(TourRequest request);

    List<TourRequestResponse> toResponses(List<TourRequest> requests);

    // Email i telefon druge strane vide se tek kad domacin prihvati zahtev
    default TourParticipantResponse toParticipant(User user, TourRequestStatus status) {
        boolean accepted = status == TourRequestStatus.ACCEPTED;
        return new TourParticipantResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                accepted ? user.getEmail() : null,
                accepted ? user.getPhoneNumber() : null
        );
    }
}
