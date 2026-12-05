package com.domacini.backend.service;

import com.domacini.backend.dto.HostResponse;
import com.domacini.backend.entity.User;
import com.domacini.backend.exception.NotFoundException;
import com.domacini.backend.repository.CityRepository;
import com.domacini.backend.repository.ReviewRepository;
import com.domacini.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

// Vodici (domacini) po gradovima, za izbor vodica pri slanju zahteva za turu
@Service
@RequiredArgsConstructor
public class HostService {

    private final UserRepository userRepository;
    private final CityRepository cityRepository;
    private final ReviewRepository reviewRepository;

    // Vodici u gradu sa prosecnom ocenom iz utisaka; najbolje ocenjeni prvi, pa oni sa vise utisaka, pa po imenu
    @Transactional(readOnly = true)
    public List<HostResponse> getHostsInCity(UUID cityId) {
        if (!cityRepository.existsById(cityId)) {
            throw new NotFoundException("Grad ne postoji");
        }

        List<User> hosts = userRepository.findByIsHostTrueAndCityId(cityId);
        if (hosts.isEmpty()) {
            return List.of();
        }

        Map<UUID, ReviewRepository.HostRating> ratings = reviewRepository
                .findHostRatings(hosts.stream().map(User::getId).toList())
                .stream()
                .collect(Collectors.toMap(ReviewRepository.HostRating::getHostId, Function.identity()));

        return hosts.stream()
                .map(host -> {
                    ReviewRepository.HostRating rating = ratings.get(host.getId());
                    Double average = rating == null ? null : Math.round(rating.getAverage() * 10) / 10.0;
                    int count = rating == null ? 0 : rating.getCount().intValue();
                    return new HostResponse(host.getId(), host.getFirstName(), host.getLastName(), average, count);
                })
                .sorted(Comparator
                        .comparing((HostResponse h) -> h.averageRating() == null ? 0.0 : h.averageRating()).reversed()
                        .thenComparing(HostResponse::reviewCount, Comparator.reverseOrder())
                        .thenComparing(HostResponse::firstName)
                        .thenComparing(HostResponse::lastName))
                .toList();
    }
}
