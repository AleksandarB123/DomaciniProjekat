-- DEMO podaci (Liquibase context "demo"): recenzije za gradove sa mape koji ih nisu imali u 009.
-- Isti oblik kao 009: reviewer/host su brojevi korisnika iz 008 (5eed...0000000000NN).
INSERT INTO reviews (id, reviewer_id, host_id, city_id, rating, comment, created_at)
SELECT UUID_TO_BIN(UUID()),
       UUID_TO_BIN(CONCAT('5eed0000-0000-4000-8000-', LPAD(r.reviewer, 12, '0'))),
       UUID_TO_BIN(CONCAT('5eed0000-0000-4000-8000-', LPAD(r.host, 12, '0'))),
       c.id, r.rating, r.comment, r.created_at
FROM (
    SELECT 5 AS reviewer, 38 AS host, 'Golubac' AS city, 5 AS rating, 'Golubačka tvrđava rano ujutru, pre autobusa sa turistima, a posle riblja čorba na obali Dunava. Domaćica zna priču o svakoj kuli.' AS comment, '2026-10-04 11:30:00' AS created_at
    UNION ALL SELECT 19, 9, 'Golubac', 4, 'Vožnja uz Dunav do Đerdapa i Lepenskog vira. Dan je bio lepo isplaniran, samo nam je falilo vremena za samu tvrđavu.', '2026-09-21 17:15:00'
    UNION ALL SELECT 13, 26, 'Zaječar', 5, 'Felix Romuliana nas je oduševila, a domaćica je o carskoj palati pričala bolje od svakog vodiča. Za kraj prava zaječarska pljeskavica.', '2026-10-18 16:00:00'
    UNION ALL SELECT 31, 2, 'Zaječar', 4, 'Gamzigrad, pa šetnja centrom i stara pivara. Leti je vrućina ozbiljna, ponesite vodu i kapu.', '2026-09-08 13:45:00'
    UNION ALL SELECT 40, 6, 'Knjaževac', 5, 'Šetnja starom čaršijom uz Timok i degustacija u maloj porodičnoj vinariji. Mirno mesto koje sami nikad ne bismo otkrili.', '2026-11-08 15:30:00'
    UNION ALL SELECT 37, 24, 'Knjaževac', 4, 'Domaćica nas je odvela do Rgoške banje i ostataka rimskog utvrđenja u Ravni. Prijatan dan, samo bi putokazi mogli da budu bolji.', '2026-10-12 12:00:00'
    UNION ALL SELECT 15, 12, 'Novi Pazar', 5, 'Stari grad, Altun-alem džamija i Đurđevi stupovi u istom danu. A mantije u čaršiji su vredele svakog pređenog kilometra.', '2026-11-21 14:15:00'
    UNION ALL SELECT 29, 39, 'Novi Pazar', 4, 'Sopoćani i Petrova crkva uz domaćina koji odlično zna istoriju kraja. Zadržali smo se duže nego što smo planirali, ali nije nam bilo žao.', '2026-10-27 18:30:00'
) AS r
JOIN cities c ON c.name = r.city;
