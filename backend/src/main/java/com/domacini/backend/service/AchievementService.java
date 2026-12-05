package com.domacini.backend.service;

import com.domacini.backend.dto.AchievementProgressResponse;
import com.domacini.backend.dto.AchievementResponse;
import com.domacini.backend.entity.Achievement;
import com.domacini.backend.entity.AchievementType;
import com.domacini.backend.entity.City;
import com.domacini.backend.entity.CityCategory;
import com.domacini.backend.entity.TourRequestStatus;
import com.domacini.backend.entity.User;
import com.domacini.backend.entity.UserAchievement;
import com.domacini.backend.mapper.AchievementMapper;
import com.domacini.backend.repository.AchievementRepository;
import com.domacini.backend.repository.ReviewRepository;
import com.domacini.backend.repository.TourRequestRepository;
import com.domacini.backend.repository.UserAchievementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

// Dostignuca: svako nosi poene, a zbir poena osvojenih dostignuca odredjuje nivo igraca (UserLevel).
// Poeni dostignuca nisu bodovi kojima se placaju ture. Dostignuca se dodeljuju sama: posle zavrsene ture
// (TourRequestService.complete) i pri otvaranju profila (UserService.getProfile), ako je korisnik u
// medjuvremenu stigao do nekog praga, npr. dobio peti utisak sa ocenom 5.
@Service
@RequiredArgsConstructor
public class AchievementService {

    // Ocena koja se broji za FIVE_STAR_REVIEWS
    private static final int TOP_RATING = 5;

    // Katalog: prvo dostignuca turiste pa domacina (redosled u AchievementType), unutar tipa od najlakseg
    private static final Comparator<Achievement> CATALOG_ORDER =
            Comparator.comparing(Achievement::getType).thenComparing(Achievement::getThreshold);

    // Profil: osvojena prva (najnovije gore), pa ona koja su najbliza osvajanju.
    // Sortiranje je stabilno, pa jednaka ostaju u redosledu kataloga.
    private static final Comparator<AchievementProgressResponse> PROFILE_ORDER =
            Comparator.comparing(AchievementProgressResponse::earned).reversed()
                    .thenComparing(AchievementProgressResponse::earnedAt,
                            Comparator.nullsLast(Comparator.reverseOrder()))
                    .thenComparing(a -> (double) a.progress() / Math.max(1, a.threshold()),
                            Comparator.reverseOrder());

    private final AchievementRepository achievementRepository;
    private final UserAchievementRepository userAchievementRepository;
    private final TourRequestRepository tourRequestRepository;
    private final ReviewRepository reviewRepository;
    private final AchievementMapper achievementMapper;

    // Sva dostignuca, za stranicu "Kako funkcionise"
    @Transactional(readOnly = true)
    public List<AchievementResponse> getCatalog() {
        return achievementMapper.toResponses(catalog());
    }

    // Dodeljuje dostignuca do kojih je korisnik stigao i vraca napredak za sva.
    // Pozivalac treba da zakljuca korisnika (UserRepository.findByIdForUpdate),
    // da dva istovremena poziva ne dodele isto dostignuce dvaput.
    @Transactional
    public List<AchievementProgressResponse> refresh(User user) {
        List<Achievement> catalog = catalog();

        Map<UUID, UserAchievement> earned = new HashMap<>();
        for (UserAchievement userAchievement : user.getAchievements()) {
            earned.put(userAchievement.getAchievement().getId(), userAchievement);
        }
        Map<AchievementType, Integer> progress = countProgress(user, earned.values());

        List<UserAchievement> awarded = new ArrayList<>();
        for (Achievement achievement : catalog) {
            if (!earned.containsKey(achievement.getId())
                    && progress.get(achievement.getType()) >= achievement.getThreshold()) {
                UserAchievement userAchievement = UserAchievement.builder()
                        .user(user)
                        .achievement(achievement)
                        .build();
                user.getAchievements().add(userAchievement);
                earned.put(achievement.getId(), userAchievement);
                awarded.add(userAchievement);
            }
        }
        // saveAllAndFlush: earned_at (@CreationTimestamp) se popunjava pri upisu, a treba nam vec u odgovoru
        if (!awarded.isEmpty()) {
            userAchievementRepository.saveAllAndFlush(awarded);
        }

        return catalog.stream()
                .map(achievement -> {
                    UserAchievement userAchievement = earned.get(achievement.getId());
                    return achievementMapper.toProgress(
                            achievement,
                            Math.min(progress.get(achievement.getType()), achievement.getThreshold()),
                            userAchievement != null ? userAchievement.getEarnedAt() : null);
                })
                .sorted(PROFILE_ORDER)
                .toList();
    }

    // Zbir poena osvojenih dostignuca; od njega zavisi nivo (UserLevel.fromAchievementPoints)
    public int earnedPoints(User user) {
        return user.getAchievements().stream()
                .mapToInt(userAchievement -> userAchievement.getAchievement().getPoints())
                .sum();
    }

    private List<Achievement> catalog() {
        return achievementRepository.findAll().stream().sorted(CATALOG_ORDER).toList();
    }

    // Koliko je korisnik do sada uradio za svaki tip dostignuca
    private Map<AchievementType, Integer> countProgress(User user, Collection<UserAchievement> earned) {
        UUID userId = user.getId();
        TourRequestStatus completed = TourRequestStatus.COMPLETED;

        int toursTaken = (int) tourRequestRepository.countByGuestIdAndStatus(userId, completed);
        int toursHosted = (int) tourRequestRepository.countByHostIdAndStatus(userId, completed);
        List<City> visitedCities = tourRequestRepository.findCitiesByGuestIdAndStatus(userId, completed);
        int undiscoveredCities = (int) visitedCities.stream()
                .filter(city -> CityCategory.fromDomesticTourists(city.getDomesticTourists())
                        == CityCategory.UNDISCOVERED)
                .count();
        int fiveStarReviews = (int) reviewRepository.countByHostIdAndRating(userId, TOP_RATING);

        Map<AchievementType, Integer> progress = new EnumMap<>(AchievementType.class);
        for (AchievementType type : AchievementType.values()) {
            progress.put(type, switch (type) {
                case TOURS_TAKEN -> toursTaken;
                case CITIES_VISITED -> visitedCities.size();
                case UNDISCOVERED_CITIES_VISITED -> undiscoveredCities;
                case TOURS_HOSTED -> toursHosted;
                case FIVE_STAR_REVIEWS -> fiveStarReviews;
                case CHECKIN_COUNT -> 0;
            });
        }

        // Osvojeno dostignuce se ne oduzima, pa je dokaz da je korisnik vec stigao bar do njegovog praga.
        // Vazno je za demo korisnike, kojima su dostignuca upisana bez stvarnih tura (changeset 016).
        for (UserAchievement userAchievement : earned) {
            Achievement achievement = userAchievement.getAchievement();
            progress.merge(achievement.getType(), achievement.getThreshold(), Math::max);
        }
        // Neotkriveno mesto je i poseceni grad, a svaki poseceni grad je bar jedna tura
        progress.merge(AchievementType.CITIES_VISITED,
                progress.get(AchievementType.UNDISCOVERED_CITIES_VISITED), Math::max);
        progress.merge(AchievementType.TOURS_TAKEN,
                progress.get(AchievementType.CITIES_VISITED), Math::max);
        return progress;
    }
}
