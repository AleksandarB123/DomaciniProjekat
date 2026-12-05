package com.domacini.backend.service;

import com.domacini.backend.dto.EarnedAchievementResponse;
import com.domacini.backend.dto.LevelResponse;
import com.domacini.backend.dto.ProfileResponse;
import com.domacini.backend.dto.UserResponse;
import com.domacini.backend.dto.UserSummaryResponse;
import com.domacini.backend.entity.User;
import com.domacini.backend.entity.UserAchievement;
import com.domacini.backend.entity.UserLevel;
import com.domacini.backend.exception.UserNotFoundException;
import com.domacini.backend.mapper.UserMapper;
import com.domacini.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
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

    // Najvise ovoliko rezultata pretrage
    private static final int SEARCH_LIMIT = 10;

    // Pretraga drugih korisnika (bez onoga ko trazi), npr. da bi im poslao zahtev za turu
    @Transactional(readOnly = true)
    public List<UserSummaryResponse> search(String query, UUID currentUserId) {
        String q = query == null ? "" : query.trim().toLowerCase();
        if (q.length() < 2) {
            return List.of();
        }
        // % i _ iz unosa trazimo doslovno, a ne kao dzoker znakove u LIKE
        String escaped = q.replace("!", "!!").replace("%", "!%").replace("_", "!_");
        List<User> users = userRepository.search("%" + escaped + "%", q, currentUserId,
                PageRequest.of(0, SEARCH_LIMIT));
        return userMapper.toSummaries(users);
    }

    private User findUser(UUID id) {
        return userRepository.findById(id).orElseThrow(UserNotFoundException::new);
    }
}
