package com.domacini.backend.repository;

import com.domacini.backend.entity.UserAchievement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface UserAchievementRepository extends JpaRepository<UserAchievement, UUID> {
}
