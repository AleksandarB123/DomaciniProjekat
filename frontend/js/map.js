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
