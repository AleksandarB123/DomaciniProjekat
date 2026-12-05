-- Grad u kom je korisnik domacin (vodic). NULL za korisnike koji nisu domacini.
ALTER TABLE users
    ADD COLUMN city_id BINARY(16) NULL,
    ADD CONSTRAINT fk_users_city FOREIGN KEY (city_id) REFERENCES cities (id);
