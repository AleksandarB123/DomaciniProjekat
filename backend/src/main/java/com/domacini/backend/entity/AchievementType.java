package com.domacini.backend.entity;

// Sta se broji za dostignuce (AchievementService); prag je Achievement.threshold.
// Redosled ovde je i redosled u katalogu: prvo dostignuca turiste, pa domacina.
public enum AchievementType {

    // Kao turista: zavrsene ture na kojima je korisnik bio gost
    TOURS_TAKEN,

    // Kao turista: razliciti gradovi u kojima je bio gost na zavrsenoj turi
    CITIES_VISITED,

    // Kao turista: od tih gradova, oni iz kategorije neotkrivenih (CityCategory.UNDISCOVERED)
    UNDISCOVERED_CITIES_VISITED,

    // Kao domacin: zavrsene ture na kojima je bio domacin
    TOURS_HOSTED,

    // Kao domacin: utisci sa ocenom 5 koje je dobio od gostiju
    FIVE_STAR_REVIEWS,

    // Jos se ne koristi: aplikacija nema check-in
    CHECKIN_COUNT
}
