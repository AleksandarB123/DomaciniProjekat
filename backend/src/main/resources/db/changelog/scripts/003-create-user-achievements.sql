CREATE TABLE user_achievements (
    id             BINARY(16)  NOT NULL,
    user_id        BINARY(16)  NOT NULL,
    achievement_id BINARY(16)  NOT NULL,
    earned_at      DATETIME(6) NOT NULL,
    CONSTRAINT pk_user_achievements PRIMARY KEY (id),
    CONSTRAINT fk_user_achievements_user
        FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_user_achievements_achievement
        FOREIGN KEY (achievement_id) REFERENCES achievements (id),
    CONSTRAINT uk_user_achievements_user_achievement
        UNIQUE (user_id, achievement_id)
);
