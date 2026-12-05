// Pomocne funkcije za prikaz brojeva na srpskom

// Ispravan oblik reci "bod" za broj: 1 bod, 2 boda, 5 bodova, 21 bod...
function pointsWordSr(n) {
    const lastDigit = n % 10;
    const lastTwo = n % 100;
    if (lastDigit === 1 && lastTwo !== 11) return "bod";
    if (lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14)) return "boda";
    return "bodova";
}

function bodovaSr(n) {
    return n + " " + pointsWordSr(n);
}

// 1 dostignuce, 2 dostignuca, 5 dostignuca, 21 dostignuce...
function achievementsWordSr(n) {
    return n % 10 === 1 && n % 100 !== 11 ? "dostignuće" : "dostignuća";
}

// Poeni dostignuca (od njihovog zbira zavisi nivo; nisu bodovi za ture): 1 poen, 2 poena, 5 poena, 21 poen...
function achievementPointsWordSr(n) {
    return n % 10 === 1 && n % 100 !== 11 ? "poen" : "poena";
}

function poenaSr(n) {
    return n + " " + achievementPointsWordSr(n);
}

// 1 mesto, 2 mesta, 5 mesta, 21 mesto...
function placesWordSr(n) {
    return n % 10 === 1 && n % 100 !== 11 ? "mesto" : "mesta";
}

// Broj sa jednom decimalom, srpski zarez: 1.5 -> "1,5"
function formatDecimalSr(value) {
    return value.toLocaleString("sr-Latn-RS", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

// Mnozilac nivoa: 1.2 -> "×1,2"
function formatMultiplierSr(value) {
    return "×" + formatDecimalSr(value);
}

// 1 utisak, 2 utiska, 5 utisaka, 21 utisak...
function reviewsWordSr(n) {
    const lastDigit = n % 10;
    const lastTwo = n % 100;
    if (lastDigit === 1 && lastTwo !== 11) return "utisak";
    if (lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14)) return "utiska";
    return "utisaka";
}
