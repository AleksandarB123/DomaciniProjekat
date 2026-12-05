-- Katalog dostignuca. type i threshold kazu kad se dostignuce osvaja (AchievementService),
-- npr. TOURS_HOSTED 5 = pet zavrsenih tura kao domacin. points su poeni dostignuca za nivo:
-- Burek 0, Pljeskavica 100, Sarma 250, Prase na raznju 500 (UserLevel), a sva zajedno nose 770.
-- icon_url je putanja do slike u frontendu. id je stalni UUID ac000000-0000-4000-8000-0000000000NN.
INSERT INTO achievements (id, code, name, description, icon_url, type, threshold, points) VALUES
-- Kao turista
(UUID_TO_BIN('ac000000-0000-4000-8000-000000000001'), 'FIRST_TOUR', 'Prva tura', 'Završi prvu turu kao gost', 'img/achievements/first-tour.svg', 'TOURS_TAKEN', 1, 20),
(UUID_TO_BIN('ac000000-0000-4000-8000-000000000002'), 'WAYFARER', 'Putnik namernik', 'Završi pet tura kao gost', 'img/achievements/wayfarer.svg', 'TOURS_TAKEN', 5, 60),
(UUID_TO_BIN('ac000000-0000-4000-8000-000000000003'), 'THREE_CITIES', 'Tri grada, tri priče', 'Budi gost u tri različita grada', 'img/achievements/three-cities.svg', 'CITIES_VISITED', 3, 50),
(UUID_TO_BIN('ac000000-0000-4000-8000-000000000004'), 'HOME_COOKING', 'Domaća kuhinja', 'Probaj lokalni specijalitet u pet različitih gradova', 'img/achievements/home-cooking.svg', 'CITIES_VISITED', 5, 100),
(UUID_TO_BIN('ac000000-0000-4000-8000-000000000005'), 'EXPLORER', 'Istraživač', 'Budi gost u jednom neotkrivenom mestu', 'img/achievements/explorer.svg', 'UNDISCOVERED_CITIES_VISITED', 1, 40),
(UUID_TO_BIN('ac000000-0000-4000-8000-000000000006'), 'OFF_THE_BEATEN_PATH', 'Van utabanih staza', 'Budi gost u tri neotkrivena mesta', 'img/achievements/off-the-beaten-path.svg', 'UNDISCOVERED_CITIES_VISITED', 3, 120),
-- Kao domacin
(UUID_TO_BIN('ac000000-0000-4000-8000-000000000007'), 'FIRST_GUEST', 'Prvi gost', 'Ugosti prvog putnika u svom gradu', 'img/achievements/first-guest.svg', 'TOURS_HOSTED', 1, 30),
(UUID_TO_BIN('ac000000-0000-4000-8000-000000000008'), 'FULL_HOUSE', 'Kuća puna gostiju', 'Završi pet tura kao domaćin', 'img/achievements/full-house.svg', 'TOURS_HOSTED', 5, 80),
(UUID_TO_BIN('ac000000-0000-4000-8000-000000000009'), 'MASTER_HOST', 'Domaćin od zanata', 'Završi deset tura kao domaćin', 'img/achievements/master-host.svg', 'TOURS_HOSTED', 10, 150),
(UUID_TO_BIN('ac000000-0000-4000-8000-000000000010'), 'PERFECT_FIVE', 'Domaćin za čistu peticu', 'Dobij pet utisaka sa ocenom 5', 'img/achievements/perfect-five.svg', 'FIVE_STAR_REVIEWS', 5, 120);
