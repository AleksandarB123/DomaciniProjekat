CREATE TABLE users (
    id             BINARY(16)   NOT NULL,
    first_name     VARCHAR(50)  NOT NULL,
    last_name      VARCHAR(50)  NOT NULL,
    email          VARCHAR(100) NOT NULL,
    password_hash  VARCHAR(255) NOT NULL,
    is_host        BOOLEAN      NOT NULL DEFAULT FALSE,
    phone_number   VARCHAR(20),
    points_balance INT          NOT NULL DEFAULT 0,
    CONSTRAINT pk_users PRIMARY KEY (id),
    CONSTRAINT uk_users_email UNIQUE (email)
);
