CREATE TABLE achievements (
    id          BINARY(16)   NOT NULL,
    code        VARCHAR(50)  NOT NULL,
    name        VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    icon_url    VARCHAR(255),
    type        VARCHAR(30)  NOT NULL,
    threshold   INT          NOT NULL,
    CONSTRAINT pk_achievements PRIMARY KEY (id),
    CONSTRAINT uk_achievements_code UNIQUE (code)
);
