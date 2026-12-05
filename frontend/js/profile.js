// Stranica "Moj profil": svi podaci prijavljenog korisnika (GET /api/users/me/profile).
// Nivo zavisi od zbira poena osvojenih dostignuca (achievementPoints), ne od bodova za ture.

const LEVEL_NAMES = {
    BUREK: "Burek",
    PLJESKAVICA: "Pljeskavica",
    SARMA: "Sarma",
    PRASE_NA_RAZNJU: "Prase na ražnju"
};

// Slike nivoa, kao u dizajnu (krug sa jelom); trenutni nivo i red sa svim nivoima
const LEVEL_IMAGES = {
    BUREK: "img/levels/burek.svg",
    PLJESKAVICA: "img/levels/pljeskavica.svg",
    SARMA: "img/levels/sarma.svg",
    PRASE_NA_RAZNJU: "img/levels/prase.svg"
};

const statusEl = document.getElementById("profile-status");
const contentEl = document.getElementById("profile-content");

function setText(id, text) {
    document.getElementById(id).textContent = text;
}

function goToLogin() {
    // Posle prijave vrati korisnika nazad na profil
    window.location.href = "login.html?next=profile.html";
}

function formatDateSr(isoDateTime) {
    return new Intl.DateTimeFormat("sr-Latn-RS", { day: "numeric", month: "long", year: "numeric" })
        .format(new Date(isoDateTime));
}

// ---------- Zaglavlje profila i licni podaci ----------

function renderUser(user, profile) {
    const fullName = user.firstName + " " + user.lastName;
    document.title = "Domaćin · " + fullName;

    // Zaglavlje stranice: bodovi i avatar sa menijem
    setText("points-text", bodovaSr(user.points));
    fillUserMenu(user, "Moj profil");
    document.getElementById("user-actions").hidden = false;

    setText("profile-avatar", user.firstName.charAt(0).toUpperCase());
    setText("profile-name", fullName);
    setText("profile-email", user.email);

    setText("stat-points", user.points);
    setText("stat-points-label", pointsWordSr(user.points));
    setText("stat-level", LEVEL_NAMES[profile.level.code]);
    setText("stat-level-label", "nivo · " + formatMultiplierSr(profile.level.pointsMultiplier));
    setText("stat-achievements", profile.achievementCount);
    setText("stat-achievements-label",
        achievementsWordSr(profile.achievementCount) + " · " + poenaSr(profile.achievementPoints));

    setText("detail-first-name", user.firstName);
    setText("detail-last-name", user.lastName);
    setText("detail-email", user.email);
    setText("detail-phone", user.phoneNumber || "—");
    setText("detail-host", user.isHost ? "Da" : "Ne");
    setText("detail-points", bodovaSr(user.points));
}

// ---------- Nivo i napredak ----------

function renderLevel(profile) {
    const { level, nextLevel, levels, achievementPoints } = profile;

    setText("level-name", LEVEL_NAMES[level.code]);
    document.getElementById("level-icon").src = LEVEL_IMAGES[level.code];
    setText("level-multiplier", "Množilac bodova " + formatMultiplierSr(level.pointsMultiplier));

    // Traka pokazuje koliko poena dostignuca imas od broja potrebnog za sledeci nivo
    const progress = document.getElementById("level-progress");
    if (nextLevel) {
        const needed = nextLevel.requiredAchievementPoints;
        const percent = Math.min(100, Math.round((achievementPoints / needed) * 100));
        progress.style.width = percent + "%";
        setText("level-progress-text",
            achievementPoints + " / " + poenaSr(needed) + " do nivoa " +
            LEVEL_NAMES[nextLevel.code] + " (" + formatMultiplierSr(nextLevel.pointsMultiplier) + ")");
    } else {
        progress.style.width = "100%";
        setText("level-progress-text", "Najviši nivo je tvoj! Imaš " + poenaSr(achievementPoints) + ".");
    }

    // Svi nivoi: predjeni, trenutni (zlatni) i sledeci (isprekidani)
    const steps = document.getElementById("level-steps");
    steps.replaceChildren();
    const currentIndex = levels.findIndex((l) => l.code === level.code);

    levels.forEach((l, index) => {
        const li = document.createElement("li");
        li.className = "level-step" +
            (index === currentIndex ? " is-current" : index < currentIndex ? " is-done" : "");
        if (index === currentIndex) {
            li.setAttribute("aria-current", "step");
        }

        // Slika u krugu sa rednim brojem, pa naziv i uslov (kao u dizajnu)
        const picture = document.createElement("span");
        picture.className = "level-step-picture";
        const img = document.createElement("img");
        img.src = LEVEL_IMAGES[l.code];
        img.alt = "";
        img.width = 64;
        img.height = 64;
        const number = document.createElement("span");
        number.className = "level-step-number";
        number.setAttribute("aria-hidden", "true");
        number.textContent = index + 1;
        picture.append(img, number);

        const name = document.createElement("span");
        name.className = "level-step-name";
        name.textContent = LEVEL_NAMES[l.code];

        const requirement = document.createElement("span");
        requirement.className = "level-step-requirement";
        requirement.textContent = l.requiredAchievementPoints === 0
            ? "na početku"
            : poenaSr(l.requiredAchievementPoints);

        const multiplier = document.createElement("span");
        multiplier.className = "level-step-multiplier";
        multiplier.textContent = formatMultiplierSr(l.pointsMultiplier);

        li.append(picture, name, requirement, multiplier);
        steps.append(li);
    });
}

// ---------- Dostignuca ----------

// Traka napretka za dostignuce koje jos nije osvojeno, npr. 2 / 5
function buildAchievementProgress(a) {
    const bar = document.createElement("div");
    bar.className = "achievement-progress-bar";
    bar.style.width = Math.round((a.progress / a.threshold) * 100) + "%";

    // Traka je samo ukras, isti podatak pise pored nje
    const track = document.createElement("div");
    track.className = "achievement-progress-track";
    track.setAttribute("aria-hidden", "true");
    track.append(bar);

    const text = document.createElement("span");
    text.className = "achievement-progress-text";
    text.textContent = a.progress + " / " + a.threshold;

    const wrap = document.createElement("div");
    wrap.className = "achievement-progress";
    wrap.append(track, text);
    return wrap;
}

// Sva dostignuca: osvojena (sa datumom) i ostala sa napretkom. Redosled stize sa backenda.
function renderAchievements(profile) {
    const achievements = profile.achievements;
    const list = document.getElementById("achievements-list");
    list.replaceChildren();
    document.getElementById("achievements-empty").hidden = achievements.length > 0;

    const summary = document.getElementById("achievements-summary");
    summary.hidden = achievements.length === 0;
    summary.textContent = "Osvojeno " + profile.achievementCount + " od " + achievements.length +
        " · " + poenaSr(profile.achievementPoints);

    achievements.forEach((a) => {
        const card = document.createElement("article");
        card.className = "achievement-card" + (a.earned ? "" : " is-locked");

        const icon = document.createElement("span");
        icon.className = "achievement-icon";
        icon.setAttribute("aria-hidden", "true");
        if (a.iconUrl) {
            const img = document.createElement("img");
            img.src = a.iconUrl;
            img.alt = "";
            icon.append(img);
        } else {
            icon.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ffffff" ' +
                'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"></circle>' +
                '<path d="M8.5 14L7 22l5-3 5 3-1.5-8"></path></svg>';
        }

        const body = document.createElement("div");
        body.className = "achievement-body";

        const name = document.createElement("h3");
        name.className = "achievement-name";
        name.textContent = a.name;

        const description = document.createElement("p");
        description.className = "achievement-description";
        description.textContent = a.description || "";

        // Donji red: datum osvajanja ili napredak, a desno koliko poena dostignuce nosi
        const footer = document.createElement("div");
        footer.className = "achievement-footer";
        if (a.earned) {
            const earned = document.createElement("span");
            earned.className = "achievement-earned";
            earned.textContent = "Osvojeno " + formatDateSr(a.earnedAt);
            footer.append(earned);
        } else {
            footer.append(buildAchievementProgress(a));
        }
        const points = document.createElement("span");
        points.className = "achievement-points";
        points.textContent = "+" + poenaSr(a.points);
        footer.append(points);

        body.append(name, description, footer);
        card.append(icon, body);
        list.append(card);
    });
}

// ---------- Ucitavanje ----------

async function loadProfile() {
    const token = getToken();
    if (!token) {
        goToLogin();
        return;
    }

    try {
        const profile = await apiGet("/users/me/profile", token);
        renderUser(profile.user, profile);
        renderLevel(profile);
        renderAchievements(profile);
        statusEl.hidden = true;
        contentEl.hidden = false;
    } catch (error) {
        // Token je istekao ili korisnik vise ne postoji: prijavi se ponovo
        if (error.status === 401 || error.status === 404) {
            clearToken();
            goToLogin();
            return;
        }
        statusEl.classList.add("is-error");
        statusEl.textContent = error.message;
    }
}

// Posle odjave nema sta da se vidi na profilu, pa nazad na pocetnu
initUserMenu(() => {
    window.location.href = "index.html";
});

loadProfile();
