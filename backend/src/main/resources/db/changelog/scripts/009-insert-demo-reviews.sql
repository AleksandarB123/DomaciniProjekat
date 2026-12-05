-- DEMO podaci (Liquibase context "demo"): recenzije iz reviews_seed.sql, samo za gradove koji su na mapi.
-- Preskocene su recenzije za mesta koja nisu u tabeli cities (Kopaonik, Tara, Sokobanja, Divcibare,
-- Cacak, Banja Vrdnik, Banja Koviljaca): u seed fajlu su to id 7, 8, 13-16, 19-22, 25-28.
-- reviewer_id i host_id su UUID-ovi korisnika iz 008 (5eed...0000000000NN, NN = id iz users_seed.sql).
INSERT INTO reviews (id, reviewer_id, host_id, city_id, rating, comment, created_at)
SELECT UUID_TO_BIN(UUID()),
       UUID_TO_BIN(CONCAT('5eed0000-0000-4000-8000-', LPAD(r.reviewer, 12, '0'))),
       UUID_TO_BIN(CONCAT('5eed0000-0000-4000-8000-', LPAD(r.host, 12, '0'))),
       c.id, r.rating, r.comment, r.created_at
FROM (
    SELECT 14 AS reviewer, 21 AS host, 'Zlatibor' AS city, 5 AS rating, 'Domaćin nas je vodio do Gostilja stazom bez gužve, a posle smo jeli pršutu kod njegovog komšije. Zlatibor kakav sami nikad ne bismo našli.' AS comment, '2026-11-23 09:00:00' AS created_at
    UNION ALL SELECT 33, 8, 'Zlatibor', 4, 'Lepa tura do Sirogojna i Stopića pećine. Jedina zamerka je što smo krenuli malo kasno, pa smo žurili nazad.', '2026-09-13 14:00:00'
    UNION ALL SELECT 7, 32, 'Beograd', 5, 'Umesto Knez Mihailove, Dorćol i Zemun iz ugla nekoga ko tu živi celog života. Odlične preporuke za kafane.', '2026-09-12 15:45:00'
    UNION ALL SELECT 11, 12, 'Beograd', 4, 'Zanimljiva šetnja Savamalom i Kosančićevim vencem. Tura je trajala duže nego što smo se dogovorili, ali nam nije bilo žao.', '2026-10-01 10:45:00'
    UNION ALL SELECT 17, 3, 'Vrnjačka Banja', 5, 'Pokazala nam je izvore i park, ali i vinariju u okolini za koju nismo znali. Banja nije samo za penzionere!', '2026-09-29 19:00:00'
    UNION ALL SELECT 36, 34, 'Vrnjačka Banja', 4, 'Prijatan domaćin i dobre preporuke za smeštaj. Leti je baš gužva, sledeći put dolazimo van sezone.', '2026-11-14 15:00:00'
    UNION ALL SELECT 25, 33, 'Novi Sad', 5, 'Petrovaradin, pa Fruška gora i salaš za ručak. Ceo dan isplaniran bolje nego što bi ijedna agencija uradila.', '2026-09-14 18:15:00'
    UNION ALL SELECT 9, 39, 'Novi Sad', 4, 'Lepa šetnja Starim gradom i Limanima. Voleli bismo da smo imali više vremena za Sremske Karlovce.', '2026-09-13 17:00:00'
    UNION ALL SELECT 30, 34, 'Subotica', 5, 'Secesija na svakom koraku, a domaćin zna priču o svakoj zgradi. Na kraju Palić i zalazak sunca.', '2026-11-03 19:45:00'
    UNION ALL SELECT 6, 3, 'Subotica', 5, 'Gradska kuća, sinagoga i najbolji langoš u gradu. Subotica nas je potpuno iznenadila.', '2026-10-30 18:45:00'
    UNION ALL SELECT 18, 8, 'Niš', 5, 'Tvrđava, Ćele kula i Medijana, a onda burek kod čoveka koji ga pravi četrdeset godina. Niš zaslužuje više od tranzita.', '2026-09-06 19:00:00'
    UNION ALL SELECT 34, 28, 'Niš', 4, 'Domaćin odlično poznaje istoriju grada. Jedino je bilo vruće za obilazak u podne.', '2026-11-13 14:30:00'
    UNION ALL SELECT 23, 27, 'Kragujevac', 4, 'Spomen-park Šumarice i Knežev arsenal. Ozbiljna i važna priča, odlično ispričana.', '2026-11-18 10:45:00'
    UNION ALL SELECT 10, 22, 'Kragujevac', 5, 'Nismo očekivali mnogo, a dobili smo pun dan: centar grada, kafići i jezero Šumarice.', '2026-09-28 13:15:00'
    UNION ALL SELECT 25, 8, 'Pirot', 5, 'Vodopad Kopren, ćilimi i pirotski kačkavalj. Grad koji svi samo prođu autoputem, a ima toliko toga.', '2026-09-20 12:15:00'
    UNION ALL SELECT 1, 4, 'Pirot', 5, 'Domaćica nas je odvela kod bake koja još tka ćilim. Najautentičnije iskustvo na putovanju.', '2026-11-02 18:15:00'
    UNION ALL SELECT 1, 16, 'Sombor', 5, 'Zelena varoš opravdava ime: šetnja ulicama sa drvoredima, salaš i riba na Dunavu. Sombor je bio najbolje iznenađenje godine.', '2026-09-19 15:30:00'
    UNION ALL SELECT 36, 18, 'Sombor', 4, 'Miran, lep grad sa mnogo istorije. Domaćin nas je vodio do Bezdana i kanala, preporuka za bicikliste.', '2026-10-11 11:00:00'
) AS r
JOIN cities c ON c.name = r.city;
