package com.domacini.backend.service;

import com.domacini.backend.dto.EarnedAchievementResponse;
import com.domacini.backend.dto.LevelResponse;
import com.domacini.backend.dto.ProfileResponse;
import com.domacini.backend.dto.UserResponse;
import com.domacini.backend.entity.City;
import com.domacini.backend.entity.User;
import com.domacini.backend.entity.UserAchievement;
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
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final CityRepository cityRepository;
    private final UserMapper userMapper;

    @Transactional(readOnly = true)
    public UserResponse getById(UUID id) {
        return userMapper.toResponse(findUser(id));
    }

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(UUID id) {
        User user = findUser(id);

        // Najnovija dostignuca prva
        List<EarnedAchievementResponse> achievements = user.getAchievements().stream()
                .sorted(Comparator.comparing(UserAchievement::getEarnedAt).reversed())
                .map(userMapper::toEarnedAchievement)
                .toList();

        UserLevel level = UserLevel.fromAchievementCount(achievements.size());
        UserLevel nextLevel = level.next();

        return new ProfileResponse(
                userMapper.toResponse(user),
                achievements.size(),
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
