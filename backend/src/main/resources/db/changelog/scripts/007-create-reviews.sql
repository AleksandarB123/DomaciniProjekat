CREATE TABLE reviews (
    id          BINARY(16)    NOT NULL,
    reviewer_id BINARY(16)    NOT NULL,
    host_id     BINARY(16)    NOT NULL,
    city_id     BINARY(16)    NOT NULL,
    rating      TINYINT       NOT NULL,
    comment     VARCHAR(1000),
    created_at  DATETIME(6)   NOT NULL,
    CONSTRAINT pk_reviews PRIMARY KEY (id),
    CONSTRAINT fk_reviews_reviewer
        FOREIGN KEY (reviewer_id) REFERENCES users (id),
    CONSTRAINT fk_reviews_host
        FOREIGN KEY (host_id) REFERENCES users (id),
    CONSTRAINT fk_reviews_city
        FOREIGN KEY (city_id) REFERENCES cities (id),
    CONSTRAINT ck_reviews_rating CHECK (rating BETWEEN 1 AND 5)
);

CREATE INDEX idx_reviews_city ON reviews (city_id, created_at);
