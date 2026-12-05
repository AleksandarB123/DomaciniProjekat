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

function updatePins() {
    pinsEl.querySelectorAll(".city-pin").forEach((pin) => {
        const isSelected = pin.dataset.cityId === selectedCityId;
        pin.classList.toggle("is-selected", isSelected);
        pin.setAttribute("aria-pressed", String(isSelected));
    });
}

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
        detailsEl.hidden = true;
        statusEl.hidden = false;
        statusEl.classList.toggle("is-error", mapState === "error");
        statusEl.textContent = mapState === "loading" ? t("mapLoading")
            : mapState === "error" ? t("mapError")
            : t("mapEmpty");
        return;
    }

    statusEl.hidden = true;
    detailsEl.hidden = false;
    updatePins();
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
