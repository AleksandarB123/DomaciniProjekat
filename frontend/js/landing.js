// ---------- Prevodi (srpski / engleski) ----------

// bodovaSr() je u js/format.js
const TEXTS = {
    sr: {
        navMap: "Mapa",
        navHow: "Kako funkcioniše",
        navPoints: "Bodovi",
        navAchievements: "Dostignuća",
        navSocial: "Društvo",
        login: "Prijavi se",
        logout: "Odjavi se",
        profile: "Moj profil",
        profileLink: "Profil",
        requestsLink: "Zahtevi za ture",
        badgeGuest: "Prvi put si ovde? Dobro nam došli!",
        badgeUser: (name) => "Zdravo, " + name + "!",
        title: "Budi domaćin u svom gradu.<br>Budi turista u tuđem.",
        lead: "Na Domaćinu je svako i jedno i drugo. Provedeš goste kroz svoj kraj i zaradiš bodove, " +
            "a onda ih potrošiš kad putuješ kod drugih domaćina po Srbiji.",
        ctaRegister: "Napravi profil",
        ctaHow: "Kako funkcioniše?",
        points: bodovaSr,
        illustration: "Ilustracija: brda, manastir i sunce nad selom",
        // Dugme nudi DRUGI jezik
        langLabel: "Change the<br>language",
        langCode: "EN",
        // Mapa utisaka
        mapTitle: "Mapa utisaka",
        mapLead: "Klikni na grad i vidi kako su ga ocenili oni koji su već bili kod domaćina.",
        mapPins: "Gradovi na mapi Srbije",
        mapLoading: "Učitavam gradove...",
        mapError: "Mapa trenutno nije dostupna. Proveri da li je backend pokrenut.",
        mapEmpty: "Još nema gradova na mapi.",
        legendPopular: "Popularni",
        legendMedium: "Srednji",
        legendUndiscovered: "Neotkriveni (najviše bodova)",
        categories: { POPULAR: "Popularni", MEDIUM: "Srednji", UNDISCOVERED: "Neotkriveni" },
        tryPrefix: "Probaj: ",
        perTour: "bodova po turi",
        noRatings: "Još nema ocena",
        noReviewsTitle: "Još nema utisaka",
        noReviewsText: "Kad gosti obiđu ovaj grad sa domaćinom, ovde će se pojaviti njihove ocene i utisci.",
        // Utisci gostiju na kartici grada
        reviewsTitle: "Utisci gostiju",
        reviewsLoading: "Učitavam utiske...",
        reviewsError: "Utisci trenutno nisu dostupni.",
        ratingSummary: (average, count) => average.toLocaleString("sr-Latn-RS", { minimumFractionDigits: 1 }) +
            " · " + count + " " + (count % 10 === 1 && count % 100 !== 11 ? "utisak"
                : count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14) ? "utiska" : "utisaka"),
        ratingAria: (rating) => "Ocena " + rating + " od 5",
        hostedBy: "Domaćin: ",
        becomeHost: (city) => "Postani domaćin u gradu " + city,
        bookTour: (city) => "Zakaži turu u gradu " + city,
        // Pretraga mesta
        searchLabel: "Pretraži mesta",
        searchPlaceholder: "Grad ili specijalitet, npr. Pirot ili kačkavalj",
        filterLabel: "Prikaži mesta po kategoriji",
        filterAll: "Sva mesta",
        searchCount: (n) => "Pronađeno: " + n + " " + placesWordSr(n),
        searchEmpty: "Nijedno mesto ne odgovara pretrazi. Probaj drugi naziv ili izaberi „Sva mesta“.",
        // Domacini kojima mozes verovati
        trustTitle: "Domaćini kojima možeš verovati",
        trust2: "Prvi susret uvek na javnom mestu",
        trust3: "Anonimne ocene posle svakog susreta",
        // Partneri (mesta za banere)
        partnersTitle: "Partneri Domaćina",
        partnersLead: "Lokalni proizvođači, smeštaj i kafane koje preporučuju naši domaćini.",
        partnerSlot: "Mesto za partnera",
        hostCardTitle: "Ovde će biti tvoja priča",
        hostCardMeta: "Domaćin · tvoj grad i omiljena mesta",
        hostCardText: "Opiši šta bi pokazao gostu: kafanu, vidikovac, babinu pitu. " +
            "Kad se prvi domaćini prijave, ovde ćemo predstaviti njihove ture.",
        becomeHostShort: "Postani domaćin",
        // Zavrsni poziv
        finalSticker: "Dobro nam došli",
        finalTitle: "Tvoj kraj zaslužuje goste",
        finalText: "Postani domaćin, skupljaj bodove i putuj po Srbiji.",
        seeMap: "Pogledaj mapu utisaka"
    },
    en: {
        navMap: "Map",
        navHow: "How it works",
        navPoints: "Points",
        navAchievements: "Achievements",
        navSocial: "Community",
        login: "Log in",
        logout: "Log out",
        profile: "My profile",
        profileLink: "Profile",
        requestsLink: "Tour requests",
        badgeGuest: "First time here? Welcome!",
        badgeUser: (name) => "Hi, " + name + "!",
        title: "Be a host in your town.<br>Be a tourist in someone else's.",
        lead: "On Domaćin, everyone is both. Show guests around your area and earn points, " +
            "then spend them when you travel to other hosts across Serbia.",
        ctaRegister: "Create a profile",
        ctaHow: "How does it work?",
        points: (n) => n + (n === 1 ? " point" : " points"),
        illustration: "Illustration: hills, a monastery and the sun over a village",
        langLabel: "Promeni<br>jezik",
        langCode: "SR",
        // Map of impressions
        mapTitle: "Map of impressions",
        mapLead: "Click a town and see how guests who already visited a host there rated it.",
        mapPins: "Towns on the map of Serbia",
        mapLoading: "Loading towns...",
        mapError: "The map is not available right now. Check that the backend is running.",
        mapEmpty: "There are no towns on the map yet.",
        legendPopular: "Popular",
        legendMedium: "Medium",
        legendUndiscovered: "Undiscovered (most points)",
        categories: { POPULAR: "Popular", MEDIUM: "Medium", UNDISCOVERED: "Undiscovered" },
        tryPrefix: "Try: ",
        perTour: "points per tour",
        noRatings: "No ratings yet",
        noReviewsTitle: "No impressions yet",
        noReviewsText: "When guests explore this town with a host, their ratings and impressions will appear here.",
        // Guest impressions on the city card
        reviewsTitle: "Guest impressions",
        reviewsLoading: "Loading impressions...",
        reviewsError: "Impressions are not available right now.",
        ratingSummary: (average, count) => average.toLocaleString("en-US", { minimumFractionDigits: 1 }) +
            " · " + count + (count === 1 ? " review" : " reviews"),
        ratingAria: (rating) => "Rated " + rating + " out of 5",
        hostedBy: "Host: ",
        becomeHost: (city) => "Become a host in " + city,
        bookTour: (city) => "Book a tour in " + city,
        // Place search
        searchLabel: "Search places",
        searchPlaceholder: "Town or specialty, e.g. Pirot",
        filterLabel: "Show places by category",
        filterAll: "All places",
        searchCount: (n) => n + (n === 1 ? " place found" : " places found"),
        searchEmpty: "No place matches your search. Try another name or choose “All places”.",
        // Hosts you can trust
        trustTitle: "Hosts you can trust",
        trust2: "The first meeting is always in a public place",
        trust3: "Anonymous ratings after every meeting",
        // Partners (banner slots)
        partnersTitle: "Domaćin partners",
        partnersLead: "Local producers, places to stay and taverns our hosts recommend.",
        partnerSlot: "Partner space",
        hostCardTitle: "Your story goes here",
        hostCardMeta: "Host · your town and favourite places",
        hostCardText: "Describe what you'd show a guest: a tavern, a viewpoint, grandma's pie. " +
            "When the first hosts sign up, we'll feature their tours here.",
        becomeHostShort: "Become a host",
        // Closing call to action
        finalSticker: "You're welcome here",
        finalTitle: "Your area deserves guests",
        finalText: "Become a host, collect points and travel around Serbia.",
        seeMap: "See the map of impressions"
    }
};

const LANG_KEY = "domacin.lang";
let lang = localStorage.getItem(LANG_KEY) === "en" ? "en" : "sr";
let currentUser = null;
let userLoaded = false;

function t(key) {
    return TEXTS[lang][key];
}

// Ostali delovi stranice (npr. mapa u js/map.js) se ovde prijave da se iscrtaju
// ponovo kad se promeni jezik ili korisnik (prijava / odjava)
const renderHooks = [];

// ---------- Prikaz ----------

function render() {
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
        el.textContent = t(el.dataset.i18n);
    });
    // Samo za nase fiksne tekstove sa <br>; podaci korisnika uvek idu preko textContent
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
        el.innerHTML = t(el.dataset.i18nHtml);
    });

    document.getElementById("lang-label").innerHTML = t("langLabel");
    document.getElementById("lang-code").textContent = t("langCode");
    document.getElementById("hero-illustration").setAttribute("aria-label", t("illustration"));

    renderUser();
}

function renderUser() {
    renderUserHeader();
    renderHooks.forEach((hook) => hook());
}

function renderUserHeader() {
    const guestActions = document.getElementById("guest-actions");
    const userActions = document.getElementById("user-actions");
    const badge = document.getElementById("hero-badge");
    const ctaRegister = document.getElementById("cta-register");

    // Dok backend ne odgovori, ne prikazuj nista u zaglavlju (da ne trepne "Prijavi se")
    if (!userLoaded) {
        guestActions.hidden = true;
        userActions.hidden = true;
        return;
    }

    if (!currentUser) {
        guestActions.hidden = false;
        userActions.hidden = true;
        badge.textContent = t("badgeGuest");
        ctaRegister.hidden = false;
        return;
    }

    guestActions.hidden = true;
    userActions.hidden = false;
    badge.textContent = t("badgeUser")(currentUser.firstName);
    // Prijavljenom korisniku ne treba dugme za registraciju
    ctaRegister.hidden = true;

    document.getElementById("points-text").textContent = t("points")(currentUser.points);

    fillUserMenu(currentUser, t("profile"));
}

// ---------- Domacini i zavrsni poziv ----------

// Gost dobija poziv da postane domacin; prijavljeni vec ima profil, pa ga saljemo na mapu
function renderClosingSections() {
    const isGuest = userLoaded && !currentUser;

    document.getElementById("host-card-cta").hidden = !isGuest;

    const finalBtn = document.getElementById("final-cta-btn");
    finalBtn.hidden = !userLoaded;
    finalBtn.textContent = isGuest ? t("becomeHostShort") : t("seeMap");
    finalBtn.setAttribute("href", isGuest ? "register.html" : "#mapa");
}

renderHooks.push(renderClosingSections);

// ---------- Jezik ----------

document.getElementById("lang-btn").addEventListener("click", () => {
    lang = lang === "sr" ? "en" : "sr";
    localStorage.setItem(LANG_KEY, lang);
    render();
});

// ---------- Meni ispod avatara (js/user-menu.js) ----------

initUserMenu(() => {
    currentUser = null;
    renderUser();
});

// ---------- Start ----------

render();
fetchCurrentUser().then((user) => {
    currentUser = user;
    userLoaded = true;
    renderUser();
});
