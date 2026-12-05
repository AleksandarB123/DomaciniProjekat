CREATE TABLE tour_requests (
    id           BINARY(16)   NOT NULL,
    guest_id     BINARY(16)   NOT NULL,
    host_id      BINARY(16)   NOT NULL,
    city_id      BINARY(16)   NOT NULL,
    tour_date    DATE         NOT NULL,
    guests_count INT          NOT NULL,
    message      VARCHAR(500),
    status       VARCHAR(20)  NOT NULL,
    created_at   DATETIME(6)  NOT NULL,
    responded_at DATETIME(6),
    CONSTRAINT pk_tour_requests PRIMARY KEY (id),
    CONSTRAINT fk_tour_requests_guest
        FOREIGN KEY (guest_id) REFERENCES users (id),
    CONSTRAINT fk_tour_requests_host
        FOREIGN KEY (host_id) REFERENCES users (id),
    CONSTRAINT fk_tour_requests_city
        FOREIGN KEY (city_id) REFERENCES cities (id)
);

CREATE INDEX idx_tour_requests_guest ON tour_requests (guest_id, created_at);
CREATE INDEX idx_tour_requests_host ON tour_requests (host_id, created_at);
