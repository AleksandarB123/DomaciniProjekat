package com.domacini.backend.service;

import com.domacini.backend.dto.AchievementProgressResponse;
import com.domacini.backend.dto.LevelResponse;
import com.domacini.backend.dto.ProfileResponse;
import com.domacini.backend.dto.UserResponse;
import com.domacini.backend.entity.City;
import com.domacini.backend.entity.User;
import com.domacini.backend.entity.UserLevel;
import com.domacini.backend.exception.InvalidFieldException;
import com.domacini.backend.exception.UserNotFoundException;
import com.domacini.backend.mapper.UserMapper;
import com.domacini.backend.repository.CityRepository;
import com.domacini.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final CityRepository cityRepository;
    private final UserMapper userMapper;
    private final AchievementService achievementService;

    @Transactional(readOnly = true)
    public UserResponse getById(UUID id) {
        return userMapper.toResponse(findUser(id));
    }

    // Pri otvaranju profila korisnik dobija dostignuca do kojih je u medjuvremenu stigao
    // (npr. posle novih utisaka), pa transakcija nije samo za citanje
    @Transactional
    public ProfileResponse getProfile(UUID id) {
        // Zakljucan, da dva istovremena otvaranja profila ne dodele isto dostignuce dvaput
        User user = userRepository.findByIdForUpdate(id).orElseThrow(UserNotFoundException::new);

        List<AchievementProgressResponse> achievements = achievementService.refresh(user);
        int achievementPoints = achievementService.earnedPoints(user);

        UserLevel level = UserLevel.fromAchievementPoints(achievementPoints);
        UserLevel nextLevel = level.next();

        return new ProfileResponse(
                userMapper.toResponse(user),
                user.getAchievements().size(),
                achievementPoints,
                LevelResponse.of(level),
                nextLevel != null ? LevelResponse.of(nextLevel) : null,
                Arrays.stream(UserLevel.values()).map(LevelResponse::of).toList(),
                achievements
        );
    }

    // Korisnik postaje domacin (vodic) u izabranom gradu, ili menja grad u kom vodi ture
    @Transactional
    public UserResponse setHostCity(UUID userId, UUID cityId) {
        User user = findUser(userId);
        City city = cityRepository.findById(cityId)
                .orElseThrow(() -> new InvalidFieldException("cityId", "Izabrani grad ne postoji"));
        user.setCity(city);
        user.setIsHost(true);
        return userMapper.toResponse(user);
    }

    private User findUser(UUID id) {
        return userRepository.findById(id).orElseThrow(UserNotFoundException::new);
    }
}
