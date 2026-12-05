-- Gradovi sa mape utisaka iz dizajna.
-- domestic_tourists: broj domacih turista godisnje (RZS), preuzet iz dizajna; proveriti pre objave.
-- NULL znaci da RZS ne prati mesto posebno (racuna se kao neotkriveno).
-- map_x / map_y: polozaj na mapi u procentima (0-100) od leve i gornje ivice.
INSERT INTO cities (id, name, specialty, domestic_tourists, map_x, map_y) VALUES
    (UUID_TO_BIN(UUID()), 'Subotica',       'secesija, Palić i perkelt',             36958,  22.0,  4.4),
    (UUID_TO_BIN(UUID()), 'Sombor',         'salaši i fijakeri',                     3985,   9.3,  11.6),
    (UUID_TO_BIN(UUID()), 'Novi Sad',       'Petrovaradin i Fruška gora',            42079,  25.9, 23.1),
    (UUID_TO_BIN(UUID()), 'Beograd',        'Dorćol i kafane na Skadarliji',         102109, 40.0, 32.5),
    (UUID_TO_BIN(UUID()), 'Golubac',        'tvrđava i dunavska riba',               NULL,   66.6, 36.3),
    (UUID_TO_BIN(UUID()), 'Zaječar',        'Gamzigrad i zaječarska pljeskavica',    NULL,   81.4, 52.7),
    (UUID_TO_BIN(UUID()), 'Knjaževac',      'stara čaršija i Timok',                 NULL,   80.9, 60.0),
    (UUID_TO_BIN(UUID()), 'Kragujevac',     'Šumarice i ćevapi',                     15168,  50.2, 50.3),
    (UUID_TO_BIN(UUID()), 'Zlatibor',       'Sirogojno i pršuta',                    150159, 22.7, 56.7),
    (UUID_TO_BIN(UUID()), 'Vrnjačka Banja', 'Ljubavni most i šetalište',             77969,  49.8, 58.9),
    (UUID_TO_BIN(UUID()), 'Niš',            'burek i Tvrđava',                       35326,  72.7, 65.5),
    (UUID_TO_BIN(UUID()), 'Pirot',          'pirotski kačkavalj i peglana kobasica', 7387,   88.4, 69.2),
    (UUID_TO_BIN(UUID()), 'Novi Pazar',     'mantije i stari grad',                  NULL,   41.1, 69.5);
