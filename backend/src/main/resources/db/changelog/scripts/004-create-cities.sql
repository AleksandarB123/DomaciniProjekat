CREATE TABLE cities (
    id                BINARY(16)   NOT NULL,
    name              VARCHAR(100) NOT NULL,
    specialty         VARCHAR(255),
    domestic_tourists INT,
    map_x             DOUBLE       NOT NULL,
    map_y             DOUBLE       NOT NULL,
    CONSTRAINT pk_cities PRIMARY KEY (id),
    CONSTRAINT uk_cities_name UNIQUE (name)
);
