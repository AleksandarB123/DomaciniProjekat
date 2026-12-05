-- DEMO podaci (Liquibase context "demo"): svaki demo domacin (is_host = TRUE iz 008) dobija svoj grad,
-- uglavnom onaj u kom ima utiske u 009/011. NN = broj korisnika iz users_seed.sql.
UPDATE users u
JOIN (
    SELECT 21 AS n, 'Zlatibor' AS city
    UNION ALL SELECT 14, 'Zlatibor'
    UNION ALL SELECT 32, 'Beograd'
    UNION ALL SELECT 36, 'Beograd'
    UNION ALL SELECT 34, 'Vrnjačka Banja'
    UNION ALL SELECT 3, 'Subotica'
    UNION ALL SELECT 33, 'Novi Sad'
    UNION ALL SELECT 39, 'Novi Sad'
    UNION ALL SELECT 8, 'Niš'
    UNION ALL SELECT 28, 'Niš'
    UNION ALL SELECT 27, 'Kragujevac'
    UNION ALL SELECT 22, 'Kragujevac'
    UNION ALL SELECT 4, 'Pirot'
    UNION ALL SELECT 16, 'Sombor'
    UNION ALL SELECT 18, 'Sombor'
    UNION ALL SELECT 38, 'Golubac'
    UNION ALL SELECT 9, 'Golubac'
    UNION ALL SELECT 26, 'Zaječar'
    UNION ALL SELECT 2, 'Zaječar'
    UNION ALL SELECT 6, 'Knjaževac'
    UNION ALL SELECT 24, 'Knjaževac'
    UNION ALL SELECT 12, 'Novi Pazar'
) m ON u.id = UUID_TO_BIN(CONCAT('5eed0000-0000-4000-8000-', LPAD(m.n, 12, '0')))
JOIN cities c ON c.name = m.city
SET u.city_id = c.id;

-- U seed recenzijama je isti domacin vodio ture u vise gradova. Sad vodic pripada jednom gradu,
-- pa ovih 6 recenzija prelazi na vodica iz grada recenzije (tekst ostaje isti).
UPDATE reviews r
JOIN cities c ON c.id = r.city_id
JOIN (
    SELECT 'Zlatibor' AS city, 33 AS reviewer, 8 AS old_host, 14 AS new_host
    UNION ALL SELECT 'Beograd', 11, 12, 36
    UNION ALL SELECT 'Vrnjačka Banja', 17, 3, 34
    UNION ALL SELECT 'Subotica', 30, 34, 3
    UNION ALL SELECT 'Novi Pazar', 29, 39, 12
    UNION ALL SELECT 'Pirot', 25, 8, 4
) f ON f.city = c.name
   AND r.reviewer_id = UUID_TO_BIN(CONCAT('5eed0000-0000-4000-8000-', LPAD(f.reviewer, 12, '0')))
   AND r.host_id = UUID_TO_BIN(CONCAT('5eed0000-0000-4000-8000-', LPAD(f.old_host, 12, '0')))
SET r.host_id = UUID_TO_BIN(CONCAT('5eed0000-0000-4000-8000-', LPAD(f.new_host, 12, '0')));
