package com.domacini.backend.service;

import com.domacini.backend.dto.CityReviewsResponse;
import com.domacini.backend.dto.ReviewResponse;
import com.domacini.backend.exception.NotFoundException;
import com.domacini.backend.mapper.ReviewMapper;
import com.domacini.backend.repository.CityRepository;
import com.domacini.backend.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final CityRepository cityRepository;
    private final ReviewMapper reviewMapper;

    // Svi utisci za grad (najnoviji prvi) i prosecna ocena, zaokruzena na jednu decimalu
    @Transactional(readOnly = true)
    public CityReviewsResponse getForCity(UUID cityId) {
        if (!cityRepository.existsById(cityId)) {
            throw new NotFoundException("Grad ne postoji");
        }

        List<ReviewResponse> reviews = reviewMapper.toResponses(
                reviewRepository.findByCityIdOrderByCreatedAtDesc(cityId));

        Double average = reviews.isEmpty()
                ? null
                : Math.round(reviews.stream().mapToInt(ReviewResponse::rating).average().orElse(0) * 10) / 10.0;

        return new CityReviewsResponse(average, reviews.size(), reviews);
    }
}
