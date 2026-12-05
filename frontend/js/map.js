// ---------- Mapa utisaka ----------
// Koristi globalne stvari iz landing.js: lang, t(), currentUser, userLoaded, renderHooks.

let cities = [];
let selectedCityId = null;
let mapState = "loading"; // "loading" | "ready" | "error"

const pinsEl = document.getElementById("city-pins");
const statusEl = document.getElementById("map-status");
const detailsEl = document.getElementById("city-details");

// Klase u CSS-u za boju tacke i bedza kategorije
const CATEGORY_CLASS = {
    POPULAR: "popular",
    MEDIUM: "medium",
    UNDISCOVERED: "undiscovered"
};

function formatNumber(n) {
    return new Intl.NumberFormat(lang === "sr" ? "sr-Latn-RS" : "en-US").format(n);
}

function selectedCity() {
    return cities.find((city) => city.id === selectedCityId);
}

// ---------- Dugmad na mapi (prave se jednom, kad stignu podaci) ----------

function buildPins() {
    pinsEl.replaceChildren();

    cities.forEach((city) => {
        const pin = document.createElement("button");
        pin.type = "button";
        pin.className = "city-pin";
        pin.dataset.cityId = city.id;
        pin.style.left = city.mapX + "%";
        pin.style.top = city.mapY + "%";

        const dot = document.createElement("span");
        dot.className = "dot dot-" + CATEGORY_CLASS[city.category];
        dot.setAttribute("aria-hidden", "true");

        pin.append(dot, document.createTextNode(city.name));
        pin.addEventListener("click", () => {
            selectedCityId = city.id;
            renderMap();
        });

        pinsEl.append(pin);
    });
}

// Dok traje pretraga, gradovi koji joj ne odgovaraju su bledi (i dalje mogu da se kliknu)
function updatePins(matches) {
    const active = isSearchActive();
    const matchIds = new Set(matches.map((city) => city.id));

    pinsEl.querySelectorAll(".city-pin").forEach((pin) => {
        const isSelected = pin.dataset.cityId === selectedCityId;
        pin.classList.toggle("is-selected", isSelected);
        pin.setAttribute("aria-pressed", String(isSelected));
        pin.classList.toggle("is-dimmed", active && !matchIds.has(pin.dataset.cityId));
    });
}

// ---------- Pretraga mesta ----------

let searchQuery = "";
let searchCategory = ""; // "" = sva mesta, inace POPULAR / MEDIUM / UNDISCOVERED

const searchEl = document.getElementById("place-search");
const searchInput = document.getElementById("place-search-input");
const filtersEl = document.getElementById("place-filters");
const resultsEl = document.getElementById("place-results");
const resultsCountEl = document.getElementById("place-search-count");
const resultsEmptyEl = document.getElementById("place-results-empty");

// Pretraga ne gleda velika slova ni kvacice: "cacak" nalazi "Čačak", a i "djerdap" i "derdap" nalaze "Đerdap".
// Vraca dva oblika teksta, jer se "đ" kuca i kao "dj" i kao "d".
function searchForms(text) {
    const base = text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    return [base.replace(/đ/g, "dj"), base.replace(/đ/g, "d")];
}

function queryTokens() {
    const query = searchForms(searchQuery.trim())[0];
    return query ? query.split(/\s+/) : [];
}

function containsAll(forms, tokens) {
    return tokens.every((token) => forms.some((form) => form.includes(token)));
}

function isSearchActive() {
    return searchQuery.trim() !== "" || searchCategory !== "";
}

// Gradovi koji odgovaraju upitu (naziv ili specijalitet) i izabranoj kategoriji.
// Prvo oni ciji naziv pocinje upitom, pa oni kojima je upit u nazivu, pa po specijalitetu; unutar toga po abecedi.
function matchingCities() {
    const tokens = queryTokens();
    const fullQuery = tokens.join(" ");
    const collator = new Intl.Collator(lang === "sr" ? "sr-Latn" : "en");

    return cities
        .filter((city) => !searchCategory || city.category === searchCategory)
        .map((city) => {
            const nameForms = searchForms(city.name);
            const allForms = searchForms(city.name + " " + (city.specialty || ""));
            let rank = -1;
            if (tokens.length === 0 || nameForms.some((form) => form.startsWith(fullQuery))) {
                rank = 0;
            } else if (containsAll(nameForms, tokens)) {
                rank = 1;
            } else if (containsAll(allForms, tokens)) {
                rank = 2;
            }
            return { city, rank };
        })
        .filter((match) => match.rank >= 0)
        .sort((a, b) => a.rank - b.rank || collator.compare(a.city.name, b.city.name))
        .map((match) => match.city);
}

function buildResult(city) {
    const isSelected = city.id === selectedCityId;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "place-result" + (isSelected ? " is-selected" : "");
    button.dataset.cityId = city.id;
    button.setAttribute("aria-pressed", String(isSelected));

    // Krug sa pocetnim slovom, u boji kategorije (kao tacke na mapi)
    const icon = document.createElement("span");
    icon.className = "place-result-icon place-icon-" + CATEGORY_CLASS[city.category];
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = city.name.charAt(0);

    const name = document.createElement("span");
    name.className = "place-result-name";
    name.textContent = city.name;

    const specialty = document.createElement("span");
    specialty.className = "place-result-specialty";
    specialty.textContent = city.specialty || "";

    const badge = document.createElement("span");
    badge.className = "category-badge category-" + CATEGORY_CLASS[city.category];
    badge.textContent = t("categories")[city.category];

    const points = document.createElement("span");
    points.className = "place-result-points";
    points.textContent = city.pointsPerTour + " " + t("perTour");

    const meta = document.createElement("span");
    meta.className = "place-result-meta";
    meta.append(badge, points);

    const body = document.createElement("span");
    body.className = "place-result-body";
    body.append(name, specialty, meta);

    button.append(icon, body);
    button.addEventListener("click", () => selectCityFromSearch(city.id));

    const item = document.createElement("li");
    item.append(button);
    return item;
}

function renderSearch(matches) {
    searchInput.placeholder = t("searchPlaceholder");
    filtersEl.setAttribute("aria-label", t("filterLabel"));
    filtersEl.querySelectorAll(".place-filter").forEach((button) => {
        const category = button.dataset.category;
        button.setAttribute("aria-pressed", String(category === searchCategory));
        const text = button.querySelector(".place-filter-text");
        if (text) {
            text.textContent = t("categories")[category];
        }
    });

    // Rezultati se prikazuju tek kad korisnik nesto ukuca ili izabere kategoriju
    const active = isSearchActive();
    resultsCountEl.textContent = active ? t("searchCount")(matches.length) : "";
    resultsEmptyEl.textContent = t("searchEmpty");
    resultsEmptyEl.hidden = !active || matches.length > 0;

    // Lista se pravi iznova; ako je fokus bio na nekom rezultatu, vrati ga na isti grad
    const focusedId = document.activeElement && document.activeElement.classList.contains("place-result")
        ? document.activeElement.dataset.cityId : null;

    resultsEl.replaceChildren(...(active ? matches.map(buildResult) : []));

    if (focusedId) {
        const again = resultsEl.querySelector('[data-city-id="' + focusedId + '"]');
        if (again) {
            again.focus({ preventScroll: true });
        }
    }
}

// Klik na rezultat (ili Enter u polju) bira grad i skroluje do njegove kartice
function selectCityFromSearch(cityId) {
    selectedCityId = cityId;
    renderMap();

    const isWide = window.matchMedia("(min-width: 900px)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Na sirokom ekranu su mapa i kartica jedna pored druge; na telefonu je kartica ispod mape
    const target = isWide ? document.querySelector(".map-layout") : detailsEl;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    renderMap();
});

// Enter bira prvi rezultat
searchInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || !isSearchActive()) {
        return;
    }
    const first = matchingCities()[0];
    if (first) {
        event.preventDefault();
        selectCityFromSearch(first.id);
    }
});

// Ponovni klik na izabranu kategoriju vraca na "Sva mesta"
filtersEl.addEventListener("click", (event) => {
    const button = event.target.closest(".place-filter");
    if (!button) {
        return;
    }
    const category = button.dataset.category;
    searchCategory = category === searchCategory ? "" : category;
    renderMap();
});

// ---------- Kartica izabranog grada ----------

function renderCityCard(city) {
    document.getElementById("city-name").textContent = city.name;
    document.getElementById("city-specialty").textContent = city.specialty ? t("tryPrefix") + city.specialty : "";

    const badge = document.getElementById("city-badge");
    badge.textContent = t("categories")[city.category];
    badge.className = "category-badge category-" + CATEGORY_CLASS[city.category];

    document.getElementById("city-points").textContent = city.pointsPerTour;

    // RZS red: broj podebljan, ili objasnjenje ako RZS ne prati mesto
    const rzs = document.getElementById("city-rzs");
    if (city.domesticTourists != null) {
        const strong = document.createElement("strong");
        strong.textContent = formatNumber(city.domesticTourists);
        rzs.replaceChildren(document.createTextNode(t("rzsLabel")), strong);
    } else {
        rzs.textContent = t("rzsMissing");
    }

    // Poziv da postane domacin vidi samo gost (prijavljeni vec ima profil)
    const cta = document.getElementById("city-cta");
    cta.hidden = !userLoaded || Boolean(currentUser);
    cta.textContent = t("becomeHost")(city.name);

    renderReviews(city);
}

// ---------- Utisci gostiju ----------

// cityId -> { state: "loading" | "ready" | "error", data }; svaki grad se ucitava samo jednom
const reviewsCache = new Map();

const STAR_PATH = "M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z";

async function loadReviews(cityId) {
    reviewsCache.set(cityId, { state: "loading" });
    try {
        const data = await apiGet("/cities/" + cityId + "/reviews");
        reviewsCache.set(cityId, { state: "ready", data });
    } catch (error) {
        reviewsCache.set(cityId, { state: "error" });
    }
    // Korisnik je mozda u medjuvremenu izabrao drugi grad
    if (cityId === selectedCityId) {
        renderMap();
    }
}

// Pet zvezdica, popunjeno onoliko koliko je ocena (zaokruzeno)
function buildStars(rating, className) {
    const stars = document.createElement("span");
    stars.className = className;
    stars.setAttribute("role", "img");
    stars.setAttribute("aria-label", t("ratingAria")(rating));
    const filled = Math.round(rating);
    for (let i = 0; i < 5; i++) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("width", "16");
        svg.setAttribute("height", "16");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("aria-hidden", "true");
        if (i < filled) {
            svg.classList.add("is-filled");
        }
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", STAR_PATH);
        svg.append(path);
        stars.append(svg);
    }
    return stars;
}

function formatReviewDate(isoDateTime) {
    return new Intl.DateTimeFormat(lang === "sr" ? "sr-Latn-RS" : "en-GB", { month: "long", year: "numeric" })
        .format(new Date(isoDateTime));
}

function buildReview(review) {
    const item = document.createElement("li");
    item.className = "review";

    const head = document.createElement("div");
    head.className = "review-head";

    // Krug sa pocetnim slovom gosta
    const avatar = document.createElement("span");
    avatar.className = "review-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = review.reviewer.firstName.charAt(0);

    const who = document.createElement("div");
    who.className = "review-who";
    const name = document.createElement("span");
    name.className = "review-name";
    name.textContent = review.reviewer.firstName + " " + review.reviewer.lastName;
    const date = document.createElement("span");
    date.className = "review-date";
    date.textContent = formatReviewDate(review.createdAt);
    who.append(name, date);

    head.append(avatar, who, buildStars(review.rating, "review-stars"));

    const comment = document.createElement("p");
    comment.className = "review-comment";
    comment.textContent = review.comment || "";

    const host = document.createElement("p");
    host.className = "review-host";
    const hostName = document.createElement("strong");
    hostName.textContent = review.host.firstName + " " + review.host.lastName;
    host.append(document.createTextNode(t("hostedBy")), hostName);

    item.append(head);
    if (review.comment) {
        item.append(comment);
    }
    item.append(host);
    return item;
}

function renderReviews(city) {
    const cached = reviewsCache.get(city.id);
    if (!cached) {
        loadReviews(city.id);
    }

    const state = cached ? cached.state : "loading";
    const data = state === "ready" ? cached.data : null;
    const hasReviews = Boolean(data && data.reviewCount > 0);

    // Zvezdice i ocena na tamnoj kartici
    const average = hasReviews ? data.averageRating : 0;
    document.querySelectorAll("#city-stars svg").forEach((svg, i) => {
        svg.classList.toggle("is-filled", i < Math.round(average));
    });
    document.getElementById("city-rating-label").textContent = hasReviews
        ? t("ratingSummary")(data.averageRating, data.reviewCount)
        : t("noRatings");

    // Lista utisaka, poruka dok se ucitava (ili greska), ili prazno stanje
    const status = document.getElementById("reviews-status");
    status.hidden = state === "ready";
    status.classList.toggle("is-error", state === "error");
    status.textContent = state === "loading" ? t("reviewsLoading") : state === "error" ? t("reviewsError") : "";

    document.getElementById("reviews-empty").hidden = !(state === "ready" && !hasReviews);
    document.getElementById("city-reviews").hidden = !hasReviews;
    document.getElementById("review-list").replaceChildren(...(hasReviews ? data.reviews.map(buildReview) : []));
}

// ---------- Ceo prikaz ----------

function renderMap() {
    pinsEl.setAttribute("aria-label", t("mapPins"));

    if (mapState !== "ready" || cities.length === 0) {
        searchEl.hidden = true;
        detailsEl.hidden = true;
        statusEl.hidden = false;
        statusEl.classList.toggle("is-error", mapState === "error");
        statusEl.textContent = mapState === "loading" ? t("mapLoading")
            : mapState === "error" ? t("mapError")
            : t("mapEmpty");
        return;
    }

    const matches = matchingCities();
    searchEl.hidden = false;
    statusEl.hidden = true;
    detailsEl.hidden = false;
    updatePins(matches);
    renderSearch(matches);
    renderCityCard(selectedCity());
}

renderHooks.push(renderMap);

// ---------- Ucitavanje gradova ----------

async function loadCities() {
    renderMap();
    try {
        cities = await apiGet("/cities");
        mapState = "ready";
        // Kao u dizajnu, na pocetku je izabran Pirot (ako postoji)
        const pirot = cities.find((city) => city.name === "Pirot");
        selectedCityId = cities.length > 0 ? (pirot || cities[0]).id : null;
        buildPins();
    } catch (error) {
        mapState = "error";
    }
    renderMap();
}

loadCities();
