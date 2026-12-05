package com.domacini.backend.mapper;

import com.domacini.backend.dto.ReviewResponse;
import com.domacini.backend.entity.Review;
import org.mapstruct.Mapper;

import java.util.List;

// reviewer i host (User -> UserSummaryResponse) mapira UserMapper
@Mapper(componentModel = "spring", uses = UserMapper.class)
public interface ReviewMapper {

    ReviewResponse toResponse(Review review);

    List<ReviewResponse> toResponses(List<Review> reviews);
}
