// Stranica "Kako funkcionise": kako se dodeljuju bodovi, nivoi igraca i dostignuca.
// Brojevi stizu sa backenda (GET /api/rules), primeri gradova iz GET /api/cities,
// a za prijavljenog korisnika i njegov nivo i dostignuca (GET /api/users/me/profile).

const LEVEL_NAMES = {
    BUREK: "Burek",
    PLJESKAVICA: "Pljeskavica",
    SARMA: "Sarma",
    PRASE_NA_RAZNJU: "Prase na ražnju"
};

// Boja imena nivoa u tabeli, kao u dizajnu
const LEVEL_TIER_CLASS = {
    BUREK: "tier-burek",
    PLJESKAVICA: "tier-pljeskavica",
    SARMA: "tier-sarma",
    PRASE_NA_RAZNJU: "tier-prase"
};

const CATEGORY_NAMES = {
    POPULAR: "Popularni",
    MEDIUM: "Srednji",
    UNDISCOVERED: "Neotkriveni"
};

// Iste CSS klase kao tacke i bedzevi na mapi
const CATEGORY_CLASS = {
    POPULAR: "popular",
    MEDIUM: "medium",
    UNDISCOVERED: "undiscovered"
};

// Primer u formuli, kao u dizajnu: domacin na nivou Sarma u Pirotu (neotkriveno mesto)
const EXAMPLE_LEVEL = "SARMA";
const EXAMPLE_CATEGORY = "UNDISCOVERED";
const MAX_EXAMPLE_CITIES = 4;

let rules = null;
let ruleCities = [];
let viewerProfile = null; // null = gost

const statusEl = document.getElementById("rules-status");
const contentEl = document.getElementById("rules-content");

function setText(id, text) {
    document.getElementById(id).textContent = text;
}

function formatNumberSr(n) {
    return new Intl.NumberFormat("sr-Latn-RS").format(n);
}

function makeLink(href, text, className) {
    const link = document.createElement("a");
    link.href = href;
    link.className = className;
    link.textContent = text;
    return link;
}

function hostPoints(category, level) {
    return Math.round(category.pointsPerTour * level.pointsMultiplier);
}

// Granice kategorije kao u dizajnu: "preko 60.000", "20.000–60.000", "ispod 20.000"
function rangeLabel(category) {
    const min = category.minDomesticTourists;
    const max = category.maxDomesticTourists;
    if (max == null) {
        return "preko " + formatNumberSr(min - 1);
    }
    if (min == null) {
        return "ispod " + formatNumberSr(max + 1);
    }
    return formatNumberSr(min) + "–" + formatNumberSr(max);
}

// Gradovi iz baze u toj kategoriji, od najposecenijeg. Mesta bez RZS broja se ne nabrajaju,
// nego ih kod neotkrivenih pokriva "i sva mesta koja RZS ne prati posebno".
function exampleCitiesText(categoryCode) {
    const names = ruleCities
        .filter((city) => city.category === categoryCode && city.domesticTourists != null)
        .sort((a, b) => b.domesticTourists - a.domesticTourists)
        .map((city) => city.name);
    const shown = names.slice(0, MAX_EXAMPLE_CITIES).join(", ");
    const more = names.length > MAX_EXAMPLE_CITIES ? ", …" : "";

    if (categoryCode === "UNDISCOVERED") {
        return shown
            ? shown + more + " i sva mesta koja RZS ne prati posebno."
            : "Sva mesta koja RZS ne prati posebno.";
    }
    return shown ? shown + (more || ".") : "Još nema mesta u ovoj kategoriji.";
}

// ---------- Formula i kategorije ----------

function renderFormula() {
    const level = rules.levels.find((l) => l.code === EXAMPLE_LEVEL);
    const category = rules.categories.find((c) => c.code === EXAMPLE_CATEGORY);

    const strong = document.createElement("strong");
    strong.textContent = category.pointsPerTour + " × " + formatDecimalSr(level.pointsMultiplier) + " = " +
        bodovaSr(hostPoints(category, level));

    document.getElementById("formula-example").replaceChildren(
        "Primer: domaćin na nivou " + LEVEL_NAMES[level.code] + " u Pirotu (neotkriveno mesto) dobija ",
        strong,
        ", a turista plaća " + category.pointsPerTour + "."
    );
}

function renderCategories() {
    const items = rules.categories.map((category) => {
        const cssClass = CATEGORY_CLASS[category.code];

        const dot = document.createElement("span");
        dot.className = "dot dot-" + cssClass;
        dot.setAttribute("aria-hidden", "true");

        const name = document.createElement("span");
        name.className = "category-rule-name";
        name.append(dot, CATEGORY_NAMES[category.code]);

        const range = document.createElement("span");
        range.className = "category-badge category-" + cssClass;
        range.textContent = rangeLabel(category);

        const head = document.createElement("div");
        head.className = "category-rule-head";
        head.append(name, range);

        const unit = document.createElement("span");
        unit.textContent = " " + pointsWordSr(category.pointsPerTour) + " po turi";

        const points = document.createElement("p");
        points.className = "category-rule-points";
        points.append(String(category.pointsPerTour), unit);

        const examples = document.createElement("p");
        examples.className = "category-rule-examples";
        examples.textContent = exampleCitiesText(category.code);

        const item = document.createElement("li");
        item.className = "category-rule";
        item.append(head, points, examples);
        return item;
    });

    document.getElementById("category-rules").replaceChildren(...items);
}

// ---------- Nivoi ----------

function renderLevels() {
    const currentCode = viewerProfile ? viewerProfile.level.code : null;

    const rows = rules.levels.map((level) => {
        const isCurrent = level.code === currentCode;

        const name = document.createElement("span");
        name.className = "levels-table-name " + LEVEL_TIER_CLASS[level.code];
        name.textContent = LEVEL_NAMES[level.code];

        const nameCell = document.createElement("td");
        nameCell.append(name);
        if (isCurrent) {
            const you = document.createElement("span");
            you.className = "level-you";
            you.textContent = "tvoj nivo";
            nameCell.append(you);
        }

        const n = level.requiredAchievementPoints;
        const condition = document.createElement("td");
        condition.textContent = n === 0 ? "Od registracije" : poenaSr(n);

        const multiplier = document.createElement("td");
        multiplier.textContent = formatMultiplierSr(level.pointsMultiplier);

        const row = document.createElement("tr");
        if (isCurrent) {
            row.className = "is-current";
        }
        row.append(nameCell, condition, multiplier);
        return row;
    });

    document.getElementById("levels-body").replaceChildren(...rows);
}

// Prijavljeni vidi svoj nivo i koliko mu fali do sledeceg; gost dobija poziv da napravi profil
function renderProgress() {
    const wrap = document.getElementById("progress-wrap");
    const caption = document.getElementById("progress-caption");
    const actions = document.getElementById("progress-actions");

    if (!viewerProfile) {
        setText("progress-label", "Nivoi");
        setText("progress-title", "Svako počinje kao " + LEVEL_NAMES[rules.levels[0].code]);
        setText("progress-text", "Napravi profil i skupljaj dostignuća. Svako dostignuće donosi poene, " +
            "zbir poena podiže tvoj nivo, a viši nivo množi bodove koje dobijaš kao domaćin.");
        wrap.hidden = true;
        caption.hidden = true;
        actions.replaceChildren(
            makeLink("register.html", "Napravi profil", "btn-link btn-link-primary"),
            makeLink("login.html", "Već imam profil", "progress-card-link")
        );
        return;
    }

    const { level, nextLevel, achievementPoints } = viewerProfile;
    const example = rules.categories.find((c) => c.code === EXAMPLE_CATEGORY);

    setText("progress-label", "Tvoj nivo");
    setText("progress-title", LEVEL_NAMES[level.code] + " · " + formatMultiplierSr(level.pointsMultiplier));
    setText("progress-text", "Za turu u neotkrivenom mestu dobijaš " + example.pointsPerTour + " × " +
        formatDecimalSr(level.pointsMultiplier) + " = " + bodovaSr(hostPoints(example, level)) + ".");

    const bar = document.getElementById("progress-bar");
    if (nextLevel) {
        const needed = nextLevel.requiredAchievementPoints;
        const percent = Math.min(100, Math.round((achievementPoints / needed) * 100));
        bar.style.width = percent + "%";
        caption.textContent = achievementPoints + " / " + poenaSr(needed) + " do nivoa " +
            LEVEL_NAMES[nextLevel.code] + " (" + formatMultiplierSr(nextLevel.pointsMultiplier) + ")";
    } else {
        bar.style.width = "100%";
        caption.textContent = "Najviši nivo je tvoj! Imaš " + poenaSr(achievementPoints) + ".";
    }
    wrap.hidden = false;
    caption.hidden = false;
    actions.replaceChildren(makeLink("profile.html", "Pogledaj svoj profil", "btn-link btn-link-primary"));
}

// ---------- Dostignuca ----------

// Dostignuca domacina; sva ostala su dostignuca turiste
const HOST_ACHIEVEMENT_TYPES = ["TOURS_HOSTED", "FIVE_STAR_REVIEWS"];

// Katalog iz /api/rules. Prijavljeni vidi i koja dostignuca je vec osvojio.
function renderAchievementCatalog() {
    const earnedCodes = new Set(viewerProfile
        ? viewerProfile.achievements.filter((a) => a.earned).map((a) => a.code)
        : []);
    const guestItems = [];
    const hostItems = [];

    rules.achievements.forEach((achievement) => {
        const isEarned = earnedCodes.has(achievement.code);

        let icon;
        if (achievement.iconUrl) {
            icon = document.createElement("img");
            icon.src = achievement.iconUrl;
            icon.alt = "";
            icon.width = 44;
            icon.height = 44;
        } else {
            // Dostignuce bez slike dobija medalju
            icon = document.createElement("span");
            icon.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" ' +
                'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"></circle>' +
                '<path d="M8.5 14L7 22l5-3 5 3-1.5-8"></path></svg>';
        }
        icon.className = "rules-achievement-icon";

        const name = document.createElement("span");
        name.className = "rules-achievement-name";
        name.textContent = achievement.name;

        const description = document.createElement("span");
        description.className = "rules-achievement-description";
        description.textContent = achievement.description || "";

        const text = document.createElement("div");
        text.className = "rules-achievement-text";
        text.append(name, description);

        const points = document.createElement("span");
        points.className = "rules-achievement-points";
        points.textContent = "+" + poenaSr(achievement.points);

        const meta = document.createElement("div");
        meta.className = "rules-achievement-meta";
        meta.append(points);
        if (isEarned) {
            const earned = document.createElement("span");
            earned.className = "rules-achievement-earned";
            earned.textContent = "Osvojeno";
            meta.append(earned);
        }

        const item = document.createElement("li");
        item.className = "rules-achievement" + (isEarned ? " is-earned" : "");
        item.append(icon, text, meta);

        (HOST_ACHIEVEMENT_TYPES.includes(achievement.type) ? hostItems : guestItems).push(item);
    });

    document.getElementById("achievements-guest").replaceChildren(...guestItems);
    document.getElementById("achievements-host").replaceChildren(...hostItems);
}

// Sadrzaj se prikazuje tek posle ucitavanja, pa pregledac ne moze sam da skoci na npr. #dostignuca
function scrollToHash() {
    const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    if (target) {
        target.scrollIntoView();
    }
}

// ---------- Zaglavlje ----------

function renderHeader() {
    document.getElementById("guest-actions").hidden = Boolean(viewerProfile);
    document.getElementById("user-actions").hidden = !viewerProfile;
    if (viewerProfile) {
        setText("points-text", bodovaSr(viewerProfile.user.points));
        fillUserMenu(viewerProfile.user, "Moj profil");
    }
}

// ---------- Ucitavanje ----------

// Stranica je javna: bez tokena (ili sa isteklim) prikazuje se kao za gosta
async function loadViewer() {
    const token = getToken();
    if (!token) {
        return null;
    }
    try {
        return await apiGet("/users/me/profile", token);
    } catch (error) {
        if (error.status === 401 || error.status === 404) {
            clearToken();
        }
        return null;
    }
}

async function loadPage() {
    const viewerPromise = loadViewer();

    try {
        [rules, ruleCities] = await Promise.all([apiGet("/rules"), apiGet("/cities")]);
    } catch (error) {
        viewerProfile = await viewerPromise;
        renderHeader();
        statusEl.classList.add("is-error");
        statusEl.textContent = "Pravila trenutno nisu dostupna. Proveri da li je backend pokrenut.";
        return;
    }

    viewerProfile = await viewerPromise;
    renderHeader();
    renderFormula();
    renderCategories();
    renderLevels();
    renderProgress();
    renderAchievementCatalog();
    statusEl.hidden = true;
    contentEl.hidden = false;
    scrollToHash();
}

// Posle odjave stranica ostaje, samo se prikazuje kao za gosta
initUserMenu(() => {
    viewerProfile = null;
    renderHeader();
    if (rules) {
        renderLevels();
        renderProgress();
        renderAchievementCatalog();
    }
});

loadPage();
