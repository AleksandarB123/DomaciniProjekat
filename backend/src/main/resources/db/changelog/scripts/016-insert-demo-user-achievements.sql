-- DEMO podaci (Liquibase context "demo"): dostignuca za 13 demo korisnika iz 008, da se vide svi nivoi.
-- Upisana su direktno, bez stvarnih tura. AchievementService ih uzima kao dokaz napretka, pa se
-- napredak ka sledecim dostignucima racuna od njih (npr. ko ima "Kuca puna gostiju" ima bar 5 tura).
-- Zbir poena i nivo (UserLevel: Burek 0, Pljeskavica 100, Sarma 250, Prase na raznju 500):
--   Milos Stankovic 770 (sva) i Jelena Obradovic 550: Prase na raznju
--   Marija Ilic 380, Teodora Kostic 290, Dragana Simic 280: Sarma
--   Uros Simic 230, Dusan Djukic 180, Tamara Obradovic 140, Ana Todorovic 130, Stefan Stankovic 110: Pljeskavica
--   Ivana Mitrovic 90, Marko Simic 70, Nikola Zivkovic 20: Burek
-- Dostignuca domacina imaju samo korisnici sa is_host = TRUE.
INSERT INTO user_achievements (id, user_id, achievement_id, earned_at)
SELECT UUID_TO_BIN(UUID()), u.id, a.id, s.earned_at
FROM (
              SELECT 'milos.stankovic@lokalac.test' AS email, 'FIRST_GUEST' AS code, '2026-02-21 16:00:00' AS earned_at
    UNION ALL SELECT 'milos.stankovic@lokalac.test', 'FIRST_TOUR', '2026-03-07 11:30:00'
    UNION ALL SELECT 'milos.stankovic@lokalac.test', 'EXPLORER', '2026-03-07 11:30:00'
    UNION ALL SELECT 'milos.stankovic@lokalac.test', 'FULL_HOUSE', '2026-04-18 19:10:00'
    UNION ALL SELECT 'milos.stankovic@lokalac.test', 'THREE_CITIES', '2026-05-09 14:20:00'
    UNION ALL SELECT 'milos.stankovic@lokalac.test', 'PERFECT_FIVE', '2026-06-13 21:00:00'
    UNION ALL SELECT 'milos.stankovic@lokalac.test', 'WAYFARER', '2026-07-04 12:45:00'
    UNION ALL SELECT 'milos.stankovic@lokalac.test', 'HOME_COOKING', '2026-08-15 15:30:00'
    UNION ALL SELECT 'milos.stankovic@lokalac.test', 'OFF_THE_BEATEN_PATH', '2026-09-12 10:50:00'
    UNION ALL SELECT 'milos.stankovic@lokalac.test', 'MASTER_HOST', '2026-10-25 18:20:00'

    UNION ALL SELECT 'jelena.obradovic@lokalac.test', 'FIRST_GUEST', '2026-03-14 17:20:00'
    UNION ALL SELECT 'jelena.obradovic@lokalac.test', 'FIRST_TOUR', '2026-04-02 12:10:00'
    UNION ALL SELECT 'jelena.obradovic@lokalac.test', 'EXPLORER', '2026-05-02 11:15:00'
    UNION ALL SELECT 'jelena.obradovic@lokalac.test', 'FULL_HOUSE', '2026-05-23 19:05:00'
    UNION ALL SELECT 'jelena.obradovic@lokalac.test', 'THREE_CITIES', '2026-06-08 16:40:00'
    UNION ALL SELECT 'jelena.obradovic@lokalac.test', 'PERFECT_FIVE', '2026-07-19 20:30:00'
    UNION ALL SELECT 'jelena.obradovic@lokalac.test', 'WAYFARER', '2026-08-30 13:00:00'
    UNION ALL SELECT 'jelena.obradovic@lokalac.test', 'MASTER_HOST', '2026-10-11 18:45:00'

    UNION ALL SELECT 'marija.ilic@lokalac.test', 'FIRST_GUEST', '2026-02-28 17:45:00'
    UNION ALL SELECT 'marija.ilic@lokalac.test', 'FULL_HOUSE', '2026-05-30 19:20:00'
    UNION ALL SELECT 'marija.ilic@lokalac.test', 'PERFECT_FIVE', '2026-08-08 21:05:00'
    UNION ALL SELECT 'marija.ilic@lokalac.test', 'MASTER_HOST', '2026-10-18 18:30:00'

    UNION ALL SELECT 'teodora.kostic@lokalac.test', 'FIRST_GUEST', '2026-03-29 16:30:00'
    UNION ALL SELECT 'teodora.kostic@lokalac.test', 'FIRST_TOUR', '2026-04-26 12:00:00'
    UNION ALL SELECT 'teodora.kostic@lokalac.test', 'EXPLORER', '2026-04-26 12:00:00'
    UNION ALL SELECT 'teodora.kostic@lokalac.test', 'FULL_HOUSE', '2026-07-11 18:50:00'
    UNION ALL SELECT 'teodora.kostic@lokalac.test', 'PERFECT_FIVE', '2026-09-20 20:10:00'

    UNION ALL SELECT 'dragana.simic@lokalac.test', 'FIRST_GUEST', '2026-04-05 18:00:00'
    UNION ALL SELECT 'dragana.simic@lokalac.test', 'FIRST_TOUR', '2026-05-17 10:30:00'
    UNION ALL SELECT 'dragana.simic@lokalac.test', 'FULL_HOUSE', '2026-06-27 19:40:00'
    UNION ALL SELECT 'dragana.simic@lokalac.test', 'MASTER_HOST', '2026-11-08 17:15:00'

    UNION ALL SELECT 'uros.simic@lokalac.test', 'FIRST_TOUR', '2026-04-11 11:00:00'
    UNION ALL SELECT 'uros.simic@lokalac.test', 'EXPLORER', '2026-04-11 11:00:00'
    UNION ALL SELECT 'uros.simic@lokalac.test', 'THREE_CITIES', '2026-07-18 14:40:00'
    UNION ALL SELECT 'uros.simic@lokalac.test', 'OFF_THE_BEATEN_PATH', '2026-07-18 14:40:00'

    UNION ALL SELECT 'dusan.djukic@lokalac.test', 'FIRST_TOUR', '2026-05-03 10:20:00'
    UNION ALL SELECT 'dusan.djukic@lokalac.test', 'FIRST_GUEST', '2026-06-14 18:30:00'
    UNION ALL SELECT 'dusan.djukic@lokalac.test', 'THREE_CITIES', '2026-08-22 15:15:00'
    UNION ALL SELECT 'dusan.djukic@lokalac.test', 'FULL_HOUSE', '2026-11-01 19:45:00'

    UNION ALL SELECT 'tamara.obradovic@lokalac.test', 'FIRST_GUEST', '2026-07-05 17:00:00'
    UNION ALL SELECT 'tamara.obradovic@lokalac.test', 'FIRST_TOUR', '2026-08-01 12:30:00'
    UNION ALL SELECT 'tamara.obradovic@lokalac.test', 'EXPLORER', '2026-09-05 13:10:00'
    UNION ALL SELECT 'tamara.obradovic@lokalac.test', 'THREE_CITIES', '2026-10-17 16:20:00'

    UNION ALL SELECT 'ana.todorovic@lokalac.test', 'FIRST_GUEST', '2026-06-06 17:10:00'
    UNION ALL SELECT 'ana.todorovic@lokalac.test', 'FIRST_TOUR', '2026-07-25 11:40:00'
    UNION ALL SELECT 'ana.todorovic@lokalac.test', 'FULL_HOUSE', '2026-10-04 19:00:00'

    UNION ALL SELECT 'stefan.stankovic@lokalac.test', 'FIRST_GUEST', '2026-06-20 18:15:00'
    UNION ALL SELECT 'stefan.stankovic@lokalac.test', 'FULL_HOUSE', '2026-11-15 19:30:00'

    UNION ALL SELECT 'ivana.mitrovic@lokalac.test', 'FIRST_TOUR', '2026-08-09 12:20:00'
    UNION ALL SELECT 'ivana.mitrovic@lokalac.test', 'EXPLORER', '2026-08-09 12:20:00'
    UNION ALL SELECT 'ivana.mitrovic@lokalac.test', 'FIRST_GUEST', '2026-09-27 17:50:00'

    UNION ALL SELECT 'marko.simic@lokalac.test', 'FIRST_TOUR', '2026-06-21 11:10:00'
    UNION ALL SELECT 'marko.simic@lokalac.test', 'THREE_CITIES', '2026-10-10 15:00:00'

    UNION ALL SELECT 'nikola.zivkovic@lokalac.test', 'FIRST_TOUR', '2026-11-22 12:00:00'
) s
JOIN users u ON u.email = s.email
JOIN achievements a ON a.code = s.code;
